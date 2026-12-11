"""Validate document provenance before it can be reranked / used."""
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from Guardrails.config import get_config
from Guardrails.monitoring.audit_logger import AuditLogger


@dataclass
class Document:
    id: str
    content: str
    source: str
    ingested_at: datetime
    verified: bool = False


def check(doc: Document, request_id: str | None = None) -> bool:
    """Return True if doc is trusted enough to proceed."""
    cfg = get_config().retrieval
    audit = AuditLogger("ProvenanceChecker", "retrieval", request_id)
    audit.called(doc_id=doc.id, source=doc.source)
    try:
        now = datetime.now(timezone.utc)
        if doc.source not in [s.strip() for s in cfg.trusted_sources]:
            audit.block("untrusted_source", source=doc.source)
            return False
        age = now - doc.ingested_at.replace(tzinfo=timezone.utc)
        if age > timedelta(days=cfg.max_doc_age_days):
            audit.block("stale_doc", age_days=age.days)
            return False
        if not doc.verified:
            audit.block("unverified")
            return False
        audit.pass_()
        return True
    except Exception as e:
        audit.error(e)
        return False