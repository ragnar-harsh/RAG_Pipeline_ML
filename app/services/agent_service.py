from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Agent
from ..models.pydantic_models import AgentCreate, AgentUpdate
from .base_service import BaseService

class AgentService(BaseService[Agent, AgentCreate, AgentUpdate]):
    def __init__(self):
        super().__init__(Agent)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Agent]:
        return db.query(Agent).filter(Agent.user_id == user_id).all()
    
    def get_by_project_id(self, db: Session, project_id: int) -> List[Agent]:
        return db.query(Agent).filter(Agent.project_id == project_id).all()
    
    def get_active_agents(self, db: Session) -> List[Agent]:
        return db.query(Agent).filter(Agent.isActive == True).all()