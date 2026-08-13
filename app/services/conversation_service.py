from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Conversation
from ..models.pydantic_models import ConversationCreate, ConversationUpdate
from .base_service import BaseService

class ConversationService(BaseService[Conversation, ConversationCreate, ConversationUpdate]):
    def __init__(self):
        super().__init__(Conversation)
    
    def get_by_agent_id(self, db: Session, agent_id: int) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.agent_id == agent_id).all()
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.user_id == user_id).all()
    
    def get_active_conversations(self, db: Session) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.isActive == True).all()