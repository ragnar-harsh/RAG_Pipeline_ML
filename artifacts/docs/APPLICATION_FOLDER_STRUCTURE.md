fastapi_project/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── database.py
│   │   └── dependencies.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── sql_models.py
│   │   └── pydantic_models.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── user_service.py
│   │   ├── project_service.py
│   │   ├── agent_service.py
│   │   ├── llm_model_service.py
│   │   ├── embedding_model_service.py
│   │   ├── vector_db_service.py
│   │   ├── document_service.py
│   │   ├── agent_config_service.py
│   │   ├── conversation_service.py
│   │   ├── message_service.py
│   │   └── contributor_service.py
│   ├── api/
│   │   ├── __init__.py
│   │   ├── v1/
│   │   │   ├── __init__.py
│   │   │   ├── routes/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── users.py
│   │   │   │   ├── projects.py
│   │   │   │   ├── agents.py
│   │   │   │   ├── llm_models.py
│   │   │   │   ├── embedding_models.py
│   │   │   │   ├── vector_dbs.py
│   │   │   │   ├── documents.py
│   │   │   │   ├── agent_configurations.py
│   │   │   │   ├── conversations.py
│   │   │   │   ├── messages.py
│   │   │   │   └── contributors.py
│   │   │   └── __init__.py
│   └── utils/
│       ├── __init__.py
│       └── validators.py
├── alembic/
├── .env
├── requirements.txt
└── README.md