# # Evals/offline/retrieval_quality.py
# from langsmith.evaluation import EvaluationResult
# from langsmith.schemas import Run
# from app.src.Evals.utils.logger import get_eval_logger, log_eval_start, log_eval_result, log_eval_error
# from app.src.Evals.eval_config import RETRIEVAL_MIN_SCORE

# def _find_child_run(root: Run, name_contains: str) -> Run | None:
#     """Breadth-first traversal to find a child run whose name contains the specified string."""
#     queue = [root]
#     while queue:
#         r = queue.pop(0)
#         if name_contains.lower() in (r.name or "").lower():
#             return r
#         queue.extend(r.child_runs or [])
#     return None

# def make_retrieval_quality_evaluator():
#     logger = get_eval_logger("eval.retrieval_quality")

#     def evaluator(run: Run, example=None):
#         query = ""
#         try:
#             if example and example.inputs:
#                 query = example.inputs.get("question", "")
#             log_eval_start(logger, "retrieval_quality", query)

#             retrieve_run = _find_child_run(run, "retriev")
#             if not retrieve_run:
#                 log_eval_result(logger, "retrieval_quality", query, 0.0, False, "No retrieval child run found")
#                 return EvaluationResult(key="retrieval_quality", score=0.0, comment="Retrieval step not found in trace")

#             # Extract retrieved documents (compatible with common output formats)
#             docs = retrieve_run.outputs.get("output", []) or retrieve_run.outputs.get("documents", [])
#             if not docs:
#                 score = 0.0
#             else:
#                 # Rule-based simple check: whether the query appears in the retrieved content
#                 contents = " ".join(
#                     d.get("page_content", "") if isinstance(d, dict) else str(d)
#                     for d in docs
#                 )
#                 score = 1.0 if query.lower() in contents.lower() else 0.0

#             passed = score >= RETRIEVAL_MIN_SCORE
#             log_eval_result(logger, "retrieval_quality", query, score, passed,
#                             f"docs_count={len(docs) if docs else 0}")
#             return EvaluationResult(key="retrieval_quality", score=score)
#         except Exception as e:
#             log_eval_error(logger, "retrieval_quality", query, e)
#             return EvaluationResult(key="retrieval_quality", score=None, comment=str(e))

#     return evaluator




# Evals/offline/retrieval_quality.py
from langsmith.evaluation import EvaluationResult
from app.src.Evals.utils.logger import get_eval_logger, log_eval_start, log_eval_result, log_eval_error
from app.src.Evals.eval_config import RETRIEVAL_MIN_SCORE, RETRIEVAL_RECALL_K


def make_retrieval_quality_evaluator():
    logger = get_eval_logger("eval.retrieval_quality")

    def evaluator(inputs: dict, outputs: dict, reference_outputs: dict = None):
        query = inputs.get("question", "")
        log_eval_start(logger, "retrieval_quality", query)

        try:
            # Preferred path: adapter already surfaced docs
            docs = outputs.get("retrieved_docs") or []

            if not docs:
                # Fallback: no docs → score 0, but distinguish "blocked" from "empty index"
                if outputs.get("blocked_by_guardrail"):
                    score = 1.0  # retrieval correctly skipped
                    comment = "blocked_by_guardrail (retrieval not expected)"
                else:
                    score = 0.0
                    comment = "no docs retrieved"
                log_eval_result(logger, "retrieval_quality", query, score,
                                score >= RETRIEVAL_MIN_SCORE, comment)
                return EvaluationResult(key="retrieval_quality", score=score, comment=comment)

            docs = docs[:RETRIEVAL_RECALL_K]
            contents = " ".join(d.get("page_content", "") for d in docs).lower()

            # Cheap deterministic recall signal: does the query (or its long tokens)
            # appear in the retrieved corpus?
            q_tokens = [t for t in query.lower().split() if len(t) > 3]
            hits = sum(1 for t in q_tokens if t in contents)
            token_recall = hits / max(len(q_tokens), 1)

            # If ground truth documents exist, compute exact recall@k
            gold_ids = set()
            if reference_outputs:
                gold_ids = {
                    d.get("metadata", {}).get("id")
                    for d in reference_outputs.get("gold_docs", [])
                    if d.get("metadata", {}).get("id")
                }
            if gold_ids:
                got_ids = {
                    d.get("metadata", {}).get("id")
                    for d in docs
                    if d.get("metadata", {}).get("id")
                }
                score = len(gold_ids & got_ids) / len(gold_ids)
                comment = f"exact_recall@{RETRIEVAL_RECALL_K}={score:.2f}"
            else:
                score = token_recall
                comment = f"token_recall@{RETRIEVAL_RECALL_K}={token_recall:.2f}"

            passed = score >= RETRIEVAL_MIN_SCORE
            log_eval_result(logger, "retrieval_quality", query, score, passed, comment)
            return EvaluationResult(key="retrieval_quality", score=score, comment=comment)

        except Exception as e:
            log_eval_error(logger, "retrieval_quality", query, e)
            return EvaluationResult(key="retrieval_quality", score=None, comment=str(e))

    return evaluator