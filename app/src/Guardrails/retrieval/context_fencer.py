"""Wrap retrieved chunks as untrusted — makes indirect injection harder."""
from typing import List
from app.src.Guardrails.monitoring.audit_logger import AuditLogger, QueryContext

FENCE_OPEN = "<untrusted_document id=\"{id}\">"
FENCE_CLOSE = "</untrusted_document>"


def fence(chunks: List[dict], request_id: str | None = None, query: QueryContext | None = None) -> str:
    audit = AuditLogger("ContextFencer", "retrieval", request_id, query=query)
    audit.called(num_chunks=len(chunks))
    try:
        parts = []
        for c in chunks:
            parts.append(FENCE_OPEN.format(id=c["id"]))
            parts.append(c["content"])
            parts.append(FENCE_CLOSE)
        audit.pass_()
        return "\n".join(parts)
    except Exception as e:
        audit.error(e)
        return ""