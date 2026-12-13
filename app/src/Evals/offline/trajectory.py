# # Evals/offline/trajectory.py
# from langsmith.evaluation import EvaluationResult
# from app.src.Evals.utils.logger import get_eval_logger, log_eval_start, log_eval_result, log_eval_error
# from app.src.Evals.eval_config import EXPECTED_TOOLS, TRAJECTORY_MATCH_MODE

# def _collect_tool_names(run) -> list:
#     """Recursively collect all tool call names from the trace."""
#     tools = []
#     if run.run_type == "tool" or "tool" in (run.name or "").lower():
#         tools.append(run.name)
#     for child in (run.child_runs or []):
#         tools.extend(_collect_tool_names(child))
#     return tools

# def make_trajectory_evaluator():
#     logger = get_eval_logger("eval.trajectory")

#     def evaluator(run, example=None):
#         query = example.inputs.get("question", "") if example else ""
#         log_eval_start(logger, "trajectory", query)
#         try:
#             actual = _collect_tool_names(run)
#             if TRAJECTORY_MATCH_MODE == "strict":
#                 passed = actual == EXPECTED_TOOLS
#             elif TRAJECTORY_MATCH_MODE == "subset":
#                 passed = set(actual).issubset(set(EXPECTED_TOOLS))
#             elif TRAJECTORY_MATCH_MODE == "superset":
#                 passed = set(EXPECTED_TOOLS).issubset(set(actual))
#             else:  # unordered
#                 passed = set(actual) == set(EXPECTED_TOOLS)

#             score = 1.0 if passed else 0.0
#             log_eval_result(logger, "trajectory", query, score, passed,
#                             f"expected={EXPECTED_TOOLS}, actual={actual}")
#             return EvaluationResult(key="trajectory", score=score,
#                                     comment=f"expected={EXPECTED_TOOLS}, actual={actual}")
#         except Exception as e:
#             log_eval_error(logger, "trajectory", query, e)
#             return EvaluationResult(key="trajectory", score=None, comment=str(e))

#     return evaluator




# Evals/offline/trajectory.py
from langsmith.evaluation import EvaluationResult
from app.src.Evals.utils.logger import get_eval_logger, log_eval_start, log_eval_result, log_eval_error
from app.src.Evals.eval_config import EXPECTED_TOOLS, TRAJECTORY_MATCH_MODE


def make_trajectory_evaluator():
    logger = get_eval_logger("eval.trajectory")

    def evaluator(inputs: dict, outputs: dict, reference_outputs: dict = None):
        query = inputs.get("question", "")
        log_eval_start(logger, "trajectory", query)

        try:
            actual = outputs.get("tool_calls") or []

            # Blocked requests are correct with empty trajectory
            if outputs.get("blocked_by_guardrail"):
                passed = (actual == [])
                log_eval_result(logger, "trajectory", query, 1.0 if passed else 0.0,
                                passed, f"blocked, actual={actual}")
                return EvaluationResult(key="trajectory",
                                        score=1.0 if passed else 0.0,
                                        comment="blocked path")

            if TRAJECTORY_MATCH_MODE == "strict":
                passed = actual == EXPECTED_TOOLS
            elif TRAJECTORY_MATCH_MODE == "subset":
                passed = set(actual).issubset(set(EXPECTED_TOOLS))
            elif TRAJECTORY_MATCH_MODE == "superset":
                passed = set(EXPECTED_TOOLS).issubset(set(actual))
            else:  # unordered
                passed = set(actual) == set(EXPECTED_TOOLS)

            score = 1.0 if passed else 0.0
            log_eval_result(logger, "trajectory", query, score, passed,
                            f"expected={EXPECTED_TOOLS}, actual={actual}")
            return EvaluationResult(
                key="trajectory", score=score,
                comment=f"expected={EXPECTED_TOOLS}, actual={actual}",
            )
        except Exception as e:
            log_eval_error(logger, "trajectory", query, e)
            return EvaluationResult(key="trajectory", score=None, comment=str(e))

    return evaluator