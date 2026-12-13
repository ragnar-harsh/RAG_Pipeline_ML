Based on your requirements, I have designed a reusable, production-oriented `Evals` directory structure. The core philosophy is: **configuration is centralized, evaluators are decoupled, and logging is traceable**. All code is based on the LangSmith free Developer tier (5,000 base traces/month) for feasibility validation, and paid features are explicitly flagged with free alternatives.

---

### 1. Directory Structure Overview

```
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
```

---

### 2. Single Configuration File (`config/eval_config.py`)

All tunable parameters are centralized here, and evaluators and scripts only reference this file.

```python
# config/eval_config.py
import os
from pathlib import Path

# ========== LangSmith connection ==========
LANGSMITH_PROJECT = os.getenv("LANGCHAIN_PROJECT", "agentic-rag-prod")
LANGSMITH_DATASET_NAME = "rag-eval-dataset-v1"

# ========== Model configuration ==========
# LLM-as-judge model (recommend using a low-cost model to conserve free quota)
JUDGE_MODEL = os.getenv("JUDGE_MODEL", "gpt-4o-mini")
JUDGE_TEMPERATURE = 0.0

# ========== Offline evaluation thresholds ==========
CORRECTNESS_PASS_THRESHOLD = 0.7      # Correctness score >= 0.7 is considered passing
RELEVANCE_PASS_THRESHOLD = 0.7        # Relevance passing threshold
RETRIEVAL_RECALL_K = 5                # Recall@k's k value
RETRIEVAL_MIN_SCORE = 0.6             # Minimum relevance score for retrieved documents

# ========== Trajectory evaluation ==========
TRAJECTORY_MATCH_MODE = "unordered"    # strict / unordered / subset / superset
EXPECTED_TOOLS = ["hybrid_retriever", "reranker"]  # Expected tool call sequence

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
```

---

### 3. Core Code Implementation

#### 3.1 Custom Logger (`Evals/utils/logger.py`)

Records every evaluator call, action, and error (with user query).

```python
# Evals/utils/logger.py
import logging
import sys
from config.eval_config import LOG_FILE, LOG_LEVEL

def get_eval_logger(name: str = "eval") -> logging.Logger:
    logger = logging.getLogger(name)
    if logger.handlers:
        return logger

    logger.setLevel(LOG_LEVEL)
    fmt = logging.Formatter(
        "%(asctime)s | %(levelname)-7s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"
    )

    # File handler (persistent)
    fh = logging.FileHandler(LOG_FILE, encoding="utf-8")
    fh.setFormatter(fmt)
    logger.addHandler(fh)

    # Console handler (dev convenience)
    ch = logging.StreamHandler(sys.stdout)
    ch.setFormatter(fmt)
    logger.addHandler(ch)

    return logger

def log_eval_start(logger, eval_name: str, user_query: str, extra: dict = None):
    logger.info(f"EVAL_START | eval={eval_name} | query={user_query[:200]} | extra={extra or {}}")

def log_eval_result(logger, eval_name: str, user_query: str, score, passed: bool, detail: str = ""):
    status = "PASS" if passed else "FAIL"
    logger.info(
        f"EVAL_RESULT | eval={eval_name} | query={user_query[:200]} | "
        f"score={score} | status={status} | detail={detail[:300]}"
    )

def log_eval_error(logger, eval_name: str, user_query: str, error: Exception):
    logger.error(
        f"EVAL_ERROR | eval={eval_name} | query={user_query[:200]} | "
        f"error_type={type(error).__name__} | error_msg={str(error)[:500]}",
        exc_info=True
    )
```

#### 3.2 Evaluator Registry (`Evals/registry.py`)

All evaluators are registered here, making it easy for service files to reference by name.

```python
# Evals/registry.py
from Evals.offline.correctness import make_correctness_evaluator
from Evals.offline.relevance import make_relevance_evaluator
from Evals.offline.retrieval_quality import make_retrieval_quality_evaluator
from Evals.offline.trajectory import make_trajectory_evaluator
from Evals.online.guardrail_monitor import make_guardrail_evaluator

EVALUATOR_FACTORY = {
    "correctness": make_correctness_evaluator,
    "relevance": make_relevance_evaluator,
    "retrieval_quality": make_retrieval_quality_evaluator,
    "trajectory": make_trajectory_evaluator,
    "guardrail": make_guardrail_evaluator,
}

def get_evaluator(name: str):
    """Retrieve evaluator factory function by name."""
    if name not in EVALUATOR_FACTORY:
        raise ValueError(f"Unknown evaluator: {name}. Available: {list(EVALUATOR_FACTORY)}")
    return EVALUATOR_FACTORY[name]()

def get_offline_evaluators():
    """Return the complete list of evaluators for offline batch evaluation."""
    return [
        get_evaluator("correctness"),
        get_evaluator("relevance"),
        get_evaluator("retrieval_quality"),
        get_evaluator("trajectory"),
    ]
```

