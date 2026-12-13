# Evals/__init__.py
from app.src.Evals.registry import get_evaluator, get_offline_evaluators

__all__ = ["get_evaluator", "get_offline_evaluators"]