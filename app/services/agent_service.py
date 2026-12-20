from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Agent
from ..models.pydantic_models import AgentCreate, AgentUpdate
from .base_service import BaseService
import uuid
from ..utils.validators import validate_user_exists, validate_project_exists

class AgentService(BaseService[Agent, AgentCreate, AgentUpdate]):
    def __init__(self):
        super().__init__(Agent)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Agent]:
        return db.query(Agent).filter(Agent.user_id == user_id).all()

    def get_collection_id(self, db: Session, agent_id: int) -> str:
        return db.query(Agent.collection_id).filter(Agent.id == agent_id).scalar()
    
    def get_by_project_id(self, db: Session, project_id: int) -> List[Agent]:
        return db.query(Agent).filter(Agent.project_id == project_id).all()
    
    def get_active_agents(self, db: Session) -> List[Agent]:
        return db.query(Agent).filter(Agent.isActive == True).all()
    
    def create(self, db: Session, obj_in: AgentCreate) -> Agent:
        # Validate foreign keys
        validate_user_exists(db, obj_in.user_id)
        validate_project_exists(db, obj_in.project_id)
        # create_data = obj_in.model_dump()  # use obj_in.dict() on Pydantic v1
        obj_in.collection_id = self._generate_collection_id()
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: AgentUpdate) -> Optional[Agent]:
        # If foreign keys are being updated, validate them
        if hasattr(obj_in, 'user_id') and obj_in.user_id is not None:
            validate_user_exists(db, obj_in.user_id)
        if hasattr(obj_in, 'project_id') and obj_in.project_id is not None:
            validate_project_exists(db, obj_in.project_id)
        return super().update(db, id, obj_in)


    @staticmethod
    def _generate_collection_id() -> str:
        return f"collection_{uuid.uuid4().hex}"