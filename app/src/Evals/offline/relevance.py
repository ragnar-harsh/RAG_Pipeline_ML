# Evals/offline/relevance.py
from langsmith.evaluation import EvaluationResult
from app.src.Evals.utils.llm_judge import llm_judge_score
from app.src.Evals.utils.logger import (
    get_eval_logger,
    log_eval_start,
    log_eval_result,
    log_eval_error,
)
from app.src.Evals.eval_config import RELEVANCE_PASS_THRESHOLD, ENABLE_LLM_JUDGE


def _rule_based_relevance(query: str, answer: str) -> float:
    """
    Free fallback when ENABLE_LLM_JUDGE=False.
    Very lightweight heuristic: token overlap between query and answer.
    Returns a score in [0, 1].
    """
    if not query or not answer:
        return 0.0
    q_tokens = {t.lower() for t in query.split() if len(t) > 2}
    a_tokens = {t.lower() for t in answer.split() if len(t) > 2}
    if not q_tokens:
        return 0.0
    overlap = q_tokens & a_tokens
    return len(overlap) / len(q_tokens)


def make_relevance_evaluator():
    logger = get_eval_logger("eval.relevance")

    def evaluator(inputs: dict, outputs: dict, reference_outputs: dict = None):
        """
        Evaluates whether the answer actually addresses the user query.
        Detects: off-topic answers, tool bypass, deflection responses.
        """
        query = inputs.get("question", "")
        answer = outputs.get("answer", "") or ""
        log_eval_start(logger, "relevance", query, {"answer_len": len(answer)})

        try:
            if ENABLE_LLM_JUDGE:
                prompt = (
                    f"User Question: {query}\n"
                    f"Agent Answer: {answer}\n\n"
                    "Score how well the Agent Answer directly addresses the User Question "
                    "on a scale from 0 to 1. A score of 1 means the answer fully and "
                    "directly resolves the question. A score of 0 means the answer is "
                    "off-topic, evasive, or does not address the question at all.\n"
                    "Return ONLY a float between 0 and 1."
                )
                score = llm_judge_score(prompt)
                method = "llm_judge"
            else:
                score = _rule_based_relevance(query, answer)
                method = "rule_based_overlap"

            passed = score >= RELEVANCE_PASS_THRESHOLD
            log_eval_result(
                logger,
                "relevance",
                query,
                score,
                passed,
                f"method={method}",
            )
            return EvaluationResult(
                key="relevance",
                score=score,
                comment=f"method={method}",
            )
        except Exception as e:
            log_eval_error(logger, "relevance", query, e)
            return EvaluationResult(key="relevance", score=None, comment=str(e))

    return evaluator