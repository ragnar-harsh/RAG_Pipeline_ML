from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Message
from ..models.pydantic_models import MessageCreate, MessageUpdate
from .base_service import BaseService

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