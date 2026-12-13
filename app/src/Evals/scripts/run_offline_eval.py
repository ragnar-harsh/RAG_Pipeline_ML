# scripts/run_offline_eval.py
# from langsmith import Client, evaluate
# from app.src.Evals.registry import get_offline_evaluators
# from app.src.Evals.eval_config import LANGSMITH_DATASET_NAME, MAX_OFFLINE_SAMPLES
# from Evals.utils.logger import get_eval_logger

# logger = get_eval_logger("eval.runner")

# def target_function(inputs: dict):
#     """Replace this with the actual call chain of your Agent."""
#     from your_agent.main import run_agent  # <-- Modify to your import path
#     result = run_agent(inputs["question"])
#     return {"answer": result["answer"]}  # Adjust according to actual output structure

# def main():
#     client = Client()
#     # Load dataset (automatically truncated to max samples to conserve free quota)
#     examples = list(client.list_examples(dataset_name=LANGSMITH_DATASET_NAME))
#     logger.info(f"Loaded {len(examples)} examples, evaluating first {min(len(examples), MAX_OFFLINE_SAMPLES)}")

#     dataset = client.create_dataset("eval-temp-run", description="temp")
#     client.create_examples(
#         inputs=[e.inputs for e in examples[:MAX_OFFLINE_SAMPLES]],
#         outputs=[e.outputs for e in examples[:MAX_OFFLINE_SAMPLES]],
#         dataset_id=dataset.id,
#     )

#     results = evaluate(
#         target_function,
#         data=dataset.name,
#         evaluators=get_offline_evaluators(),
#         experiment_prefix="offline-eval",
#         max_concurrency=2,
#     )
#     logger.info(f"Evaluation complete. View results in LangSmith project: {LANGSMITH_DATASET_NAME}")
#     return results

# if __name__ == "__main__":
#     main()



# scripts/run_offline_eval.py
from app.src.Evals.rag_adapter import run_rag_sync
from app.services.rag_service import RAGService  # adjust import
from app.core.database import SessionLocal                     # adjust import

# Module-level singletons so we don't rebuild indexes every call
_SVC = RAGService()
_DB = SessionLocal()

# Set this to the agent_id / collection you want to evaluate
EVAL_AGENT_ID = 1


def target_function(inputs: dict):
    """
    Called once per dataset example by langsmith.evaluate().

    `inputs` must contain at least {"question": str}. Optionally
    {"keyword_filter": [...], "k": int, "candidate_k": int}.
    """
    return run_rag_sync(
        svc=_SVC,
        db=_DB,
        agent_id=inputs.get("agent_id", EVAL_AGENT_ID),
        query=inputs["question"],
        k=inputs.get("k", 3),
        keyword_filter=inputs.get("keyword_filter"),
        candidate_k=inputs.get("candidate_k", 10),
    )