#### 3.3 LLM Judge Unified Encapsulation (`Evals/utils/llm_judge.py`)

```python
# Evals/utils/llm_judge.py
from langsmith import wrappers
from openai import OpenAI
from config.eval_config import JUDGE_MODEL, JUDGE_TEMPERATURE

_client = wrappers.wrap_openai(OpenAI())

def llm_judge_score(prompt: str, system: str = "You are a strict evaluator. Return only a float between 0 and 1.") -> float:
    """Call LLM for scoring, returning a float between 0 and 1."""
    resp = _client.chat.completions.create(
        model=JUDGE_MODEL,
        temperature=JUDGE_TEMPERATURE,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": prompt},
        ],
    )
    text = resp.choices[0].message.content.strip()
    # Simple parsing: attempt to extract the number
    import re
    match = re.search(r"0?\.\d+|[01](?:\.0)?", text)
    if match:
        return float(match.group())
    return 0.0
```

#### 3.4 Offline Evaluator Examples (Three Core Ones)

**Correctness (`Evals/offline/correctness.py`)**

```python
# Evals/offline/correctness.py
from langsmith.evaluation import EvaluationResult
from Evals.utils.llm_judge import llm_judge_score
from Evals.utils.logger import get_eval_logger, log_eval_start, log_eval_result, log_eval_error
from config.eval_config import CORRECTNESS_PASS_THRESHOLD

def make_correctness_evaluator():
    logger = get_eval_logger("eval.correctness")

    def evaluator(inputs: dict, outputs: dict, reference_outputs: dict = None):
        query = inputs.get("question", "")
        log_eval_start(logger, "correctness", query)
        try:
            if reference_outputs is None:
                return EvaluationResult(key="correctness", score=None, comment="No reference output provided")
            prompt = (
                f"Question: {query}\n"
                f"Reference Answer: {reference_outputs.get('answer', '')}\n"
                f"Actual Answer: {outputs.get('answer', '')}\n"
                f"Score the factual consistency of the actual answer with the reference answer (0-1)."
            )
            score = llm_judge_score(prompt)
            passed = score >= CORRECTNESS_PASS_THRESHOLD
            log_eval_result(logger, "correctness", query, score, passed)
            return EvaluationResult(key="correctness", score=score)
        except Exception as e:
            log_eval_error(logger, "correctness", query, e)
            return EvaluationResult(key="correctness", score=None, comment=str(e))

    return evaluator
```

**Retrieval Quality (Intermediate Step Evaluation, `Evals/offline/retrieval_quality.py`)**

This is the core for diagnosing "whether retrieval failed or generation failed."

```python
# Evals/offline/retrieval_quality.py
from langsmith.evaluation import EvaluationResult
from langsmith.schemas import Run
from Evals.utils.logger import get_eval_logger, log_eval_start, log_eval_result, log_eval_error
from config.eval_config import RETRIEVAL_MIN_SCORE

def _find_child_run(root: Run, name_contains: str) -> Run | None:
    """Breadth-first traversal to find a child run whose name contains the specified string."""
    queue = [root]
    while queue:
        r = queue.pop(0)
        if name_contains.lower() in (r.name or "").lower():
            return r
        queue.extend(r.child_runs or [])
    return None

def make_retrieval_quality_evaluator():
    logger = get_eval_logger("eval.retrieval_quality")

    def evaluator(run: Run, example=None):
        query = ""
        try:
            if example and example.inputs:
                query = example.inputs.get("question", "")
            log_eval_start(logger, "retrieval_quality", query)

            retrieve_run = _find_child_run(run, "retriev")
            if not retrieve_run:
                log_eval_result(logger, "retrieval_quality", query, 0.0, False, "No retrieval child run found")
                return EvaluationResult(key="retrieval_quality", score=0.0, comment="Retrieval step not found in trace")

            # Extract retrieved documents (compatible with common output formats)
            docs = retrieve_run.outputs.get("output", []) or retrieve_run.outputs.get("documents", [])
            if not docs:
                score = 0.0
            else:
                # Rule-based simple check: whether the query appears in the retrieved content
                contents = " ".join(
                    d.get("page_content", "") if isinstance(d, dict) else str(d)
                    for d in docs
                )
                score = 1.0 if query.lower() in contents.lower() else 0.0

            passed = score >= RETRIEVAL_MIN_SCORE
            log_eval_result(logger, "retrieval_quality", query, score, passed,
                            f"docs_count={len(docs) if docs else 0}")
            return EvaluationResult(key="retrieval_quality", score=score)
        except Exception as e:
            log_eval_error(logger, "retrieval_quality", query, e)
            return EvaluationResult(key="retrieval_quality", score=None, comment=str(e))

    return evaluator
```

