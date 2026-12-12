"""Subprocess-based sandboxed execution (free; upgrade to Docker for prod)."""
import os
import resource
import subprocess
import tempfile
from app.src.Guardrails.config import get_config
from app.src.Guardrails.monitoring.audit_logger import AuditLogger


def _limit_resources(memory_mb: int):
    def _set():
        resource.setrlimit(
            resource.RLIMIT_AS, (memory_mb * 1024 * 1024, memory_mb * 1024 * 1024)
        )
        resource.setrlimit(resource.RLIMIT_CPU, (30, 30))
    return _set


def run_python(code: str, request_id: str | None = None) -> dict:
    cfg = get_config().agent
    audit = AuditLogger("Sandbox", "agent", request_id)
    audit.called(code_len=len(code))
    try:
        with tempfile.TemporaryDirectory() as td:
            script = os.path.join(td, "job.py")
            with open(script, "w") as f:
                f.write(code)
            proc = subprocess.run(
                ["python3", "-I", script],
                capture_output=True, text=True,
                timeout=cfg.sandbox_timeout_sec,
                preexec_fn=_limit_resources(cfg.sandbox_memory_mb),
                cwd=td,
                env={"PATH": "/usr/bin:/bin"},  # minimal env
            )
        audit.pass_(returncode=proc.returncode)
        return {"ok": proc.returncode == 0, "stdout": proc.stdout, "stderr": proc.stderr}
    except subprocess.TimeoutExpired:
        audit.block("timeout")
        return {"ok": False, "error": "timeout"}
    except Exception as e:
        audit.error(e)
        return {"ok": False, "error": str(e)}