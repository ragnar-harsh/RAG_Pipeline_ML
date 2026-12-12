"""
GuardrailPipeline — the public API every service uses.

    from Guardrails import GuardrailPipeline
    pipe = GuardrailPipeline(embed_fn=my_embedder)

    # Ingress
    verdict = pipe.check_input(user_text)
    if verdict.blocked: return "Blocked"

    # Retrieval
    docs = [d for d in retrieved if pipe.check_document(d)]
    ranked = pipe.safe_rerank(ranked, chunks_by_id)
    context = pipe.fence(docs)

    # Agent
    decision = pipe.check_tool("execute_sql", {"sql": "..."})
    if decision.action == "block": ...

    # Egress
    safe = pipe.check_output(llm_response)
"""
from typing import Callable, List, Set, Tuple

from app.src.Guardrails.config import get_config
from app.src.Guardrails.monitoring.audit_logger import AuditLogger
from app.src.Guardrails.input.injection_scanner import InjectionScanner, ScanResult
from app.src.Guardrails.input.embedding_anomaly import EmbeddingAnomalyDetector
from app.src.Guardrails.input.pii_ingress import scan_and_redact
from app.src.Guardrails.retrieval.provenance_checker import check as provenance_check, Document
from app.src.Guardrails.retrieval.reranker_safety import apply as reranker_safety
from app.src.Guardrails.retrieval.joint_safety_filter import filter_candidates
from app.src.Guardrails.retrieval.context_fencer import fence
from app.src.Guardrails.agent.policy_engine import PolicyEngine, Decision
from app.src.Guardrails.agent.hitl import requires_hitl
from app.src.Guardrails.output.dlp_scanner import enforce_dlp
from app.src.Guardrails.output.output_encoder import encode

from app.src.Guardrails.monitoring.audit_logger import QueryContext




class GuardrailPipeline:

    def __init__(self, embed_fn: Callable | None = None):
        self.cfg = get_config()
        self.scanner = InjectionScanner() if self.cfg.input.enable_injection_scan else None
        self.anomaly = EmbeddingAnomalyDetector(embed_fn) if (self.cfg.input.enable_embedding_anomaly and embed_fn) else None
        self.policy = PolicyEngine() if self.cfg.agent.enable_policy_engine else None




    # ---------- INGRESS ----------

    # def check_input(self, text: str, request_id: str | None = None) -> ScanResult:
    #     if self.scanner:
    #         r = self.scanner.scan(text, request_id)
    #         if r.blocked:
    #             return r
    #     if self.anomaly and self.anomaly.check(text, request_id):
    #         return ScanResult(blocked=True, score=1.0, hits=["embedding_anomaly"])
    #     cleaned, findings = scan_and_redact(text, request_id)
    #     if self.cfg.input.ingress_pii_action == "block" and findings:
    #         return ScanResult(blocked=True, score=1.0, hits=findings)
    #     return ScanResult(blocked=False, score=0.0, hits=findings)


    def check_input(self, text: str, request_id: str | None = None):
        qctx = QueryContext(text, query_id=request_id or "")
        if self.scanner:
            r = self.scanner.scan(text, request_id=request_id, query=qctx)
            if r.blocked:
                return r, qctx
        if self.anomaly and self.anomaly.check(text, request_id=request_id, query=qctx):
            return ScanResult(blocked=True, score=1.0, hits=["embedding_anomaly"]), qctx
        cleaned, findings = scan_and_redact(text, request_id=request_id, query=qctx)
        if self.cfg.input.ingress_pii_action == "block" and findings:
            return ScanResult(blocked=True, score=1.0, hits=findings), qctx
        return ScanResult(blocked=False, score=0.0, hits=findings), qctx




    # ---------- RETRIEVAL ----------
    def check_document(self, doc: Document, request_id: str | None = None) -> bool:
        if not self.cfg.retrieval.enable_provenance:
            return True
        return provenance_check(doc, request_id)

    def safe_rerank(self, ranked, chunks_by_id, request_id=None):
        if self.cfg.retrieval.enable_reranker_safety:
            return reranker_safety(ranked, chunks_by_id, request_id)
        return ranked

    def filter_joint(self, bm25_ids: Set[str], vector_ids: Set[str], chunks_by_id, request_id=None) -> Set[str]:
        if self.cfg.retrieval.enable_joint_filter:
            return filter_candidates(bm25_ids, vector_ids, chunks_by_id, request_id)
        return bm25_ids | vector_ids

    def fence(self, chunks: List[dict], request_id=None) -> str:
        if self.cfg.retrieval.enable_context_fencing:
            return fence(chunks, request_id)
        return "\n".join(c["content"] for c in chunks)




    # ---------- AGENT ----------
    def check_tool(self, tool: str, args: dict, request_id: str | None = None) -> Decision:
        if not self.policy:
            return Decision(action="allow")
        d = self.policy.evaluate(tool, args, request_id)
        if d.action == "allow" and requires_hitl(tool, request_id):
            d.action = "review"
        return d




    # ---------- EGRESS ----------
    def check_output(self, text: str, request_id: str | None = None) -> str:
        try:
            cleaned = enforce_dlp(text, request_id) if self.cfg.output.enable_dlp else text
            return encode(cleaned, request_id) if self.cfg.output.enable_encoder else cleaned
        except Exception:
            if self.cfg.output.fail_closed:
                raise RuntimeError("Output guardrail failed (fail-closed)")
            return text