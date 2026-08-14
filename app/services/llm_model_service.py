from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import LLMModel
from ..models.pydantic_models import LLMModelCreate, LLMModelUpdate
from .base_service import BaseService
from ..utils.validators import validate_user_exists

class LLMModelService(BaseService[LLMModel, LLMModelCreate, LLMModelUpdate]):
    def __init__(self):
        super().__init__(LLMModel)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.user_id == user_id).all()
    
    def get_by_provider(self, db: Session, provider: str) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.provider == provider).all()
    
    def get_active_models(self, db: Session) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.isActive == True).all()
    
    def create(self, db: Session, obj_in: LLMModelCreate) -> LLMModel:
        validate_user_exists(db, obj_in.user_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: LLMModelUpdate) -> Optional[LLMModel]:
        if hasattr(obj_in, 'user_id') and obj_in.user_id is not None:
            validate_user_exists(db, obj_in.user_id)
        return super().update(db, id, obj_in)