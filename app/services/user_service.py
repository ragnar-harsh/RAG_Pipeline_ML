from sqlalchemy.orm import Session
from typing import List, Optional
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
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
    
    def create(self, db: Session, obj_in: UserCreate) -> User:
        # Check for duplicates
        if self.get_by_username(db, obj_in.username):
            raise HTTPException(status_code=400, detail="Username already exists")
        if self.get_by_email(db, obj_in.email):
            raise HTTPException(status_code=400, detail="Email already exists")
        return super().create(db, obj_in)