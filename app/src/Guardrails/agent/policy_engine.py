"""Policy-as-code evaluation for agent tool calls."""
import re
from dataclasses import dataclass
from typing import Any, Dict

import yaml  # free, pip install pyyaml
from app.src.Guardrails.config import get_config
from app.src.Guardrails.monitoring.audit_logger import AuditLogger, QueryContext


@dataclass
class Decision:
    action: str      # allow | block | review
    reason: str = ""


class PolicyEngine:
    def __init__(self, path: str | None = None):
        cfg = get_config().agent
        self.path = path or cfg.policy_file
        try:
            with open(self.path) as f:
                self.policy = yaml.safe_load(f) or {}
        except FileNotFoundError:
            self.policy = {"default_action": "block", "tools": {}}

    def evaluate(
        self, tool: str, args: Dict[str, Any], request_id: str | None = None, query: QueryContext | None = None
    ) -> Decision:
        audit = AuditLogger("PolicyEngine", "agent", request_id, query=query)
        audit.called(tool=tool, arg_keys=list(args.keys()))
        try:
            rule = self.policy.get("tools", {}).get(tool)
            action = (
                rule.get("action") if rule
                else self.policy.get("default_action", "block")
            )
            # Table whitelist constraint
            cons = self.policy.get("constraints", {}).get(tool, {})
            if tool == "execute_sql" and "allowed_tables" in cons:
                sql = args.get("sql", "")
                for tbl in re.findall(r"from\s+(\w+)", sql, re.I):
                    if tbl.lower() not in cons["allowed_tables"]:
                        action = "block"
                        break
            if action == "block":
                audit.block("policy", tool=tool)
            elif action == "review":
                audit.review("policy_hitl", tool=tool)
            else:
                audit.pass_(tool=tool)
            return Decision(action=action)
        except Exception as e:
            audit.error(e)
            # fail-closed
            return Decision(action="block", reason="policy_error")