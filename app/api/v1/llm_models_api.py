from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ...core.database import get_db
from ...services.llm_model_service import LLMModelService
from ...models.pydantic_models import LLMModelCreate, LLMModelUpdate, LLMModelResponse

router = APIRouter(prefix="/llm-models", tags=["LLM Models"])
llm_model_service = LLMModelService()

@router.get("/", response_model=List[LLMModelResponse])
def get_llm_models(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all LLM models"""
    models = llm_model_service.get_all(db, skip=skip, limit=limit)
    return models

@router.get("/{model_id}", response_model=LLMModelResponse)
def get_llm_model(model_id: int, db: Session = Depends(get_db)):
    """Get LLM model by ID"""
    model = llm_model_service.get_by_id(db, model_id)
    if not model:
        raise HTTPException(status_code=404, detail="LLM model not found")
    return model

@router.post("/", response_model=LLMModelResponse, status_code=status.HTTP_201_CREATED)
def create_llm_model(model: LLMModelCreate, db: Session = Depends(get_db)):
    """Create a new LLM model"""
    return llm_model_service.create(db, model)

@router.put("/{model_id}", response_model=LLMModelResponse)
def update_llm_model(model_id: int, model: LLMModelUpdate, db: Session = Depends(get_db)):
    """Update LLM model"""
    updated_model = llm_model_service.update(db, model_id, model)
    if not updated_model:
        raise HTTPException(status_code=404, detail="LLM model not found")
    return updated_model

@router.delete("/{model_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_llm_model(model_id: int, db: Session = Depends(get_db)):
    """Delete LLM model"""
    if not llm_model_service.delete(db, model_id):
        raise HTTPException(status_code=404, detail="LLM model not found")
    return None

@router.get("/user/{user_id}", response_model=List[LLMModelResponse])
def get_llm_models_by_user(user_id: int, db: Session = Depends(get_db)):
    """Get LLM models by user ID"""
    models = llm_model_service.get_by_user_id(db, user_id)
    return models

@router.get("/provider/{provider}", response_model=List[LLMModelResponse])
def get_llm_models_by_provider(provider: str, db: Session = Depends(get_db)):
    """Get LLM models by provider"""
    models = llm_model_service.get_by_provider(db, provider)
    return models