guardrails/
├── __init__.py
├── config.py                      # Central configuration (all tunables)
├── logging_utils.py               # Custom audit logger → /guardrail-logs
├── orchestrator.py                # GuardrailPipeline — the entry point services call
│
├── input/
│   ├── __init__.py
│   ├── injection_scanner.py       # Regex + jailbreak signature scanner
│   ├── embedding_anomaly.py       # Embedding-space adversarial query classifier
│   └── pii_ingress.py             # PII redaction on user input
│
├── retrieval/
│   ├── __init__.py
│   ├── provenance_checker.py      # Source / metadata validation
│   ├── reranker_safety.py         # Safety scoring on reranked chunks
│   ├── joint_safety_filter.py     # Joint BM25+vector candidate safety check
│   └── context_fencer.py          # Wraps retrieved chunks as untrusted
│
├── agent/
│   ├── __init__.py
│   ├── policy_engine.py           # Policy-as-code for tool calls (allow/block/review)
│   ├── sandbox.py                 # Subprocess sandbox for code execution
│   └── hitl.py                    # Human-in-the-loop trigger
│
├── output/
│   ├── __init__.py
│   ├── dlp_scanner.py             # PII/secret/entropy scanning on output
│   ├── output_encoder.py          # HTML/JS encoding
│   └── fail_closed.py             # Fail-closed wrapper
│
├── monitoring/
│   ├── __init__.py
│   └── audit_logger.py            # Structured audit events
│
└── docs/
    └── USAGE.md                   # Full usage documentation