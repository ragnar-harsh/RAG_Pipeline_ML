from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ...core.database import get_db
from ...services.conversation_service import ConversationService
from ...models.pydantic_models import ConversationCreate, ConversationUpdate, ConversationResponse

router = APIRouter(prefix="/conversations", tags=["Conversations"])
conversation_service = ConversationService()

@router.get("/", response_model=List[ConversationResponse])
def get_conversations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    conversations = conversation_service.get_all(db, skip=skip, limit=limit)
    return conversations

@router.get("/{conversation_id}", response_model=ConversationResponse)
def get_conversation(conversation_id: int, db: Session = Depends(get_db)):
    conversation = conversation_service.get_by_id(db, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation

@router.post("/", response_model=ConversationResponse, status_code=status.HTTP_201_CREATED)
def create_conversation(conversation: ConversationCreate, db: Session = Depends(get_db)):
    return conversation_service.create(db, conversation)

@router.put("/{conversation_id}", response_model=ConversationResponse)
def update_conversation(conversation_id: int, conversation: ConversationUpdate, db: Session = Depends(get_db)):
    updated_conversation = conversation_service.update(db, conversation_id, conversation)
    if not updated_conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return updated_conversation

@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(conversation_id: int, db: Session = Depends(get_db)):
    if not conversation_service.delete(db, conversation_id):
        raise HTTPException(status_code=404, detail="Conversation not found")
    return None

@router.get("/agent/{agent_id}", response_model=List[ConversationResponse])
def get_conversations_by_agent(agent_id: int, db: Session = Depends(get_db)):
    conversations = conversation_service.get_by_agent_id(db, agent_id)
    return conversations

@router.get("/user/{user_id}", response_model=List[ConversationResponse])
def get_conversations_by_user(user_id: int, db: Session = Depends(get_db)):
    conversations = conversation_service.get_by_user_id(db, user_id)
    return conversations