"""Human-in-the-loop trigger hooks."""
from Guardrails.config import get_config
from Guardrails.monitoring.audit_logger import AuditLogger


def requires_hitl(tool: str, request_id: str | None = None) -> bool:
    cfg = get_config().agent
    audit = AuditLogger("HITL", "agent", request_id)
    audit.called(tool=tool)
    try:
        hit = cfg.enable_hitl and tool in cfg.hitl_actions
        (audit.review if hit else audit.pass_)("hitl_required" if hit else "auto_ok")
        return hit
    except Exception as e:
        audit.error(e)
        return True  # fail-safe: require human