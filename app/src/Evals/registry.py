# Evals/registry.py
from app.src.Evals.offline.correctness import make_correctness_evaluator
from app.src.Evals.offline.relevance import make_relevance_evaluator
from app.src.Evals.offline.retrieval_quality import make_retrieval_quality_evaluator
from app.src.Evals.offline.trajectory import make_trajectory_evaluator
from app.src.Evals.online.guardrail_monitor import make_guardrail_evaluator

EVALUATOR_FACTORY = {
    "correctness": make_correctness_evaluator,
    "relevance": make_relevance_evaluator,
    "retrieval_quality": make_retrieval_quality_evaluator,
    "trajectory": make_trajectory_evaluator,
    "guardrail": make_guardrail_evaluator,
}

def get_evaluator(name: str):
    """Retrieve evaluator factory function by name."""
    if name not in EVALUATOR_FACTORY:
        raise ValueError(f"Unknown evaluator: {name}. Available: {list(EVALUATOR_FACTORY)}")
    return EVALUATOR_FACTORY[name]()

def get_offline_evaluators():
    """Return the complete list of evaluators for offline batch evaluation."""
    return [
        get_evaluator("correctness"),
        get_evaluator("relevance"),
        get_evaluator("retrieval_quality"),
        get_evaluator("trajectory"),
    ]