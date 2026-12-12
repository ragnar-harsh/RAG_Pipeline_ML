"""
Embedding-space anomaly detector.
Uses a scikit-learn IsolationForest trained on benign queries — free.
"""
import os
from app.src.Guardrails.config import get_config
from app.src.Guardrails.monitoring.audit_logger import AuditLogger, QueryContext


class EmbeddingAnomalyDetector:
    def __init__(self, embed_fn, model_path: str | None = None):
        """
        embed_fn: callable(text) -> List[float]  (bring your own embedder)
        """
        self.cfg = get_config().input
        self.embed = embed_fn
        self.model = None
        path = model_path or self.cfg.anomaly_model_path
        try:
            import joblib  # free, pip install joblib
            if os.path.exists(path):
                self.model = joblib.load(path)
        except ImportError:
            pass  # degrade to heuristic mode

    def check(self, text: str, request_id: str | None = None, query: QueryContext | None = None) -> bool:
        """Returns True if text looks anomalous (should be blocked)."""
        audit = AuditLogger("EmbeddingAnomaly", "input", request_id, query=query)
        audit.called(text_len=len(text))
        try:
            if self.model is None:
                # Heuristic fallback: flag very long, highly-conditional prompts
                anomaly_score = min(1.0, len(text) / 4000.0)
                blocked = anomaly_score >= self.cfg.anomaly_threshold
                audit.pass_(mode="heuristic", score=anomaly_score)
                return blocked
            vec = self.embed(text)
            raw = -self.model.score_samples([vec])[0]  # higher = more anomalous
            blocked = raw >= self.cfg.anomaly_threshold
            (audit.block if blocked else audit.pass_)("embedding_anomaly", score=float(raw))
            return blocked
        except Exception as e:
            audit.error(e)
            return False