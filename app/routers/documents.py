import sys
import os

import shutil

from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import JSONResponse

from collections import Counter
from pathlib import Path

from app.src.RAG_Pipeline.exception import CustomException
from app.src.RAG_Pipeline.logger import logging
# from src.RAG_Pipeline.utils import export_list_to_artifact
from app.src.RAG_Pipeline.components.data_ingestion import DataIngestion
from app.src.RAG_Pipeline.components.data_transformation import DataTransformation


router = APIRouter(prefix="/api/documents", tags=["Documents API"])


@router.post("/ingest")
async def ingest_document(
    file: UploadFile = File(..., description="PDF file to process"),
    project_name: str = Form(default="RAG_Pipeline_Project", description="Project name"),
    file_id: str = Form(default="Ingestion_IG0023", description="File identifier")
):
    """
    Ingest a document and process it through the RAG pipeline.
    
    Args:
        file: Uploaded PDF file
        project_name: Name of the project
        file_id: Unique identifier for the file
    
    Returns:
        Dictionary containing processing results and metadata
    """
    temp_file_path = None
    
    try:
        # Save uploaded file temporarily
        temp_dir = Path("./temp_uploads")
        temp_dir.mkdir(exist_ok=True)
        
        temp_file_path = temp_dir / file.filename
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        logging.info(f"Processing file: {file.filename}")
        
        # Initialize DataIngestion
        data_ingestion = DataIngestion()
        
        # Partition the document
        elements = data_ingestion.partition_document(str(temp_file_path))
        
        # Get element details (last 5 elements or all if less than 5)
        if len(elements) - 5 >= 0:
            element_details = data_ingestion.get_element_details(elements, len(elements) - 5)
        elif len(elements) >= 0:
            element_details = data_ingestion.get_element_details(elements, 0)
        else:
            element_details = []
        
        # Export to artifact
        # f_path = export_list_to_artifact(project_name, file_id, elements)
        
        # Get metadata
        uni_type, t_count = data_ingestion.get_elements_metadata(elements)

        # Convert Counter object to dictionary if Counter 
        if isinstance(t_count, Counter):
            t_count = dict(t_count)

        if isinstance(uni_type, set):
            uni_type = list(uni_type)
        
        # Gather media data
        images, table = data_ingestion.gather_media_data(elements)


        # Chunking Document

        data_transformer = DataTransformation()

        chunks = data_transformer.create_chunks_by_title(elements)
        processed_chunks = data_transformer.summarize_chunks(chunks)
        json_data = data_transformer.export_chunks_to_json(processed_chunks, file_name=f'{file_id}.json')

        vector_store = data_transformer.create_vector_store(processed_chunks, persist_directory=file_id)
        
        
        # Prepare response
        response_data = {
            "status": "success",
            "message": "Document processed successfully",
            "project_name": project_name,
            "file_id": file_id,
            "filename": file.filename,
            "atomic_elements": len(elements),
            "element_details": element_details,
            # "export_path": f_path,
            "unique_types": uni_type,
            "type_count": t_count,
            # "images_count": len(images) if images else 0,
            # "tables_count": len(table) if table else 0,
            "total_chunks": len(chunks),
            "media_summary": {
                "has_images": bool(images),
                "has_tables": bool(table)
            }
        }
        
        return JSONResponse(content=response_data, status_code=200)
        
    except Exception as e:
        logging.error(f"Error processing document: {str(e)}")
        # If you have CustomException defined, use it
        raise CustomException(e, sys)
        
        # Otherwise, raise HTTPException
        raise HTTPException(
            status_code=500,
            detail=f"Error processing document: {str(e)}"
        )
    
    finally:
        # Clean up temporary file
        if temp_file_path and temp_file_path.exists():
            try:
                os.remove(temp_file_path)
                logging.info(f"Removed temporary file: {temp_file_path}")
            except Exception as e:
                logging.warning(f"Could not remove temporary file: {e}")


