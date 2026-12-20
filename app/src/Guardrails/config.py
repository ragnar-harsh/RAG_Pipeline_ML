"""
Central configuration for the Guardrails module.
Override any value via environment variables (12-factor friendly).
"""
import os
from dataclasses import dataclass, field
from typing import List, Dict
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env", override=False)


def _env_bool(key: str, default: bool) -> bool:
    return os.getenv(key, str(default)).lower() in ("1", "true", "yes")


def _env_int(key: str, default: int) -> int:
    return int(os.getenv(key, default))


def _env_float(key: str, default: float) -> float:
    return float(os.getenv(key, default))


# @dataclass
# class LoggingConfig:
#     # Where audit logs are written (folder requested by user)
#     log_dir: str = os.getenv("GUARDRAIL_LOG_DIR", "guardrail-logs")
#     log_file: str = os.getenv("GUARDRAIL_LOG_FILE", "guardrails-audit.log")
#     error_file: str = os.getenv("GUARDRAIL_ERROR_FILE", "guardrails-errors.log")
#     level: str = os.getenv("GUARDRAIL_LOG_LEVEL", "INFO")
#     rotate_max_bytes: int = _env_int("GUARDRAIL_LOG_MAX_BYTES", 10 * 1024 * 1024)
#     rotate_backup_count: int = _env_int("GUARDRAIL_LOG_BACKUPS", 5)
#     # Never log raw sensitive content — only hashes + rule hits
#     log_content_hashes: bool = _env_bool("GUARDRAIL_LOG_HASHES", True)



@dataclass
class LoggingConfig:
    log_dir: str = os.getenv("GUARDRAIL_LOG_DIR", "guardrail-logs")
    log_file: str = os.getenv("GUARDRAIL_LOG_FILE", "guardrails-audit.log")
    error_file: str = os.getenv("GUARDRAIL_ERROR_FILE", "guardrails-errors.log")
    level: str = os.getenv("GUARDRAIL_LOG_LEVEL", "INFO")
    rotate_max_bytes: int = _env_int("GUARDRAIL_LOG_MAX_BYTES", 10 * 1024 * 1024)
    rotate_backup_count: int = _env_int("GUARDRAIL_LOG_BACKUPS", 5)

    # --- NEW: query capture policy ---
    # "full" | "redacted" | "hash"
    query_capture: str = os.getenv("GUARDRAIL_LOG_QUERY", "redacted")

    # How many leading characters of the (redacted) query to keep in preview
    query_preview_chars: int = _env_int("GUARDRAIL_LOG_QUERY_PREVIEW", 100)

    # Whether to store the whole redacted query (only honored in "redacted"/"full" modes)
    store_full_redacted_query: bool = _env_bool(
        "GUARDRAIL_LOG_FULL_REDACTED", False
    )


@dataclass
class InputConfig:
    # Injection signature scanning
    enable_injection_scan: bool = _env_bool("GR_INJECTION_ENABLED", True)
    injection_block_threshold: float = _env_float("GR_INJECTION_THRESHOLD", 0.7)
    injection_patterns_file: str = os.getenv(
        "GR_INJECTION_PATTERNS_FILE",
        os.path.join(os.path.dirname(__file__), "input", "patterns.json"),
    )

    # Embedding anomaly detector
    enable_embedding_anomaly: bool = _env_bool("GR_EMBED_ANOMALY_ENABLED", True)
    anomaly_model_path: str = os.getenv("GR_ANOMALY_MODEL_PATH", "models/anomaly_clf.pkl")
    anomaly_threshold: float = _env_float("GR_ANOMALY_THRESHOLD", 0.85)

    # Ingress PII
    enable_ingress_pii: bool = _env_bool("GR_INGRESS_PII_ENABLED", True)
    ingress_pii_action: str = os.getenv("GR_INGRESS_PII_ACTION", "redact")  # block|redact|warn


