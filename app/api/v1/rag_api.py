from fastapi import APIRouter, File, Form, UploadFile, HTTPException

from app.models.pydantic_models import IngestResponse, QueryRequest, QueryResponse
from app.services.ingestion_service import DocumentService
from app.src.RAG_Pipeline.exception import CustomException
from app.src.RAG_Pipeline.logger import logging


router = APIRouter(prefix="/RAG", tags=["RAG Pipeline API"])
service = DocumentService()


@router.post("/ingest", response_model=IngestResponse, status_code=200)
async def ingest_document(
    file: UploadFile = File(..., description="PDF file to process"),
    project_name: str = Form(
        default="RAG_Pipeline_Project",
        description="Project name",
    ),
):
    """
    Ingest a PDF through the RAG pipeline.

    A unique ``file_id`` is generated server-side and returned in the
    response. The client does **not** supply it.
    """
    if file.content_type not in {"application/pdf", "application/octet-stream"}:
        raise CustomException(
            ValueError(f"Unsupported content type: {file.content_type}")
        )

    try:
        # Return the dict directly — FastAPI serialises via IngestResponse.
        return await service.ingest(file=file, project_name=project_name)
    except CustomException:
        logging.exception("Ingestion failed")
        raise
    finally:
        await file.close()




@router.post("/retrieve", response_model=QueryResponse, status_code=200)
async def retrieve_chunks(payload: QueryRequest):
    """Return the top-k chunks (no LLM generation)."""
    try:
        docs = service.retrieve(
            file_id=payload.file_id, query=payload.query, k=payload.k
        )
    except CustomException as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    return QueryResponse(
        file_id=payload.file_id,
        query=payload.query,
        answer=None,
        sources=[service._doc_to_summary(d) for d in docs],
    )


@router.post("/query", response_model=QueryResponse, status_code=200)
async def query_document(payload: QueryRequest):
    """Full RAG: retrieve + generate a multimodal answer."""
    try:
        result = service.answer(
            file_id=payload.file_id, query=payload.query, k=payload.k
        )
    except CustomException as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    return QueryResponse(**result)