import sys
import os

import shutil

from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.responses import JSONResponse

# import logging
from typing import Optional
from collections import Counter
from pathlib import Path
from datetime import datetime

from src.RAG_Pipeline.exception import CustomException
from src.RAG_Pipeline.logger import logging
# from src.RAG_Pipeline.utils import export_list_to_artifact
from src.RAG_Pipeline.components.data_ingestion import DataIngestion
from src.RAG_Pipeline.components.data_transformation import DataTransformation

# from fastapi import FastAPI
from pydantic import BaseModel

from app.routers import test

app = FastAPI(title="RAG Pipeline API", version="1.0.0")
# app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(test.router)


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
        "name": "RAG Pipeline API",
        "version": "1.0.0",
        "endpoints": {
            "/ingest/document": "POST - Upload and process a document",
            "/health": "GET - Health check"
        }
    }
