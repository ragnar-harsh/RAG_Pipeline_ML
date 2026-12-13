project/
├── config/
│   └── eval_config.py          # Single configuration file (all thresholds, model names, paths)
├── Evals/
│   ├── __init__.py
│   ├── registry.py             # Evaluator registry (unified dispatch)
│   ├── offline/
│   │   ├── correctness.py      # Final answer correctness (LLM-as-judge)
│   │   ├── relevance.py        # Answer relevance (LLM-as-judge)
│   │   ├── retrieval_quality.py# Retrieval quality (intermediate step, rule-based + LLM)
│   │   └── trajectory.py       # Agent trajectory evaluation (tool call sequence)
│   ├── online/
│   │   └── guardrail_monitor.py# Online sampling guardrail detection (rule-based)
│   └── utils/
│       ├── logger.py           # Custom logging wrapper
│       └── llm_judge.py        # LLM-as-judge unified call encapsulation
├── logs/
│   └── eval-logs/
│       └── .gitkeep
└── scripts/
    ├── run_offline_eval.py     # Offline evaluation entry point
    └── dataset_setup.py        # Dataset initialization script