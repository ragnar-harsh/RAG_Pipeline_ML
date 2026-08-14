from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ...core.database import get_db
from ...services.vector_db_service import VectorDBService
from ...models.pydantic_models import VectorDBCreate, VectorDBUpdate, VectorDBResponse

router = APIRouter(prefix="/vector-dbs", tags=["Vector DBs"])
vector_db_service = VectorDBService()

@router.get("/", response_model=List[VectorDBResponse])
def get_vector_dbs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    dbs = vector_db_service.get_all(db, skip=skip, limit=limit)
    return dbs

@router.get("/{db_id}", response_model=VectorDBResponse)
def get_vector_db(db_id: int, db: Session = Depends(get_db)):
    db_obj = vector_db_service.get_by_id(db, db_id)
    if not db_obj:
        raise HTTPException(status_code=404, detail="Vector DB not found")
    return db_obj

@router.post("/", response_model=VectorDBResponse, status_code=status.HTTP_201_CREATED)
def create_vector_db(db_obj: VectorDBCreate, db: Session = Depends(get_db)):
    return vector_db_service.create(db, db_obj)

@router.put("/{db_id}", response_model=VectorDBResponse)
def update_vector_db(db_id: int, db_obj: VectorDBUpdate, db: Session = Depends(get_db)):
    updated_db = vector_db_service.update(db, db_id, db_obj)
    if not updated_db:
        raise HTTPException(status_code=404, detail="Vector DB not found")
    return updated_db

@router.delete("/{db_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_vector_db(db_id: int, db: Session = Depends(get_db)):
    if not vector_db_service.delete(db, db_id):
        raise HTTPException(status_code=404, detail="Vector DB not found")
    return None