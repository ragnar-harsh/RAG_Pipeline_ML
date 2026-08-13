from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import LLMModel
from ..models.pydantic_models import LLMModelCreate, LLMModelUpdate
from .base_service import BaseService

class LLMModelService(BaseService[LLMModel, LLMModelCreate, LLMModelUpdate]):
    def __init__(self):
        super().__init__(LLMModel)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.user_id == user_id).all()
    
    def get_by_provider(self, db: Session, provider: str) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.provider == provider).all()
    
    def get_active_models(self, db: Session) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.isActive == True).all()