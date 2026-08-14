from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ...core.database import get_db
from ...services.agent_service import AgentService
from ...models.pydantic_models import AgentCreate, AgentUpdate, AgentResponse

router = APIRouter(prefix="/agents", tags=["Agents"])
agent_service = AgentService()

@router.get("/", response_model=List[AgentResponse])
def get_agents(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all agents"""
    agents = agent_service.get_all(db, skip=skip, limit=limit)
    return agents

@router.get("/{agent_id}", response_model=AgentResponse)
def get_agent(agent_id: int, db: Session = Depends(get_db)):
    """Get agent by ID"""
    agent = agent_service.get_by_id(db, agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@router.post("/", response_model=AgentResponse, status_code=status.HTTP_201_CREATED)
def create_agent(agent: AgentCreate, db: Session = Depends(get_db)):
    """Create a new agent"""
    return agent_service.create(db, agent)

@router.put("/{agent_id}", response_model=AgentResponse)
def update_agent(agent_id: int, agent: AgentUpdate, db: Session = Depends(get_db)):
    """Update agent"""
    updated_agent = agent_service.update(db, agent_id, agent)
    if not updated_agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return updated_agent

@router.delete("/{agent_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_agent(agent_id: int, db: Session = Depends(get_db)):
    """Delete agent"""
    if not agent_service.delete(db, agent_id):
        raise HTTPException(status_code=404, detail="Agent not found")
    return None

@router.get("/user/{user_id}", response_model=List[AgentResponse])
def get_agents_by_user(user_id: int, db: Session = Depends(get_db)):
    """Get agents by user ID"""
    agents = agent_service.get_by_user_id(db, user_id)
    return agents

@router.get("/project/{project_id}", response_model=List[AgentResponse])
def get_agents_by_project(project_id: int, db: Session = Depends(get_db)):
    """Get agents by project ID"""
    agents = agent_service.get_by_project_id(db, project_id)
    return agents