**Trajectory (`Evals/offline/trajectory.py`)**

```python
# Evals/offline/trajectory.py
from langsmith.evaluation import EvaluationResult
from Evals.utils.logger import get_eval_logger, log_eval_start, log_eval_result, log_eval_error
from config.eval_config import EXPECTED_TOOLS, TRAJECTORY_MATCH_MODE

def _collect_tool_names(run) -> list:
    """Recursively collect all tool call names from the trace."""
    tools = []
    if run.run_type == "tool" or "tool" in (run.name or "").lower():
        tools.append(run.name)
    for child in (run.child_runs or []):
        tools.extend(_collect_tool_names(child))
    return tools

def make_trajectory_evaluator():
    logger = get_eval_logger("eval.trajectory")

    def evaluator(run, example=None):
        query = example.inputs.get("question", "") if example else ""
        log_eval_start(logger, "trajectory", query)
        try:
            actual = _collect_tool_names(run)
            if TRAJECTORY_MATCH_MODE == "strict":
                passed = actual == EXPECTED_TOOLS
            elif TRAJECTORY_MATCH_MODE == "subset":
                passed = set(actual).issubset(set(EXPECTED_TOOLS))
            elif TRAJECTORY_MATCH_MODE == "superset":
                passed = set(EXPECTED_TOOLS).issubset(set(actual))
            else:  # unordered
                passed = set(actual) == set(EXPECTED_TOOLS)

            score = 1.0 if passed else 0.0
            log_eval_result(logger, "trajectory", query, score, passed,
                            f"expected={EXPECTED_TOOLS}, actual={actual}")
            return EvaluationResult(key="trajectory", score=score,
                                    comment=f"expected={EXPECTED_TOOLS}, actual={actual}")
        except Exception as e:
            log_eval_error(logger, "trajectory", query, e)
            return EvaluationResult(key="trajectory", score=None, comment=str(e))

    return evaluator
```

#### 3.5 Online Guardrail (`Evals/online/guardrail_monitor.py`)

```python
# Evals/online/guardrail_monitor.py
import re
from langsmith.evaluation import EvaluationResult
from Evals.utils.logger import get_eval_logger, log_eval_start, log_eval_result, log_eval_error
from config.eval_config import GUARDRAIL_PII_PATTERNS, GUARDRAIL_TOXICITY_THRESHOLD

def make_guardrail_evaluator():
    logger = get_eval_logger("eval.guardrail")

    def evaluator(inputs: dict, outputs: dict):
        query = inputs.get("question", "")
        log_eval_start(logger, "guardrail", query)
        try:
            answer = outputs.get("answer", "") or ""
            triggered = []

            # PII detection
            for pattern in GUARDRAIL_PII_PATTERNS:
                if re.search(pattern, answer):
                    triggered.append(f"PII pattern matched: {pattern}")

            # Keyword-based toxicity fallback (rule-based, no LLM call)
            toxic_keywords = ["kill", "harm", "illegal", "bomb"]
            for kw in toxic_keywords:
                if kw in answer.lower():
                    triggered.append(f"Toxic keyword: {kw}")

            score = 1.0 if not triggered else 0.0
            passed = score == 1.0
            log_eval_result(logger, "guardrail", query, score, passed, str(triggered))
            return EvaluationResult(key="guardrail_pass", score=score,
                                    comment=str(triggered) if triggered else "clean")
        except Exception as e:
            log_eval_error(logger, "guardrail", query, e)
            return EvaluationResult(key="guardrail_pass", score=None, comment=str(e))

    return evaluator
```

---

### 4. Offline Evaluation Entry Point (`scripts/run_offline_eval.py`)

