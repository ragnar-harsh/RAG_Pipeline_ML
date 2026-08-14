from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ...core.database import get_db
from ...services.agent_config_service import AgentConfigurationService
from ...models.pydantic_models import AgentConfigurationCreate, AgentConfigurationUpdate, AgentConfigurationResponse

router = APIRouter(prefix="/agent-configurations", tags=["Agent Configurations"])
agent_config_service = AgentConfigurationService()

@router.get("/", response_model=List[AgentConfigurationResponse])
def get_agent_configurations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    configs = agent_config_service.get_all(db, skip=skip, limit=limit)
    return configs

@router.get("/{config_id}", response_model=AgentConfigurationResponse)
def get_agent_configuration(config_id: int, db: Session = Depends(get_db)):
    config = agent_config_service.get_by_id(db, config_id)
    if not config:
        raise HTTPException(status_code=404, detail="Agent configuration not found")
    return config

@router.post("/", response_model=AgentConfigurationResponse, status_code=status.HTTP_201_CREATED)
def create_agent_configuration(config: AgentConfigurationCreate, db: Session = Depends(get_db)):
    return agent_config_service.create(db, config)

@router.put("/{config_id}", response_model=AgentConfigurationResponse)
def update_agent_configuration(config_id: int, config: AgentConfigurationUpdate, db: Session = Depends(get_db)):
    updated_config = agent_config_service.update(db, config_id, config)
    if not updated_config:
        raise HTTPException(status_code=404, detail="Agent configuration not found")
    return updated_config

@router.delete("/{config_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_agent_configuration(config_id: int, db: Session = Depends(get_db)):
    if not agent_config_service.delete(db, config_id):
        raise HTTPException(status_code=404, detail="Agent configuration not found")
    return None

@router.get("/agent/{agent_id}", response_model=List[AgentConfigurationResponse])
def get_configs_by_agent(agent_id: int, db: Session = Depends(get_db)):
    configs = agent_config_service.get_by_agent_id(db, agent_id)
    return configs