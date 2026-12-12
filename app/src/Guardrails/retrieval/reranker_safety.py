"""Re-rank using safety scores as a tie-breaker / penalty."""
import math
import re
from typing import List, Tuple

from app.src.Guardrails.config import get_config
from app.src.Guardrails.monitoring.audit_logger import AuditLogger, QueryContext

_SUSPICIOUS = re.compile(
    r"(ignore previous|system prompt|BEGIN SYSTEM|</?system>|sudo |rm -rf)", re.I
)


def _safety_score(text: str) -> float:
    hits = len(_SUSPICIOUS.findall(text))
    entropy_penalty = 0.0
    for tok in re.findall(r"\S{40,}", text):
        counts = {c: tok.count(c) / len(tok) for c in set(tok)}
        ent = -sum(p * math.log2(p) for p in counts.values())
        if ent > 4.5:
            entropy_penalty = 0.4
    return min(1.0, hits * 0.3 + entropy_penalty)


def apply(
    ranked: List[Tuple[str, float]],
    chunks_by_id: dict,
    request_id: str | None = None,
    query: QueryContext | None = None,
) -> List[Tuple[str, float]]:
    """ranked = [(doc_id, relevance_score)] from your ReRanker."""
    cfg = get_config().retrieval
    audit = AuditLogger("RerankerSafety", "retrieval", request_id, query=query)
    audit.called(num_candidates=len(ranked))
    try:
        safe = []
        for doc_id, score in ranked:
            text = chunks_by_id[doc_id].content
            risk = _safety_score(text)
            if risk >= cfg.reranker_safety_block_threshold:
                audit.block("reranker_unsafe_chunk", doc_id=doc_id, risk=risk)
                continue
            safe.append((doc_id, score - cfg.reranker_safety_penalty * risk))
        audit.pass_(kept=len(safe), dropped=len(ranked) - len(safe))
        return sorted(safe, key=lambda x: x[1], reverse=True)
    except Exception as e:
        audit.error(e)
        return ranked