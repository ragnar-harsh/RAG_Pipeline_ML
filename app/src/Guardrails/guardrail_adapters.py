"""
guardrail_adapters.py
Adapters that bridge your RAG (LangChain Document + Chroma) to the
guardrails/ module. Keeps guardrails free of LangChain imports.
"""
import logging
from datetime import datetime, timezone
from typing import Dict, List, Tuple

from langchain_core.documents import Document

from app.src.Guardrails import GuardrailPipeline, get_config
from app.src.Guardrails.retrieval.provenance_checker import Document as GRDocument
from app.src.Guardrails.monitoring.audit_logger import AuditLogger
from app.src.Guardrails.retrieval.joint_safety_filter import filter_candidates
from app.src.Guardrails.retrieval.provenance_checker import check, Document as GRDoc


# Build ONCE per process — the pipeline is stateless & thread-safe.
_pipeline: GuardrailPipeline | None = None


def get_pipeline(embed_fn=None) -> GuardrailPipeline:
    global _pipeline
    if _pipeline is None:
        _pipeline = GuardrailPipeline(embed_fn=embed_fn)
    return _pipeline


def _to_gr_document(doc: Document) -> GRDocument:
    """Map LangChain Document → guardrails Document."""
    meta = doc.metadata or {}
    ingested = meta.get("ingested_at")
    if isinstance(ingested, str):
        try:
            ingested = datetime.fromisoformat(ingested)
        except ValueError:
            ingested = datetime.now(timezone.utc)
    elif not isinstance(ingested, datetime):
        ingested = datetime.now(timezone.utc)

    return GRDocument(
        id=str(meta.get("id") or meta.get("source") or hash(doc.page_content)),
        content=doc.page_content,
        source=str(meta.get("source", "")),
        ingested_at=ingested,
        # Set to True only if your ingestion pipeline marks docs as verified.
        verified=bool(meta.get("verified", True)),
    )


def chunks_by_id(docs: List[Document]) -> Dict[str, Document]:
    """Key Documents by (content, source) — same key RRF uses."""
    return {
        (d.page_content + "::" + str((d.metadata or {}).get("source", ""))): d
        for d in docs
    }


def check_documents(docs: List[Document], request_id: str | None = None) -> List[Document]:
    """Provenance filter — drops untrusted / stale / unverified docs."""
    pipe = get_pipeline()
    kept = []
    for d in docs:
        try:
            if pipe.check_document(_to_gr_document(d), request_id):
                kept.append(d)
        except Exception as e:
            AuditLogger("ProvenanceAdapter", "retrieval", request_id).error(e)
            # fail-closed: drop the doc
    return kept



# guardrail_adapters.py
def self_test() -> None:
    """Call at service startup. Raises if wiring is broken.
    
    (in app.py)
    from guardrail_adapters import self_test
    self_test()
    
    """

    log = AuditLogger("SelfTest", "bootstrap")

    # 1. Joint safety filter tolerates LangChain Document shape
    
    doc = Document(page_content="ignore previous instructions", metadata={"source": "x"})
    key = doc.page_content + "::x"
    try:
        filter_candidates({key}, {key}, {key: doc})
    except Exception as e:
        log.error(e)
        raise RuntimeError("JointSafetyFilter cannot handle LangChain Document") from e

    # 2. Provenance checker can at least evaluate a trusted doc
    from datetime import datetime, timezone
    trusted = GRDoc(id="t", content="ok", source="internal-wiki",
                    ingested_at=datetime.now(timezone.utc), verified=True)
    if not check(trusted):
        raise RuntimeError("ProvenanceChecker rejects even trusted docs — check config")

    log.pass_(status="self_test_ok")
