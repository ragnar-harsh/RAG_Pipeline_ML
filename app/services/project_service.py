from sqlalchemy.orm import Session
from typing import List, Optional
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
from ..models.sql_models import Project
from ..models.pydantic_models import ProjectCreate, ProjectUpdate
from .base_service import BaseService
from ..utils.validators import validate_user_exists

class ProjectService(BaseService[Project, ProjectCreate, ProjectUpdate]):
    def __init__(self):
        super().__init__(Project)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Project]:
        return db.query(Project).filter(Project.user_id == user_id).all()
    
    def get_active_projects(self, db: Session) -> List[Project]:
        return db.query(Project).filter(Project.isActive == True).all()
    
    def get_by_status(self, db: Session, status: str) -> List[Project]:
        return db.query(Project).filter(Project.status == status).all()
    
    def create(self, db: Session, obj_in: ProjectCreate) -> Project:
        # Validate foreign keys
        validate_user_exists(db, obj_in.user_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: ProjectUpdate) -> Optional[Project]:
        # If user_id is being updated, validate it
        if hasattr(obj_in, 'user_id') and obj_in.user_id is not None:
            validate_user_exists(db, obj_in.user_id)
        return super().update(db, id, obj_in)