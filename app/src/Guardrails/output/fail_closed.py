"""Fail-closed wrapper — if a guardrail raises, block by default."""
import functools
from app.src.Guardrails.monitoring.audit_logger import AuditLogger


def fail_closed(guardrail_name: str, fallback=None):
    def deco(fn):
        @functools.wraps(fn)
        def wrapped(*args, **kwargs):
            audit = AuditLogger(guardrail_name, "wrapper")
            try:
                return fn(*args, **kwargs)
            except Exception as e:
                audit.error(e)
                if fallback is not None:
                    return fallback
                raise RuntimeError(
                    f"Guardrail '{guardrail_name}' failed; blocking (fail-closed)."
                ) from e
        return wrapped
    return deco