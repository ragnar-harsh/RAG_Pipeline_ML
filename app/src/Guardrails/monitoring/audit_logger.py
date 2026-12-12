"""
Audit logger with query-aware, PII-safe capture.

Every log line contains enough context to reconstruct *what happened*
without ever writing raw secrets or PII to disk.
"""
import hashlib
import json
import re
import time
from contextlib import contextmanager
from dataclasses import dataclass
from typing import Any, Dict, Optional

from app.src.Guardrails.logging_utils import get_logger
from app.src.Guardrails.config import get_config

log = get_logger("audit")


# ------------------------------------------------------------------ #
# Query-safe helpers
# ------------------------------------------------------------------ #
_SCRUB_RX = [
    (re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+"), "<email>"),
    (re.compile(r"\+?\d{1,3}[\s.-]?\(?\d{3,4}\)?[\s.-]?\d{3}[\s.-]?\d{4}"), "<phone>"),
    (re.compile(r"\b(?:\d[ -]*?){13,19}\b"), "<card>"),
    (re.compile(r"\b\d{3}-\d{2}-\d{4}\b"), "<ssn>"),
    (re.compile(r"\b(sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36})\b"),
     "<key>"),
]


def _scrub(text: str) -> str:
    for rx, tag in _SCRUB_RX:
        text = rx.sub(tag, text)
    return text


def _sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8", "ignore")).hexdigest()[:16]


@dataclass
class QueryContext:
    """Carries the query through every guardrail stage for joinable logs."""
    raw: str
    query_id: str = ""

    def __post_init__(self):
        if not self.query_id:
            self.query_id = _sha(self.raw)

    @property
    def hash(self) -> str:
        return _sha(self.raw)

    @property
    def length(self) -> int:
        return len(self.raw)

    def fields(self) -> Dict[str, Any]:
        """Fields every log line should contain, shaped by capture policy."""
        cfg = get_config().logging
        mode = cfg.query_capture.lower()

        if mode == "full":
            preview = self.raw
            full = self.raw
        elif mode == "hash":
            preview = None
            full = None
        else:  # redacted (default)
            scrubbed = _scrub(self.raw)
            preview = scrubbed[: cfg.query_preview_chars]
            full = scrubbed if cfg.store_full_redacted_query else None

        out = {
            "query_id": self.query_id,
            "query_hash": self.hash,
            "query_len": self.length,
        }
        if preview is not None:
            out["query_preview"] = preview
        if full is not None:
            out["query_redacted"] = full
        return out


# ------------------------------------------------------------------ #
# AuditLogger
# ------------------------------------------------------------------ #
class AuditLogger:
    def __init__(
        self,
        guardrail: str,
        stage: str,
        request_id: Optional[str] = None,
        query: Optional[QueryContext | str] = None,
    ):
        self.guardrail = guardrail
        self.stage = stage
        self.request_id = request_id or _sha(str(time.time_ns()))
        if isinstance(query, str):
            query = QueryContext(query)
        self.query = query

    def _emit(self, level: int, action: str, **extra):
        payload = {
            "ts": time.time(),
            "request_id": self.request_id,
            "stage": self.stage,
            "guardrail": self.guardrail,
            "action": action,
        }
        if self.query is not None:
            payload.update(self.query.fields())
        payload.update(self._safe(extra))
        log.log(level, json.dumps(payload, default=str))

    # Keep old _safe_payload behavior for long non-query strings
    @staticmethod
    def _safe(payload: Dict[str, Any]) -> Dict[str, Any]:
        cfg = get_config().logging
        out = {}
        for k, v in payload.items():
            if isinstance(v, str) and len(v) > 200:
                out[k] = (
                    f"<sha256:{_sha(v)}> len={len(v)}"
                    if cfg.log_content_hashes
                    else "<redacted>"
                )
            else:
                out[k] = v
        return out

    # ---- action helpers (signature unchanged) ----
    def called(self, **extra):  self._emit(20, "CALLED", **extra)
    def pass_(self, **extra):   self._emit(20, "PASS",   **extra)
    def block(self, reason: str, **extra):
        self._emit(30, "BLOCK", reason=reason, **extra)
    def redact(self, count: int, kinds: list, **extra):
        self._emit(20, "REDACT", count=count, kinds=kinds, **extra)
    def review(self, reason: str, **extra):
        self._emit(30, "REVIEW", reason=reason, **extra)
    def error(self, exc: BaseException, **extra):
        self._emit(40, "ERROR", error=repr(exc),
                   error_type=type(exc).__name__, **extra)

    @contextmanager
    def timed(self):
        start = time.perf_counter()
        try:
            yield self
        finally:
            self._emit(20, "DONE",
                       duration_ms=round((time.perf_counter() - start) * 1000, 2))