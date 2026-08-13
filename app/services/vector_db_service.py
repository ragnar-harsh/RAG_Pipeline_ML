from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import VectorDB
from ..models.pydantic_models import VectorDBCreate, VectorDBUpdate
from .base_service import BaseService

class VectorDBService(BaseService[VectorDB, VectorDBCreate, VectorDBUpdate]):
    def __init__(self):
        super().__init__(VectorDB)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[VectorDB]:
        return db.query(VectorDB).filter(VectorDB.user_id == user_id).all()
    
    def get_active_dbs(self, db: Session) -> List[VectorDB]:
        return db.query(VectorDB).filter(VectorDB.isActive == True).all()