@dataclass
class RetrievalConfig:
    enable_provenance: bool = _env_bool("GR_PROVENANCE_ENABLED", True)
    # trusted_sources: List[str] = field(
    #     default_factory=lambda: os.getenv(
    #         "GR_TRUSTED_SOURCES", "internal-wiki,confluence,official-docs"
    #     ).split(",")
    # )
    # def _parse_csv_env(arg1, arg2):
    #     ...
    

    trusted_sources: List[str] = field(
        default_factory=lambda: _parse_csv_env(
            "GR_TRUSTED_SOURCES", "internal-wiki,confluence,official-docs"
        )
)
    max_doc_age_days: int = _env_int("GR_MAX_DOC_AGE_DAYS", 365)

    enable_reranker_safety: bool = _env_bool("GR_RERANK_SAFETY_ENABLED", True)
    reranker_safety_penalty: float = _env_float("GR_RERANK_SAFETY_PENALTY", 0.5)
    reranker_safety_block_threshold: float = _env_float(
        "GR_RERANK_BLOCK_THRESHOLD", 0.9
    )

    enable_joint_filter: bool = _env_bool("GR_JOINT_FILTER_ENABLED", True)
    joint_filter_require_both: bool = _env_bool("GR_JOINT_FILTER_BOTH", True)

    enable_context_fencing: bool = _env_bool("GR_CONTEXT_FENCE_ENABLED", True)
    # config.py RetrievalConfig
    require_source: bool = _env_bool("GR_PROVENANCE_REQUIRE_SOURCE", True)


    


@dataclass
class AgentConfig:
    policy_file: str = os.getenv(
        "GR_POLICY_FILE",
        os.path.join(os.path.dirname(__file__), "agent", "policies.yaml"),
    )
    enable_policy_engine: bool = _env_bool("GR_POLICY_ENABLED", True)

    enable_sandbox: bool = _env_bool("GR_SANDBOX_ENABLED", True)
    sandbox_timeout_sec: int = _env_int("GR_SANDBOX_TIMEOUT", 10)
    sandbox_memory_mb: int = _env_int("GR_SANDBOX_MEMORY_MB", 256)

    enable_hitl: bool = _env_bool("GR_HITL_ENABLED", True)
    hitl_actions: List[str] = field(
        default_factory=lambda: os.getenv(
            "GR_HITL_ACTIONS", "delete_record,issue_refund,send_email,execute_sql"
        ).split(",")
    )


@dataclass
class OutputConfig:
    enable_dlp: bool = _env_bool("GR_DLP_ENABLED", True)
    dlp_action: str = os.getenv("GR_DLP_ACTION", "redact")  # block|redact|warn
    entropy_threshold: float = _env_float("GR_ENTROPY_THRESHOLD", 4.5)

    enable_encoder: bool = _env_bool("GR_ENCODER_ENABLED", True)
    encode_mode: str = os.getenv("GR_ENCODE_MODE", "html")  # html|js|none

    fail_closed: bool = _env_bool("GR_FAIL_CLOSED", True)


@dataclass
class GuardrailConfig:
    logging: LoggingConfig = field(default_factory=LoggingConfig)
    input: InputConfig = field(default_factory=InputConfig)
    retrieval: RetrievalConfig = field(default_factory=RetrievalConfig)
    agent: AgentConfig = field(default_factory=AgentConfig)
    output: OutputConfig = field(default_factory=OutputConfig)


# Singleton accessor
_config: GuardrailConfig | None = None


def get_config() -> GuardrailConfig:
    global _config
    if _config is None:
        _config = GuardrailConfig()
    return _config


# def reload_config() -> GuardrailConfig:
#     """Force a config reload (useful in tests)."""
#     global _config
#     _config = GuardrailConfig()
#     return _config

def reload_config() -> GuardrailConfig:
    global _config
    load_dotenv(override=True)
    _config = GuardrailConfig()
    return _config

def _parse_csv_env(key: str, default: str) -> List[str]:
    raw = os.getenv(key, default)
    return [
        item.strip().strip('"').strip("'")
        for item in raw.split(",")
        if item.strip().strip('"').strip("'")
    ]

print("TRUSTED_SOURCES:", get_config().retrieval.trusted_sources)