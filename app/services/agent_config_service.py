from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import AgentConfiguration
from ..models.pydantic_models import AgentConfigurationCreate, AgentConfigurationUpdate
from .base_service import BaseService

class AgentConfigurationService(BaseService[AgentConfiguration, AgentConfigurationCreate, AgentConfigurationUpdate]):
    def __init__(self):
        super().__init__(AgentConfiguration)
    
    def get_by_agent_id(self, db: Session, agent_id: int) -> List[AgentConfiguration]:
        return db.query(AgentConfiguration).filter(AgentConfiguration.agent_id == agent_id).all()
    
    def get_by_llm_model_id(self, db: Session, llm_model_id: int) -> List[AgentConfiguration]:
        return db.query(AgentConfiguration).filter(AgentConfiguration.llm_model_id == llm_model_id).all()