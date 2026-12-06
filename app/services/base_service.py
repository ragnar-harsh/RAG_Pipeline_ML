from sqlalchemy.orm import Session
from typing import List, Optional, Type, Generic, TypeVar, Dict, Any
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
from ..core.database import Base

ModelType = TypeVar("ModelType", bound=Base) # type: ignore
CreateSchemaType = TypeVar("CreateSchemaType")
UpdateSchemaType = TypeVar("UpdateSchemaType")

class BaseService(Generic[ModelType, CreateSchemaType, UpdateSchemaType]):
    def __init__(self, model: Type[ModelType]):
        self.model = model

    def get_all(self, db: Session, skip: int = 0, limit: int = 100) -> List[ModelType]:
        return (
            db.query(self.model)
            .filter(self.model.isActive.is_(True))
            .offset(skip)
            .limit(limit)
            .all()
        )
    
    def get_all_records(self, db: Session, skip: int = 0, limit: int = 100) -> List[ModelType]:
        return db.query(self.model).offset(skip).limit(limit).all()
    
    def get_by_id(self, db: Session, id: int) -> Optional[ModelType]:
        return db.query(self.model).filter(self.model.id == id).first()
    
    def create(self, db: Session, obj_in: CreateSchemaType) -> ModelType:
        try:
            obj_data = obj_in.model_dump()
            db_obj = self.model(**obj_data)
            db.add(db_obj)
            db.commit()
            db.refresh(db_obj)
            return db_obj
        except IntegrityError as e:
            db.rollback()
            # Parse the error message to provide better feedback
            error_msg = str(e.orig) if hasattr(e, 'orig') else str(e)
            if "FOREIGN KEY" in error_msg:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Foreign key constraint failed: {error_msg}"
                )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Database integrity error: {error_msg}"
            )
    
    def update(self, db: Session, id: int, obj_in: UpdateSchemaType) -> Optional[ModelType]:
        db_obj = self.get_by_id(db, id)
        if not db_obj:
            return None
        try:
            update_data = obj_in.model_dump(exclude_unset=True)
            for field, value in update_data.items():
                setattr(db_obj, field, value)
            db.commit()
            db.refresh(db_obj)
            return db_obj
        except IntegrityError as e:
            db.rollback()
            error_msg = str(e.orig) if hasattr(e, 'orig') else str(e)
            if "FOREIGN KEY" in error_msg:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Foreign key constraint failed: {error_msg}"
                )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Database integrity error: {error_msg}"
            )

    def delete(self, db: Session, id: int) -> bool:
        db_obj = self.get_by_id(db, id)
        if not db_obj:
            return False
        try:
            db_obj.isActive = False
            db.add(db_obj)
            db.commit()
            return True
        except IntegrityError as e:
            db.rollback()
            error_msg = str(e.orig) if hasattr(e, "orig") else str(e)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Database integrity error: {error_msg}",
            )
    
    def deletePermanent(self, db: Session, id: int) -> bool:
        db_obj = self.get_by_id(db, id)
        if not db_obj:
            return False
        try:
            db.delete(db_obj)
            db.commit()
            return True
        except IntegrityError as e:
            db.rollback()
            error_msg = str(e.orig) if hasattr(e, 'orig') else str(e)
            if "FOREIGN KEY" in error_msg:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Cannot delete: referenced by other records"
                )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Database integrity error: {error_msg}"
            )