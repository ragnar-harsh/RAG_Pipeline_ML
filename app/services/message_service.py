from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Message
from ..models.pydantic_models import MessageCreate, MessageUpdate
from .base_service import BaseService
from ..utils.validators import validate_foreign_key
from ..models.sql_models import Conversation

class MessageService(BaseService[Message, MessageCreate, MessageUpdate]):
    def __init__(self):
        super().__init__(Message)
    
    def get_by_conversation_id(self, db: Session, conversation_id: int) -> List[Message]:
        return db.query(Message).filter(Message.conversation_id == conversation_id).all()
    
    def get_unread_messages(self, db: Session, conversation_id: int) -> List[Message]:
        return db.query(Message).filter(
            Message.conversation_id == conversation_id,
            Message.is_Read == False
        ).all()
    
    def mark_as_read(self, db: Session, message_id: int) -> Optional[Message]:
        message = self.get_by_id(db, message_id)
        if message:
            message.is_Read = True
            db.commit()
            db.refresh(message)
        return message
    
    def create(self, db: Session, obj_in: MessageCreate) -> Message:
        validate_foreign_key(db, Conversation, obj_in.conversation_id, "conversation_id", "Conversation does not exist")
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: MessageUpdate) -> Optional[Message]:
        if hasattr(obj_in, 'conversation_id') and obj_in.conversation_id is not None:
            validate_foreign_key(db, Conversation, obj_in.conversation_id, "conversation_id", "Conversation does not exist")
        return super().update(db, id, obj_in)