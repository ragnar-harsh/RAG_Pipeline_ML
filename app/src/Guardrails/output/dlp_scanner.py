"""DLP on final model output."""
from Guardrails.input.pii_ingress import scan_and_redact as _scan
from Guardrails.monitoring.audit_logger import AuditLogger


def enforce_dlp(text: str, request_id: str | None = None) -> str:
    audit = AuditLogger("OutputDLP", "output", request_id)
    audit.called(text_len=len(text))
    try:
        cleaned, findings = _scan(text, request_id)
        if not findings:
            audit.pass_()
        return cleaned
    except Exception as e:
        audit.error(e)
        return text  # caller's fail-closed wrapper decides