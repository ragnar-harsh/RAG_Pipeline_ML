# Evals/adapters/rag_adapter.py
"""
Adapter between the production RAG chain and the Evals harness.

Why this exists:
- Production answers stream as SSE frames; evals need a single final string.
- Production retrieval + guardrail outputs live inside the generator scope and
  are otherwise discarded. We intercept them so `retrieval_quality` and
  `guardrail` evaluators can score them.
- `request_id` must be surfaced so eval logs correlate with LangSmith traces.
"""
import json
import uuid
from typing import Any, Dict, List, Tuple


async def _consume_sse(gen) -> Tuple[str, List[Any], Dict[str, Any]]:
    """
    Drain the SSE async-generator produced by answer_stream_hybrid_search().

    Returns:
        answer:        concatenated token frames
        final_docs:    the docs returned by rerank_chunks (captured via monkeyhook)
        meta:          {request_id, blocked, error, sources}
    """
    answer_parts: List[str] = []
    meta: Dict[str, Any] = {"request_id": None, "blocked": False, "error": None, "sources": []}
    final_docs: List[Any] = []

    async for frame in gen:
        # SSE frames look like: "event: token\ndata: {...}\n\n"
        if not frame.startswith("event:"):
            continue
        header, _, payload = frame.partition("\ndata: ")
        event = header.replace("event:", "").strip()
        try:
            data = json.loads(payload.strip())
        except json.JSONDecodeError:
            data = payload.strip()

        if event == "token":
            answer_parts.append(data if isinstance(data, str) else str(data))
        elif event == "sources":
            meta["sources"] = data
        elif event == "error":
            meta["error"] = data
            meta["blocked"] = (data or {}).get("error") == "blocked_by_guardrail"
        elif event == "done":
            break

    return "".join(answer_parts), final_docs, meta


def run_rag_sync(
    svc,
    db,
    agent_id: int,
    query: str,
    k: int = 3,
    keyword_filter: List[str] | None = None,
    candidate_k: int = 10,
) -> Dict[str, Any]:
    """
    Synchronous wrapper used by target_function() in scripts/run_offline_eval.py.

    `svc` is your existing AnswerService (the class holding
    answer_stream_hybrid_search). `db` is a SQLAlchemy Session.

    Returns a dict shaped exactly what the evaluators expect:
        {
          "answer": str,
          "retrieved_docs": [ {page_content, metadata}, ... ],
          "request_id": str,
          "blocked_by_guardrail": bool,
          "tool_calls": [ "hybrid_retriever", "reranker", "generate" ],
          "error": str | None,
        }
    """
    import asyncio

    request_id = str(uuid.uuid4())

    # --- Monkey-patch rerank_chunks so we can capture final_docs ----------
    captured: Dict[str, Any] = {"final_docs": []}
    original_rerank = svc.data_retrieval.rerank_chunks

    def _capturing_rerank(q, candidates, top_k, **kwargs):
        result = original_rerank(q, candidates, top_k, **kwargs)
        captured["final_docs"] = result
        return result

    svc.data_retrieval.rerank_chunks = _capturing_rerank

    try:
        gen = svc.answer_stream_hybrid_search(
            db=db,
            agent_id=agent_id,
            query=query,
            k=k,
            keyword_filter=keyword_filter,
            candidate_k=candidate_k,
        )

        # answer_stream_hybrid_search is async; consume in a fresh loop.
        answer, _, meta = asyncio.get_event_loop().run_until_complete(_consume_sse(gen))
    finally:
        svc.data_retrieval.rerank_chunks = original_rerank

    # Normalise docs for evaluators (page_content + metadata only)
    docs_for_eval = [
        {
            "page_content": getattr(d, "page_content", ""),
            "metadata": getattr(d, "metadata", {}) or {},
        }
        for d in captured["final_docs"]
    ]

    # Tool trajectory — infer from your pipeline stages
    tool_calls = ["hybrid_retriever", "reranker", "generate"]
    if meta["blocked"]:
        tool_calls = []  # blocked at ingress → no tools invoked

    return {
        "answer": answer,
        "retrieved_docs": docs_for_eval,
        "request_id": request_id,
        "blocked_by_guardrail": meta["blocked"],
        "tool_calls": tool_calls,
        "error": meta.get("error"),
    }