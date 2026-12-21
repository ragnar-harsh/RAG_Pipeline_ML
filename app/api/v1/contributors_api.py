from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ...core.database import get_db
from ...services.contributors_service import ContributorsService
from ...models.pydantic_models import ContributorCreate, ContributorUpdate, ContributorResponse

router = APIRouter(prefix="/contributors", tags=["Contributors"])
contributor_service = ContributorsService()

@router.get("/", response_model=List[ContributorResponse])
def get_contributors(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    contributors = contributor_service.get_all(db, skip=skip, limit=limit)
    return contributors

@router.get("/project/{project_id}", response_model=List[ContributorResponse])
def get_contributors_by_project(project_id: int, db: Session = Depends(get_db)):
    contributors = contributor_service.get_by_project_id(db, project_id)
    return contributors

@router.get("/user/{user_id}", response_model=List[ContributorResponse])
def get_contributors_by_user(user_id: int, db: Session = Depends(get_db)):
    contributors = contributor_service.get_by_user_id(db, user_id)
    return contributors

@router.post("/", response_model=ContributorResponse, status_code=status.HTTP_201_CREATED)
def create_contributor(contributor: ContributorCreate, db: Session = Depends(get_db)):
    # Check if contributor already exists
    existing = db.query(ContributorsService.model).filter(
        ContributorsService.model.contributor_user_id == contributor.contributor_user_id,
        ContributorsService.model.project_id == contributor.project_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Contributor already exists")
    return contributor_service.create(db, contributor)

@router.put("/{user_id}/{project_id}", response_model=ContributorResponse)
def update_contributor(user_id: int, project_id: int, contributor: ContributorUpdate, db: Session = Depends(get_db)):
    # Get contributor by composite key
    db_contributor = db.query(ContributorsService.model).filter(
        ContributorsService.model.contributor_user_id == user_id,
        ContributorsService.model.project_id == project_id
    ).first()
    if not db_contributor:
        raise HTTPException(status_code=404, detail="Contributor not found")
    updated_contributor = contributor_service.update(db, db_contributor.id, contributor)
    return updated_contributor

@router.delete("/{user_id}/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_contributor(user_id: int, project_id: int, db: Session = Depends(get_db)):
    # Get contributor by composite key
    db_contributor = db.query(ContributorsService.model).filter(
        ContributorsService.model.contributor_user_id == user_id,
        ContributorsService.model.project_id == project_id
    ).first()
    if not db_contributor:
        raise HTTPException(status_code=404, detail="Contributor not found")
    contributor_service.delete(db, db_contributor.id)
    return None