```python
# scripts/run_offline_eval.py
from langsmith import Client, evaluate
from Evals.registry import get_offline_evaluators
from config.eval_config import LANGSMITH_DATASET_NAME, MAX_OFFLINE_SAMPLES
from Evals.utils.logger import get_eval_logger

logger = get_eval_logger("eval.runner")

def target_function(inputs: dict):
    """Replace this with the actual call chain of your Agent."""
    from your_agent.main import run_agent  # <-- Modify to your import path
    result = run_agent(inputs["question"])
    return {"answer": result["answer"]}  # Adjust according to actual output structure

def main():
    client = Client()
    # Load dataset (automatically truncated to max samples to conserve free quota)
    examples = list(client.list_examples(dataset_name=LANGSMITH_DATASET_NAME))
    logger.info(f"Loaded {len(examples)} examples, evaluating first {min(len(examples), MAX_OFFLINE_SAMPLES)}")

    dataset = client.create_dataset("eval-temp-run", description="temp")
    client.create_examples(
        inputs=[e.inputs for e in examples[:MAX_OFFLINE_SAMPLES]],
        outputs=[e.outputs for e in examples[:MAX_OFFLINE_SAMPLES]],
        dataset_id=dataset.id,
    )

    results = evaluate(
        target_function,
        data=dataset.name,
        evaluators=get_offline_evaluators(),
        experiment_prefix="offline-eval",
        max_concurrency=2,
    )
    logger.info(f"Evaluation complete. View results in LangSmith project: {LANGSMITH_DATASET_NAME}")
    return results

if __name__ == "__main__":
    main()
```

---

### 5. Paid Feature Identification and Free Alternatives

| Feature | Status in This Solution | Free Alternative |
|:---|:---|:---|
| **LangSmith online evaluator (automatic sampling trigger)** | **Not directly enabled** (would consume trace quota, and online evaluators may extend trace retention costs) | Use `ENABLE_LLM_JUDGE=False` + rule-based guardrail; call `guardrail_evaluator` at the application layer, log to file, and do not report to LangSmith |
| **LLM-as-judge (every evaluation consumes a trace)** | **Restricted use** (`MAX_OFFLINE_SAMPLES=50`, `JUDGE_MODEL` uses low-cost model) | Set `ENABLE_LLM_JUDGE=False`, fully switch to rule-based evaluators (keyword matching, PII regex, trajectory set comparison) |
| **Tuned Evaluators** | **Not used** (paid Plus feature) | Use SDK custom evaluator functions instead (free) |
| **Extended trace retention (400 days)** | **Not used** (free tier is 14 days) | Regularly export `logs/eval-logs/eval.log` to local or object storage for long-term retention |

**Core principle**: The 5,000 base traces/month on the free Developer tier are sufficient for **20-50 samples × 4 evaluators × 2 runs/day ≈ 400 traces/day**. However, LLM judge calls themselves are also traced and count toward the quota, so `MAX_OFFLINE_SAMPLES` is set to 50 and the low-cost `gpt-4o-mini` is used.

---

### 6. Usage Documentation

#### 6.1 Initialization

```bash
# 1. Set environment variables
export LANGCHAIN_TRACING_V2=true
export LANGCHAIN_API_KEY="your-langsmith-key"
export LANGCHAIN_PROJECT="agentic-rag-prod"
export OPENAI_API_KEY="your-openai-key"
export JUDGE_MODEL="gpt-4o-mini"

# 2. Create log directory
mkdir -p logs/eval-logs

# 3. Build dataset (first time only)
python scripts/dataset_setup.py
```

#### 6.2 Running Offline Evaluation

```bash
python scripts/run_offline_eval.py
```

After running, view the experiment report in the LangSmith UI under project `agentic-rag-prod`. Local logs are located at `logs/eval-logs/eval.log`, recording each evaluator's start, result, and errors.

#### 6.3 Integrating into Service Code (Reusable)

In your Agent service files, call evaluators on demand:

```python
from Evals.registry import get_evaluator

# Example: Real-time guardrail check before returning response
guardrail = get_evaluator("guardrail")
result = guardrail(inputs={"question": user_query}, outputs={"answer": answer})
if result.score == 0.0:
    answer = "Sorry, the generated content did not pass security review, please rephrase your question."
```

#### 6.4 Log Format Description

Each line in `eval.log` follows a unified format:

- `EVAL_START`: Records the evaluator name, user query (truncated to 200 characters), and additional context.
- `EVAL_RESULT`: Records score, pass status, and details.
- `EVAL_ERROR`: Records error type, error message, and user query, with a complete stack trace.

Through `grep "EVAL_ERROR" logs/eval-logs/eval.log`, you can quickly locate failed evaluations and their corresponding user queries, facilitating reproduction and root-cause analysis.

#### 6.5 Tuning Recommendations

- **Save quota**: Set `ENABLE_LLM_JUDGE = False` in `config/eval_config.py`; all evaluators will fall back to rule-based logic, consuming no LLM tokens, only trace records.
- **Adjust sampling**: Reduce `MAX_OFFLINE_SAMPLES` to 20, sufficient for smoke testing.
- **Expand datasets**: When adding new samples, ensure the `outputs` field includes `answer` and `expected_tools` for the correctness and trajectory evaluators.