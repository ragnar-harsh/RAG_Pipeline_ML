"""
Every guardrail call funnels through here so /guardrail-logs has a
single, queryable narrative of what happened.
"""
import hashlib
import json
import time
from contextlib import contextmanager
from typing import Any, Dict, Optional

from Guardrails.logging_utils import get_logger
from Guardrails.config import get_config

log = get_logger("audit")


def _hash(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8", "ignore")).hexdigest()[:16]


def _safe_payload(payload: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    """Never leak raw content into logs — hash + truncate only."""
    if payload is None:
        return {}
    cfg = get_config()
    out = {}
    for k, v in payload.items():
        if isinstance(v, str) and len(v) > 200:
            out[k] = f"<sha256:{_hash(v)}> len={len(v)}" if cfg.logging.log_content_hashes else "<redacted>"
        else:
            out[k] = v
    return out


class AuditLogger:
    """Call-scoped audit logger with duration + outcome tracking."""

    def __init__(self, guardrail: str, stage: str, request_id: Optional[str] = None):
        self.guardrail = guardrail
        self.stage = stage
        self.request_id = request_id or _hash(str(time.time_ns()))

    def _emit(self, level: int, action: str, **extra):
        log.log(
            level,
            json.dumps(
                {
                    "ts": time.time(),
                    "request_id": self.request_id,
                    "stage": self.stage,
                    "guardrail": self.guardrail,
                    "action": action,
                    **_safe_payload(extra),
                },
                default=str,
            ),
        )

    def called(self, **extra):
        self._emit(20, "CALLED", **extra)

    def pass_(self, **extra):
        self._emit(20, "PASS", **extra)

    def block(self, reason: str, **extra):
        self._emit(30, "BLOCK", reason=reason, **extra)

    def redact(self, count: int, kinds: list, **extra):
        self._emit(20, "REDACT", count=count, kinds=kinds, **extra)

    def review(self, reason: str, **extra):
        self._emit(30, "REVIEW", reason=reason, **extra)

    def error(self, exc: BaseException, **extra):
        self._emit(40, "ERROR", error=repr(exc), error_type=type(exc).__name__, **extra)

    @contextmanager
    def timed(self):
        start = time.perf_counter()
        try:
            yield self
        finally:
            self._emit(20, "DONE", duration_ms=round((time.perf_counter() - start) * 1000, 2))