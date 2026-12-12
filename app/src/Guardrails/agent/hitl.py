"""Human-in-the-loop trigger hooks."""
from app.src.Guardrails.config import get_config
from app.src.Guardrails.monitoring.audit_logger import AuditLogger, QueryContext


def requires_hitl(tool: str, request_id: str | None = None, query: QueryContext | None = None) -> bool:
    cfg = get_config().agent
    audit = AuditLogger("HITL", "agent", request_id, query=query)
    audit.called(tool=tool)
    try:
        hit = cfg.enable_hitl and tool in cfg.hitl_actions
        (audit.review if hit else audit.pass_)("hitl_required" if hit else "auto_ok")
        return hit
    except Exception as e:
        audit.error(e)
        return True  # fail-safe: require human