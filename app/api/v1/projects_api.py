from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ...core.database import get_db
from ...services.project_service import ProjectService
from ...models.pydantic_models import ProjectCreate, ProjectUpdate, ProjectResponse

router = APIRouter(prefix="/projects", tags=["Projects"])
project_service = ProjectService()

@router.get("/", response_model=List[ProjectResponse])
def get_projects(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all projects"""
    projects = project_service.get_all(db, skip=skip, limit=limit)
    return projects

@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(project_id: int, db: Session = Depends(get_db)):
    """Get project by ID"""
    project = project_service.get_by_id(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(project: ProjectCreate, db: Session = Depends(get_db)):
    """Create a new project"""
    return project_service.create(db, project)

@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(project_id: int, project: ProjectUpdate, db: Session = Depends(get_db)):
    """Update project"""
    updated_project = project_service.update(db, project_id, project)
    if not updated_project:
        raise HTTPException(status_code=404, detail="Project not found")
    return updated_project

@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, db: Session = Depends(get_db)):
    """Delete project"""
    if not project_service.delete(db, project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    return None

@router.get("/user/{user_id}", response_model=List[ProjectResponse])
def get_projects_by_user(user_id: int, db: Session = Depends(get_db)):
    """Get projects by user ID"""
    projects = project_service.get_by_user_id(db, user_id)
    return projects

@router.get("/status/{status}", response_model=List[ProjectResponse])
def get_projects_by_status(status: str, db: Session = Depends(get_db)):
    """Get projects by status"""
    projects = project_service.get_by_status(db, status)
    return projects