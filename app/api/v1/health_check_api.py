from fastapi import APIRouter
from datetime import datetime
from pydantic import BaseModel



router = APIRouter(prefix='/health', tags=['Health Check'])



# Response model
class HealthResponse(BaseModel):
    status: str
    message: str
    timestamp: str


class User(BaseModel):
    name: str
    age: int


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Simple health check endpoint to test API connectivity"""
    return {
        "status": "ok",
        "message": "FastAPI is working! ✅",
        "timestamp": datetime.now().isoformat()
    }
