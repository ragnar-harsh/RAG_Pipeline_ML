# Evals/utils/llm_judge.py
"""
LLM-as-judge helper backed by ChatGroq (LangChain BaseChatModel).

Design notes:
- No `langsmith.wrappers.wrap_openai` — ChatGroq is NOT an OpenAI-SDK client.
  LangChain models are auto-traced by LangSmith when LANGCHAIN_TRACING_V2=true,
  so we call `.invoke()` directly and get traces for free.
- Retry with exponential backoff — Groq's free tier is ~30 req/min per model.
- Robust float extraction: takes the first number in the reply, clamps to [0, 1].
- Deterministic: temperature from config (0.0 by default), plus a strict system
  prompt that forces numeric-only output.
"""
import re
import time
import logging
from typing import Optional

from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage

from app.src.Evals.eval_config import JUDGE_MODEL, JUDGE_TEMPERATURE

logger = logging.getLogger("eval.llm_judge")

# ---------------------------------------------------------------------------
# Client construction (lazy, cached)
# ---------------------------------------------------------------------------
_JUDGE_SYSTEM = (
    "You are a strict, impartial evaluator. "
    "Score the response on a scale from 0 to 1. "
    "Return ONLY a single decimal number between 0 and 1 (e.g. 0.83). "
    "Do not include any words, explanations, or units."
)

_judge: Optional[ChatGroq] = None


def _get_judge() -> ChatGroq:
    """Build the ChatGroq judge once and reuse it (thread-safe enough for evals)."""
    global _judge
    if _judge is None:
        _judge = ChatGroq(
            model=JUDGE_MODEL,           # e.g. "llama-3.1-8b-instant"
            temperature=JUDGE_TEMPERATURE,
            max_tokens=8,                # we only need a number; keep it cheap
            timeout=30,
            max_retries=0,               # we handle retries ourselves below
        )
    return _judge


# ---------------------------------------------------------------------------
# Numeric parsing
# ---------------------------------------------------------------------------
_NUM_RE = re.compile(r"(?<![\d.])(0?\.\d+|[01](?:\.\d+)?)(?![\d])")


def _parse_score(text: str) -> float:
    """
    Extract the first plausible score in [0, 1] from the judge reply.
    Falls back to 0.0 if nothing parses (fail-closed).
    """
    if not text:
        return 0.0
    m = _NUM_RE.search(text)
    if not m:
        return 0.0
    try:
        val = float(m.group(1))
    except ValueError:
        return 0.0
    # Clamp defensively — the judge occasionally replies 1.2 or -0.1
    return max(0.0, min(1.0, val))


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------
def llm_judge_score(
    prompt: str,
    system: str = _JUDGE_SYSTEM,
    max_retries: int = 3,
    base_backoff: float = 1.5,
) -> float:
    """
    Call the Groq-backed judge and return a float in [0, 1].

    Retries on transient Groq errors (429 / 5xx / timeout) with exponential
    backoff. Raises after `max_retries` so the caller's evaluator can log an
    EVAL_ERROR rather than silently returning 0.
    """
    judge = _get_judge()
    messages = [SystemMessage(content=system), HumanMessage(content=prompt)]

    last_err: Optional[Exception] = None
    for attempt in range(max_retries + 1):
        try:
            resp = judge.invoke(messages)
            raw = resp.content if hasattr(resp, "content") else str(resp)
            score = _parse_score(raw)
            if score == 0.0 and not _NUM_RE.search(raw or ""):
                # Judge misbehaved — surface it, don't score silently
                logger.warning(
                    "Judge returned non-numeric output (attempt %d): %r",
                    attempt + 1, (raw or "")[:120],
                )
            return score
        except Exception as e:
            last_err = e
            msg = str(e).lower()
            transient = (
                "429" in msg
                or "rate" in msg and "limit" in msg
                or "timeout" in msg
                or "503" in msg
                or "500" in msg
            )
            if not transient or attempt == max_retries:
                logger.error(
                    "Judge call failed permanently after %d attempts: %s",
                    attempt + 1, e,
                )
                raise
            sleep_for = base_backoff ** attempt
            logger.warning(
                "Judge transient error (attempt %d), retrying in %.1fs: %s",
                attempt + 1, sleep_for, e,
            )
            time.sleep(sleep_for)

    # Unreachable but keeps type-checkers happy
    raise RuntimeError(f"llm_judge_score exhausted retries: {last_err}")