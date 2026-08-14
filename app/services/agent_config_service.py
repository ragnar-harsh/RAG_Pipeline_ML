from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import AgentConfiguration
from ..models.pydantic_models import AgentConfigurationCreate, AgentConfigurationUpdate
from .base_service import BaseService
from ..utils.validators import (
    validate_agent_exists, 
    validate_llm_model_exists, 
    validate_embedding_model_exists,
    validate_vector_db_exists
)

class AgentConfigurationService(BaseService[AgentConfiguration, AgentConfigurationCreate, AgentConfigurationUpdate]):
    def __init__(self):
        super().__init__(AgentConfiguration)
    
    def get_by_agent_id(self, db: Session, agent_id: int) -> List[AgentConfiguration]:
        return db.query(AgentConfiguration).filter(AgentConfiguration.agent_id == agent_id).all()
    
    def get_by_llm_model_id(self, db: Session, llm_model_id: int) -> List[AgentConfiguration]:
        return db.query(AgentConfiguration).filter(AgentConfiguration.llm_model_id == llm_model_id).all()
    
    def create(self, db: Session, obj_in: AgentConfigurationCreate) -> AgentConfiguration:
        # Validate all foreign keys
        validate_agent_exists(db, obj_in.agent_id)
        validate_llm_model_exists(db, obj_in.llm_model_id)
        validate_embedding_model_exists(db, obj_in.embedding_model_id)
        validate_vector_db_exists(db, obj_in.vector_db_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: AgentConfigurationUpdate) -> Optional[AgentConfiguration]:
        # Validate foreign keys if they're being updated
        if hasattr(obj_in, 'agent_id') and obj_in.agent_id is not None:
            validate_agent_exists(db, obj_in.agent_id)
        if hasattr(obj_in, 'llm_model_id') and obj_in.llm_model_id is not None:
            validate_llm_model_exists(db, obj_in.llm_model_id)
        if hasattr(obj_in, 'embedding_model_id') and obj_in.embedding_model_id is not None:
            validate_embedding_model_exists(db, obj_in.embedding_model_id)
        if hasattr(obj_in, 'vector_db_id') and obj_in.vector_db_id is not None:
            validate_vector_db_exists(db, obj_in.vector_db_id)
        return super().update(db, id, obj_in)