from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import EmbeddingModel
from ..models.pydantic_models import EmbeddingModelCreate, EmbeddingModelUpdate
from .base_service import BaseService

class EmbeddingModelService(BaseService[EmbeddingModel, EmbeddingModelCreate, EmbeddingModelUpdate]):
    def __init__(self):
        super().__init__(EmbeddingModel)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[EmbeddingModel]:
        return db.query(EmbeddingModel).filter(EmbeddingModel.user_id == user_id).all()
    
    def get_by_provider(self, db: Session, provider: str) -> List[EmbeddingModel]:
        return db.query(EmbeddingModel).filter(EmbeddingModel.provider == provider).all()
    
    def get_active_models(self, db: Session) -> List[EmbeddingModel]:
        return db.query(EmbeddingModel).filter(EmbeddingModel.isActive == True).all()