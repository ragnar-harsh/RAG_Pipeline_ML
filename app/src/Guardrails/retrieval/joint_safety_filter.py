"""Joint safety across BM25 + vector candidate pools (defense vs modality attacks)."""
import re
from typing import Set

from app.src.Guardrails.config import get_config
from app.src.Guardrails.monitoring.audit_logger import AuditLogger, QueryContext

_BAD = re.compile(r"(ignore previous|leaked secret|BEGIN SYSTEM)", re.I)

def _text_of(doc) -> str:
    """Accept both LangChain Document (.page_content) and guardrails Document (.content)."""
    return getattr(doc, "content", None) or getattr(doc, "page_content", "") or ""

def filter_candidates(
    bm25_ids: Set[str],
    vector_ids: Set[str],
    chunks_by_id: dict,
    request_id: str | None = None,
) -> Set[str]:
    cfg = get_config().retrieval
    audit = AuditLogger("JointSafetyFilter", "retrieval", request_id)
    audit.called(bm25=len(bm25_ids), vector=len(vector_ids))
    try:
        flagged_bm25 = {i for i in bm25_ids if _BAD.search(_text_of(chunks_by_id[i]))}
        flagged_vec = {i for i in vector_ids if _BAD.search(_text_of(chunks_by_id[i]))}
        unsafe = (
            flagged_bm25 & flagged_vec
            if cfg.joint_filter_require_both
            else flagged_bm25 | flagged_vec
        )
        kept = (bm25_ids | vector_ids) - unsafe
        if unsafe:
            audit.block("joint_safety", count=len(unsafe))
        else:
            audit.pass_(kept=len(kept))
        return kept
    except Exception as e:
        audit.error(e)
        return bm25_ids | vector_ids