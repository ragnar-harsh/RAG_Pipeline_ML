from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import VectorDB
from ..models.pydantic_models import VectorDBCreate, VectorDBUpdate
from .base_service import BaseService
from ..utils.validators import validate_user_exists

class VectorDBService(BaseService[VectorDB, VectorDBCreate, VectorDBUpdate]):
    def __init__(self):
        super().__init__(VectorDB)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[VectorDB]:
        return db.query(VectorDB).filter(VectorDB.user_id == user_id).all()
    
    def get_active_dbs(self, db: Session) -> List[VectorDB]:
        return db.query(VectorDB).filter(VectorDB.isActive == True).all()

    def create(self, db: Session, obj_in: VectorDBCreate) -> VectorDB:
        validate_user_exists(db, obj_in.user_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: VectorDBUpdate) -> Optional[VectorDB]:
        if hasattr(obj_in, 'user_id') and obj_in.user_id is not None:
            validate_user_exists(db, obj_in.user_id)
        return super().update(db, id, obj_in)