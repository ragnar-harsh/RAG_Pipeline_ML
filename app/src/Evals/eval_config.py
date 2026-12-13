# config/eval_config.py
import os
from pathlib import Path

# ========== LangSmith connection ==========
LANGSMITH_PROJECT = os.getenv("LANGCHAIN_PROJECT", "agentic-rag-prod")
LANGSMITH_DATASET_NAME = "rag-eval-dataset-v1"

# ========== Model configuration ==========
# LLM-as-judge model (recommend using a low-cost model to conserve free quota)
JUDGE_MODEL = os.getenv("JUDGE_MODEL", "llama-3.1-8b-instant")
JUDGE_TEMPERATURE = 0.0

# ========== Offline evaluation thresholds ==========
CORRECTNESS_PASS_THRESHOLD = 0.7      # Correctness score >= 0.7 is considered passing
RELEVANCE_PASS_THRESHOLD = 0.7        # Relevance passing threshold
RETRIEVAL_RECALL_K = 5                # Recall@k's k value
RETRIEVAL_MIN_SCORE = 0.6             # Minimum relevance score for retrieved documents

# ========== Trajectory evaluation ==========
TRAJECTORY_MATCH_MODE = "unordered"    # strict / unordered / subset / superset
# EXPECTED_TOOLS = ["hybrid_retriever", "reranker"]  # Expected tool call sequence
EXPECTED_TOOLS = ["hybrid_retriever", "reranker", "generate"]

# ========== Online sampling ==========
ONLINE_SAMPLING_RATE = 0.05           # 5% sampling to control free quota consumption
GUARDRAIL_TOXICITY_THRESHOLD = 0.8
GUARDRAIL_PII_PATTERNS = [r"\b\d{3}-\d{2}-\d{4}\b", r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b"]

# ========== Logging ==========
LOG_DIR = Path("logs/eval-logs")
LOG_DIR.mkdir(parents=True, exist_ok=True)
LOG_FILE = LOG_DIR / "eval.log"
LOG_LEVEL = "INFO"

# ========== Free tier guardrails ==========
MAX_OFFLINE_SAMPLES = 50              # Single offline evaluation should not exceed 50 samples
ENABLE_LLM_JUDGE = True               # Set to False to force rule-based only (conserves quota)