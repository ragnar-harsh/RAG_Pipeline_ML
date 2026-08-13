import os
import logging
from pathlib import Path


logging.basicConfig(level=logging.INFO)

project_name = "RAG_Pipeline"

list_of_files = [

    ".github/workflows/.gitkeep",
    f"src/{project_name}/__init__.py",
    f"src/{project_name}/components/__init__.py",
    f"src/{project_name}/components/data_ingestion.py",
    f"src/{project_name}/components/data_transformation.py",
    f"src/{project_name}/components/model_trainer.py",
    f"src/{project_name}/components/model_monitoring.py",
    f"src/{project_name}/pipelines/__init__.py",
    f"src/{project_name}/pipelines/ingestion_pipeline.py",
    f"src/{project_name}/pipelines/retrieval_pipeline.py",
    f"src/{project_name}/exception.py",
    f"src/{project_name}/logger.py",
    f"src/{project_name}/utils.py",



    f"app/__init__.py",
    f"app/main.py",

    # f"app/core/",
    f"app/core/__init__.py",
    f"app/core/config.py",
    f"app/core/database.py",
    f"app/core/dependencies.py",

    # f"app/models/",
    f"app/models/__init__.py",
    f"app/models/sql_models.py",
    f"app/models/pydantic_models.py",

    # f"app/services/",
    f"app/services/__init__.py",
    f"app/services/user_service.py",
    f"app/services/project_service.py",
    f"app/services/agent_service.py",
    f"app/services/llm_model_service.py",
    f"app/services/embedding_model_service.py",
    f"app/services/vector_db_service.py",
    f"app/services/document_service.py",
    f"app/services/agent_config_service.py",
    f"app/services/conversation_service.py",
    f"app/services/message_service.py",
    f"app/services/contributors_service.py",


    # f"app/routers/__init__.py",
    # f"app/api/v1/,
    f"app/api/__init__.py",
    f"app/api/v1/__init___api.py",
    f"app/api/v1/users_api.py",
    f"app/api/v1/projects_api.py",
    f"app/api/v1/agents_api.py",
    f"app/api/v1/llm_models_api.py",
    f"app/api/v1/embedding_models_api.py",
    f"app/api/v1/vector_dbs_api.py",
    f"app/api/v1/documents_api.py",
    f"app/api/v1/agent_configurations_api.py",
    f"app/api/v1/conversations_api.py",
    f"app/api/v1/messages_api.py",
    f"app/api/v1/contributors_api.py",
    f"app/api/v1/health_check_api.py",




    # f"app/utils/",
    f"app/utils/__init__.py",
    f"app/utils/validators.py",



    "app.py",
    "Dockerfile",
    "requirements.txt",
    "setup.py",
    ".gitignore",
]


for filepath in list_of_files:
    
    filepath = Path(filepath)
    filedir, filename = os.path.split(filepath)

    if filedir != '':
        os.makedirs(filedir, exist_ok=True)
        logging.info(f"Creating directory: {filedir} for the file {filename}")
    
    if (not os.path.exists(filepath) or (os.path.getsize(filepath) == 0)):
        with open(filepath, 'w') as f:
            pass
            logging.info(f"Creating empty files: {filepath}")
    
    else:
        logging.info(f"{filename} is already exist.")


