from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ...core.database import get_db
from ...services.embedding_model_service import EmbeddingModelService
from ...models.pydantic_models import EmbeddingModelCreate, EmbeddingModelUpdate, EmbeddingModelResponse

router = APIRouter(prefix="/embedding-models", tags=["Embedding Models"])
embedding_model_service = EmbeddingModelService()

@router.get("/", response_model=List[EmbeddingModelResponse])
def get_embedding_models(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    models = embedding_model_service.get_all(db, skip=skip, limit=limit)
    return models

@router.get("/{model_id}", response_model=EmbeddingModelResponse)
def get_embedding_model(model_id: int, db: Session = Depends(get_db)):
    model = embedding_model_service.get_by_id(db, model_id)
    if not model:
        raise HTTPException(status_code=404, detail="Embedding model not found")
    return model

@router.post("/", response_model=EmbeddingModelResponse, status_code=status.HTTP_201_CREATED)
def create_embedding_model(model: EmbeddingModelCreate, db: Session = Depends(get_db)):
    return embedding_model_service.create(db, model)

@router.put("/{model_id}", response_model=EmbeddingModelResponse)
def update_embedding_model(model_id: int, model: EmbeddingModelUpdate, db: Session = Depends(get_db)):
    updated_model = embedding_model_service.update(db, model_id, model)
    if not updated_model:
        raise HTTPException(status_code=404, detail="Embedding model not found")
    return updated_model

@router.delete("/{model_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_embedding_model(model_id: int, db: Session = Depends(get_db)):
    if not embedding_model_service.delete(db, model_id):
        raise HTTPException(status_code=404, detail="Embedding model not found")
    return None

@router.get("/user/{user_id}", response_model=List[EmbeddingModelResponse])
def get_embedding_models_by_user(user_id: int, db: Session = Depends(get_db)):
    models = embedding_model_service.get_by_user_id(db, user_id)
    return models