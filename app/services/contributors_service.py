from sqlalchemy.orm import Session
from typing import List, Optional
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
from ..models.sql_models import Contributor
from ..models.pydantic_models import ContributorCreate, ContributorUpdate
from .base_service import BaseService
from ..utils.validators import validate_user_exists, validate_project_exists

class ContributorsService(BaseService[Contributor, ContributorCreate, ContributorUpdate]):
    def __init__(self):
        super().__init__(Contributor)
    
    def get_by_project_id(self, db: Session, project_id: int) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.project_id == project_id).all()
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.contributor_user_id == user_id).all()
    
    def get_active_contributors(self, db: Session) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.isActive == True).all()
    
    def create(self, db: Session, obj_in: ContributorCreate) -> Contributor:
        # Validate foreign keys
        validate_user_exists(db, obj_in.contributor_user_id)
        validate_project_exists(db, obj_in.project_id)
        
        # Check if already exists
        existing = db.query(Contributor).filter(
            Contributor.contributor_user_id == obj_in.contributor_user_id,
            Contributor.project_id == obj_in.project_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Contributor already exists")
        
        try:
            return super().create(db, obj_in)
        except IntegrityError as e:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Database integrity error"
            )
    
    def update(self, db: Session, id: int, obj_in: ContributorUpdate) -> Optional[Contributor]:
        # Get the contributor by composite key
        contributor = db.query(Contributor).filter(Contributor.id == id).first()
        if not contributor:
            return None
        
        # If updating foreign keys, validate them
        if hasattr(obj_in, 'contributor_user_id') and obj_in.contributor_user_id is not None:
            validate_user_exists(db, obj_in.contributor_user_id)
        if hasattr(obj_in, 'project_id') and obj_in.project_id is not None:
            validate_project_exists(db, obj_in.project_id)
        
        return super().update(db, id, obj_in)