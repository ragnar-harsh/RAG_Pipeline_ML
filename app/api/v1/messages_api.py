from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ...core.database import get_db
from ...services.message_service import MessageService
from ...models.pydantic_models import MessageCreate, MessageUpdate, MessageResponse

router = APIRouter(prefix="/messages", tags=["Messages"])
message_service = MessageService()

@router.get("/", response_model=List[MessageResponse])
def get_messages(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    messages = message_service.get_all(db, skip=skip, limit=limit)
    return messages

@router.get("/{message_id}", response_model=MessageResponse)
def get_message(message_id: int, db: Session = Depends(get_db)):
    message = message_service.get_by_id(db, message_id)
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    return message

@router.post("/", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def create_message(message: MessageCreate, db: Session = Depends(get_db)):
    return message_service.create(db, message)

@router.put("/{message_id}", response_model=MessageResponse)
def update_message(message_id: int, message: MessageUpdate, db: Session = Depends(get_db)):
    updated_message = message_service.update(db, message_id, message)
    if not updated_message:
        raise HTTPException(status_code=404, detail="Message not found")
    return updated_message

@router.delete("/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(message_id: int, db: Session = Depends(get_db)):
    if not message_service.delete(db, message_id):
        raise HTTPException(status_code=404, detail="Message not found")
    return None

@router.get("/conversation/{conversation_id}", response_model=List[MessageResponse])
def get_messages_by_conversation(conversation_id: int, db: Session = Depends(get_db)):
    messages = message_service.get_by_conversation_id(db, conversation_id)
    return messages

@router.post("/{message_id}/read", response_model=MessageResponse)
def mark_message_as_read(message_id: int, db: Session = Depends(get_db)):
    message = message_service.mark_as_read(db, message_id)
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    return message