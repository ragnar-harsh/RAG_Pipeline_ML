from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import EmbeddingModel
from ..models.pydantic_models import EmbeddingModelCreate, EmbeddingModelUpdate
from .base_service import BaseService
from ..utils.validators import validate_user_exists

class EmbeddingModelService(BaseService[EmbeddingModel, EmbeddingModelCreate, EmbeddingModelUpdate]):
    def __init__(self):
        super().__init__(EmbeddingModel)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[EmbeddingModel]:
        return db.query(EmbeddingModel).filter(EmbeddingModel.user_id == user_id).all()
    
    def get_by_provider(self, db: Session, provider: str) -> List[EmbeddingModel]:
        return db.query(EmbeddingModel).filter(EmbeddingModel.provider == provider).all()
    
    def get_active_models(self, db: Session) -> List[EmbeddingModel]:
        return db.query(EmbeddingModel).filter(EmbeddingModel.isActive == True).all()
    
    def create(self, db: Session, obj_in: EmbeddingModelCreate) -> EmbeddingModel:
        validate_user_exists(db, obj_in.user_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: EmbeddingModelUpdate) -> Optional[EmbeddingModel]:
        if hasattr(obj_in, 'user_id') and obj_in.user_id is not None:
            validate_user_exists(db, obj_in.user_id)
        return super().update(db, id, obj_in)

