# Evals/utils/logger.py
import logging
import sys
from app.src.Evals.eval_config import LOG_FILE, LOG_LEVEL

def get_eval_logger(name: str = "eval") -> logging.Logger:
    logger = logging.getLogger(name)
    if logger.handlers:
        return logger

    logger.setLevel(LOG_LEVEL)
    fmt = logging.Formatter(
        "%(asctime)s | %(levelname)-7s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M"
    )

    # File handler (persistent)
    fh = logging.FileHandler(LOG_FILE, encoding="utf-8")
    fh.setFormatter(fmt)
    logger.addHandler(fh)

    # Console handler (dev convenience)
    ch = logging.StreamHandler(sys.stdout)
    ch.setFormatter(fmt)
    logger.addHandler(ch)

    return logger

def log_eval_start(logger, eval_name: str, user_query: str, extra: dict = None):
    logger.info(f"EVAL_START | eval={eval_name} | query={user_query[:200]} | extra={extra or {}}")

def log_eval_result(logger, eval_name: str, user_query: str, score, passed: bool, detail: str = ""):
    status = "PASS" if passed else "FAIL"
    logger.info(
        f"EVAL_RESULT | eval={eval_name} | query={user_query[:200]} | "
        f"score={score} | status={status} | detail={detail[:300]}"
    )

def log_eval_error(logger, eval_name: str, user_query: str, error: Exception):
    logger.error(
        f"EVAL_ERROR | eval={eval_name} | query={user_query[:200]} | "
        f"error_type={type(error).__name__} | error_msg={str(error)[:500]}",
        exc_info=True
    )