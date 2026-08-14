from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from typing import Type, Optional, Any
from ..models.sql_models import User, Project, Agent, LLMModel, EmbeddingModel, VectorDB

def validate_foreign_key(
    db: Session, 
    model: Type, 
    id: Any, 
    field_name: str,
    error_message: Optional[str] = None
) -> None:
    """Validate that a foreign key reference exists"""
    if id is None:
        return
    
    exists = db.query(model).filter(model.id == id).first()
    if not exists:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_message or f"{model.__name__} with id {id} does not exist"
        )

def validate_user_exists(db: Session, user_id: int) -> None:
    """Validate that a user exists"""
    validate_foreign_key(db, User, user_id, "user_id", f"User with id {user_id} does not exist")

def validate_project_exists(db: Session, project_id: int) -> None:
    """Validate that a project exists"""
    validate_foreign_key(db, Project, project_id, "project_id", f"Project with id {project_id} does not exist")

def validate_agent_exists(db: Session, agent_id: int) -> None:
    """Validate that an agent exists"""
    validate_foreign_key(db, Agent, agent_id, "agent_id", f"Agent with id {agent_id} does not exist")

def validate_llm_model_exists(db: Session, llm_model_id: int) -> None:
    """Validate that an LLM model exists"""
    validate_foreign_key(db, LLMModel, llm_model_id, "llm_model_id", f"LLM Model with id {llm_model_id} does not exist")

def validate_embedding_model_exists(db: Session, embedding_model_id: int) -> None:
    """Validate that an embedding model exists"""
    validate_foreign_key(db, EmbeddingModel, embedding_model_id, "embedding_model_id", f"Embedding Model with id {embedding_model_id} does not exist")

def validate_vector_db_exists(db: Session, vector_db_id: int) -> None:
    """Validate that a vector DB exists"""
    validate_foreign_key(db, VectorDB, vector_db_id, "vector_db_id", f"Vector DB with id {vector_db_id} does not exist")