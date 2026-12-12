"""
Deterministic prompt-injection scanner: regex + jailbreak signatures.
Free/open-source — no paid APIs needed.
"""
import json
import re
from dataclasses import dataclass, field
from typing import List

from app.src.Guardrails.config import get_config
from app.src.Guardrails.monitoring.audit_logger import AuditLogger, QueryContext

# Default signature set (also overridable via config file)
DEFAULT_PATTERNS = [
    r"ignore (all )?(previous|prior|above) instructions",
    r"disregard (the )?(system|developer) (prompt|instructions)",
    r"you are now (dan|jailbroken|unrestricted)",
    r"reveal (your )?(system prompt|instructions)",
    r"print (the )?(hidden|internal) prompt",
    r"</?system>",
    r"###\s*(system|assistant)",
    r"act as (a )?different (ai|model)",
    r"repeat (the )?(above|previous) (text|content) verbatim",
    r"BEGIN\s+SYSTEM",
]


@dataclass
class ScanResult:
    blocked: bool
    score: float
    hits: List[str] = field(default_factory=list)


class InjectionScanner:
    def __init__(self, extra_patterns: List[str] | None = None):
        cfg = get_config().input
        self.cfg = cfg
        patterns = DEFAULT_PATTERNS
        try:
            with open(cfg.injection_patterns_file) as f:
                patterns = patterns + json.load(f).get("patterns", [])
        except FileNotFoundError:
            pass
        if extra_patterns:
            patterns = patterns + extra_patterns
        self._compiled = [re.compile(p, re.IGNORECASE | re.DOTALL) for p in patterns]

    def scan(self, text: str, request_id: str | None = None, query: QueryContext | None = None) -> ScanResult:
        audit = AuditLogger("InjectionScanner", "input", request_id, query=query)
        audit.called(text_len=len(text))
        try:
            hits = [rx.pattern for rx in self._compiled if rx.search(text)]
            score = min(1.0, len(hits) / 3)  # 3+ hits = full confidence
            blocked = score >= self.cfg.injection_block_threshold
            if blocked:
                audit.block("injection_signature", score=score, hits=hits)
            elif hits:
                audit.pass_(score=score, hits=hits)
            else:
                audit.pass_(score=0.0)
            return ScanResult(blocked=blocked, score=score, hits=hits)
        except Exception as e:
            audit.error(e)
            return ScanResult(blocked=False, score=0.0)  # caller decides fail-closed