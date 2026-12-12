# Guardrails/input/pii_ingress.py
"""PII detection on user input using deterministic regex + entropy."""
import math
import re
from typing import List, Tuple

from app.src.Guardrails.monitoring.audit_logger import AuditLogger, QueryContext
from app.src.Guardrails.config import get_config

PATTERNS = {
    "email": re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+"),
    "phone": re.compile(r"\+?\d{1,3}[\s.-]?\(?\d{3,4}\)?[\s.-]?\d{3}[\s.-]?\d{4}"),
    "credit_card": re.compile(r"\b(?:\d[ -]*?){13,19}\b"),
    "ssn": re.compile(r"\b\d{3}-\d{2}-\d{4}\b"),
    "api_key": re.compile(r"\b(sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36})\b"),
}


def _shannon(s: str) -> float:
    if not s:
        return 0.0
    probs = [s.count(c) / len(s) for c in set(s)]
    return -sum(p * math.log2(p) for p in probs)


def _find_secrets(text: str, entropy_threshold: float) -> List[str]:
    hits = []
    for tok in re.findall(r"\S{20,}", text):
        if _shannon(tok) >= entropy_threshold:
            hits.append(tok)
    return hits


def scan_and_redact(text: str, request_id: str | None = None, query: QueryContext | None = None) -> Tuple[str, List[str]]:
    cfg = get_config()
    audit = AuditLogger("PIIIngress", "input", request_id, query=query)
    audit.called(text_len=len(text))
    try:
        findings = []
        out = text
        for kind, rx in PATTERNS.items():
            for m in rx.findall(out):
                findings.append(kind)
            out = rx.sub(f"<REDACTED:{kind}>", out)
        secrets = _find_secrets(out, cfg.output.entropy_threshold)
        for s in secrets:
            findings.append("high_entropy")
            out = out.replace(s, "<REDACTED:secret>")

        action = cfg.input.ingress_pii_action
        if findings:
            if action == "block":
                audit.block("ingress_pii", kinds=list(set(findings)))
                return "", findings
            audit.redact(count=len(findings), kinds=list(set(findings)))
        else:
            audit.pass_()
        return out, findings
    except Exception as e:
        audit.error(e)
        return text, []