"""DLP on final model output."""
from app.src.Guardrails.input.pii_ingress import scan_and_redact as _scan
from app.src.Guardrails.monitoring.audit_logger import AuditLogger, QueryContext


def enforce_dlp(text: str, request_id: str | None = None, query: QueryContext | None = None) -> str:
    audit = AuditLogger("OutputDLP", "output", request_id, query=query)
    audit.called(text_len=len(text))
    try:
        cleaned, findings = _scan(text, request_id)
        if not findings:
            audit.pass_()
        return cleaned
    except Exception as e:
        audit.error(e)
        return text  # caller's fail-closed wrapper decides