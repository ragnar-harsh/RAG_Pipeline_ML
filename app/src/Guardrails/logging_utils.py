"""Central logging setup — writes to guardrail-logs/."""
import logging
import os
from logging.handlers import RotatingFileHandler
from Guardrails.config import get_config


_initialized = False


def _make_handler(path: str, level: int, cfg) -> RotatingFileHandler:
    os.makedirs(cfg.logging.log_dir, exist_ok=True)
    h = RotatingFileHandler(
        os.path.join(cfg.logging.log_dir, path),
        maxBytes=cfg.logging.rotate_max_bytes,
        backupCount=cfg.logging.rotate_backup_count,
        encoding="utf-8",
    )
    h.setLevel(level)
    h.setFormatter(
        logging.Formatter(
            "%(asctime)s | %(levelname)-7s | %(name)-30s | %(message)s",
            datefmt="%Y-%m-%dT%H:%M:%S%z",
        )
    )
    return h


def init_logging():
    """Idempotent — safe to call from every service."""
    global _initialized
    if _initialized:
        return
    cfg = get_config()
    root = logging.getLogger("guardrails")
    root.setLevel(getattr(logging, cfg.logging.level.upper(), logging.INFO))

    if not root.handlers:
        root.addHandler(_make_handler(cfg.logging.log_file, logging.INFO, cfg))
        root.addHandler(
            _make_handler(cfg.logging.error_file, logging.ERROR, cfg)
        )

    _initialized = True


def get_logger(name: str) -> logging.Logger:
    init_logging()
    return logging.getLogger(f"guardrails.{name}")