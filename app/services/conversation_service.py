from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Conversation
from ..models.pydantic_models import ConversationCreate, ConversationUpdate
from .base_service import BaseService
from ..utils.validators import validate_agent_exists, validate_user_exists

class ConversationService(BaseService[Conversation, ConversationCreate, ConversationUpdate]):
    def __init__(self):
        super().__init__(Conversation)
    
    def get_by_agent_id(self, db: Session, agent_id: int) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.agent_id == agent_id).all()
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.user_id == user_id).all()
    
    def get_active_conversations(self, db: Session) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.isActive == True).all()
    
    def create(self, db: Session, obj_in: ConversationCreate) -> Conversation:
        validate_agent_exists(db, obj_in.agent_id)
        validate_user_exists(db, obj_in.user_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: ConversationUpdate) -> Optional[Conversation]:
        if hasattr(obj_in, 'agent_id') and obj_in.agent_id is not None:
            validate_agent_exists(db, obj_in.agent_id)
        if hasattr(obj_in, 'user_id') and obj_in.user_id is not None:
            validate_user_exists(db, obj_in.user_id)
        return super().update(db, id, obj_in)