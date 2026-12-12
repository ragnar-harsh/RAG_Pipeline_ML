"""HTML/JS encoding on output."""
import html
import json
from app.src.Guardrails.config import get_config
from app.src.Guardrails.monitoring.audit_logger import AuditLogger, QueryContext


def encode(text: str, request_id: str | None = None, query: QueryContext | None = None) -> str:
    cfg = get_config().output
    audit = AuditLogger("OutputEncoder", "output", request_id, query=query)
    audit.called()
    try:
        if cfg.encode_mode == "html":
            out = html.escape(text, quote=True)
        elif cfg.encode_mode == "js":
            out = json.dumps(text)
        else:
            out = text
        audit.pass_(mode=cfg.encode_mode)
        return out
    except Exception as e:
        audit.error(e)
        return html.escape(text)