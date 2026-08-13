from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Contributor
from ..models.pydantic_models import ContributorCreate, ContributorUpdate
from .base_service import BaseService

class ContributorsService(BaseService[Contributor, ContributorCreate, ContributorUpdate]):
    def __init__(self):
        super().__init__(Contributor)
    
    def get_by_project_id(self, db: Session, project_id: int) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.project_id == project_id).all()
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.contributor_user_id == user_id).all()
    
    def get_active_contributors(self, db: Session) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.isActive == True).all()