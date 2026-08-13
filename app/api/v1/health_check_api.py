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


@router.get("/")
def read_root():
    return {"Hello": "World"}


@router.get("/items/{item_id}")
def read_item(item_id: int, q: str | None = None):
    return {"item_id": item_id, "q": q}

@router.post("/user", status_code=201)
async def create_user(user: User):
    # Data is auto-validated before entering the function
    return {"message": f"User {user.name} created!"}

@router.get("/test/{user}", status_code=200)
async def test_func(user: str):
    # Data is auto-validated before entering the function
    return {"message": f"User {user} Tested!"}

@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Simple health check endpoint to test API connectivity"""
    return {
        "status": "ok",
        "message": "FastAPI is working! ✅",
        "timestamp": datetime.now().isoformat()
    }



@router.get("/test")
async def test_endpoint():
    """Another simple test endpoint"""
    return {
        "success": True,
        "data": "Connection established successfully!",
        "version": "1.0.0"
    }


