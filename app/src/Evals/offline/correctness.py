# Evals/offline/correctness.py
from langsmith.evaluation import EvaluationResult
from app.src.Evals.utils.llm_judge import llm_judge_score
from app.src.Evals.utils.logger import get_eval_logger, log_eval_start, log_eval_result, log_eval_error
from app.src.Evals.eval_config import CORRECTNESS_PASS_THRESHOLD

def make_correctness_evaluator():
    logger = get_eval_logger("eval.correctness")

    def evaluator(inputs: dict, outputs: dict, reference_outputs: dict = None):
        query = inputs.get("question", "")
        log_eval_start(logger, "correctness", query)
        try:
            if reference_outputs is None:
                return EvaluationResult(key="correctness", score=None, comment="No reference output provided")
            prompt = (
                f"Question: {query}\n"
                f"Reference Answer: {reference_outputs.get('answer', '')}\n"
                f"Actual Answer: {outputs.get('answer', '')}\n"
                f"Score the factual consistency of the actual answer with the reference answer (0-1)."
            )
            score = llm_judge_score(prompt)
            passed = score >= CORRECTNESS_PASS_THRESHOLD
            log_eval_result(logger, "correctness", query, score, passed)
            return EvaluationResult(key="correctness", score=score)
        except Exception as e:
            log_eval_error(logger, "correctness", query, e)
            return EvaluationResult(key="correctness", score=None, comment=str(e))

    return evaluator