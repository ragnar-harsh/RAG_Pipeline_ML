from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import User
from ..models.pydantic_models import UserCreate, UserUpdate
from .base_service import BaseService

class UserService(BaseService[User, UserCreate, UserUpdate]):
    def __init__(self):
        super().__init__(User)
    
    def get_by_username(self, db: Session, username: str) -> Optional[User]:
        return db.query(User).filter(User.username == username).first()
    
    def get_by_email(self, db: Session, email: str) -> Optional[User]:
        return db.query(User).filter(User.email == email).first()
    
    def get_active_users(self, db: Session) -> List[User]:
        return db.query(User).filter(User.isActive == True).all()