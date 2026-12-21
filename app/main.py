import os 

from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError
from app.src.logger import logging
# from app.routers import documents

from app.api.v1 import (
    auth_api, health_check_api, rag_api, users_api, projects_api, llm_models_api, agents_api,
    agent_configurations_api, contributors_api, conversations_api, documents_api,
    embedding_models_api, messages_api, vector_dbs_api
)

from .core.database import Base, engine


# Ensure SECRET_KEY is set
if "SECRET_KEY" not in os.environ:
    raise RuntimeError("SECRET_KEY environment variable is required")


# Create Tables
Base.metadata.create_all(bind = engine)

app = FastAPI(title="Neon·AI API", description="FastAPI project with SQLite database", version="1.0.0")
# app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(health_check_api.router, prefix="/api/v1")
app.include_router(rag_api.router, prefix="/api/v1")
app.include_router(users_api.router, prefix="/api/v1")
app.include_router(llm_models_api.router, prefix="/api/v1")
app.include_router(embedding_models_api.router, prefix="/api/v1")
app.include_router(vector_dbs_api.router, prefix="/api/v1")
app.include_router(projects_api.router, prefix="/api/v1")
app.include_router(agents_api.router, prefix="/api/v1")
app.include_router(agent_configurations_api.router, prefix="/api/v1")
app.include_router(contributors_api.router, prefix="/api/v1")
app.include_router(documents_api.router, prefix="/api/v1")
app.include_router(conversations_api.router, prefix="/api/v1")
app.include_router(messages_api.router, prefix="/api/v1")
app.include_router(auth_api.router, prefix="/api/v1")
# app.include_router(documents.router)




# Global exception handler for integrity errors
@app.exception_handler(IntegrityError)
async def integrity_error_handler(request: Request, exc: IntegrityError):
    error_msg = str(exc.orig) if hasattr(exc, 'orig') else str(exc)
    return JSONResponse(
        status_code=400,
        content={"detail": f"Database integrity error: {error_msg}"}
    )



@app.on_event("startup")
async def startup_event():
    """Log application startup"""
    logging.info("---------------- Application Started -------------------")


@app.on_event("shutdown")
async def shutdown_event():
    """Log application shutdown"""
    logging.info("---------------- Application Ended -------------------")









@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "name": "Welcome Neon·AI API",
        "version": "1.0.0",
        "endpoints": {
            "/ingest/document": "POST - Upload and process a document",
            "/health": "GET - Health check"
        }
    }
