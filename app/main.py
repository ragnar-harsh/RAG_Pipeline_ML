from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from src.RAG_Pipeline.logger import logging
from app.routers import documents
from app.api.v1 import health_check_api



app = FastAPI(title="Neon·AI API", version="1.0.0")
# app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(health_check_api.router, prefix="/api/v1")
app.include_router(documents.router)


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
