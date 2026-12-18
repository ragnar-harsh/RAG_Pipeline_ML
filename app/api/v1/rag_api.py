import hashlib
from pathlib import Path

from fastapi import APIRouter, File, Form, UploadFile, HTTPException, Depends, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.models.pydantic_models import IngestResponse, QueryRequest, QueryResponse, DocumentCreate, QueryRequestHybrid
from app.services.rag_service import RAGService
from app.services.document_service import DocumentService
from app.services.agent_service import AgentService
from app.src.RAG_Pipelines.data_retrieval import DataRetrieval

from app.core.database import get_db

from app.src.exception import CustomException
from app.src.logger import logging


router = APIRouter(prefix="/RAG", tags=["RAG Pipeline API"])
service = RAGService()
agent_service = AgentService()
document_service = DocumentService()
retrieval_service = DataRetrieval()


@router.post("/ingest", response_model=IngestResponse, status_code=200)
async def ingest_document(
    agent_id: int,
    file: UploadFile = File(..., description="PDF file to process"),
    project_name: str = Form(
        default="RAG_Pipeline_Project",
        description="Project name",
    ),
    db: Session = Depends(get_db)
    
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
        result = await service.ingest(db, agent_id, file=file, project_name=project_name)

        # 2. Persist a document record using the ingestion result
        try:
            document_payload = DocumentCreate(
                file_name=result["filename"],
                file_path=result["artifacts"]["vector_store"],   # where the DB lives
                file_type="application/pdf",
                file_size_bytes=_file_size_bytes(file),
                title=Path(result["filename"]).stem,
                summary=result.get("summary") or "",
                checksum=result.get("checksum") or _checksum_from_file_id(result["collection_id"]),
                doc_id=result.get("doc_id"),
                agent_id=agent_id,
            )
            document_service.create(db, document_payload)

        except Exception as db_exc:
            # Pipeline succeeded — don't fail the request over a DB write.
            # Log and surface via result so callers know.
            logging.exception("Failed to persist document record for %s", result.get("collection_id"))
            result["document_record_created"] = False
            result["document_record_error"] = str(db_exc)
            return result

        result["document_record_created"] = True
        return result

    
    except CustomException:
        logging.exception("Ingestion failed")
        raise
    finally:
        await file.close()




@router.post("/retrieve", response_model=QueryResponse, status_code=200)
async def retrieve_chunks(payload: QueryRequest, db: Session = Depends(get_db)):
    """Return the top-k chunks (no LLM generation)."""
    try:
        collection_id = agent_service.get_collection_id(db, payload.agent_id)
        docs = retrieval_service.retrieve(
            file_id=collection_id, query=payload.query, k=payload.k
        )
    except CustomException as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    return QueryResponse(
        file_id=collection_id,
        query=payload.query,
        answer=None,
        sources=[service._doc_to_summary(d) for d in docs],
        # raw_retrieval=docs
    )


@router.post("/retrieve-hybrid", response_model=QueryResponse, status_code=200)
async def retrieve_chunks(payload: QueryRequestHybrid, db: Session = Depends(get_db)):
    """Return the top-k chunks (no LLM generation)."""
    try:
        collection_id = agent_service.get_collection_id(db, payload.agent_id)
        docs = retrieval_service.retrieve_hybrid(
            file_id=collection_id, query=payload.query, k=payload.k,
            keyword_filters=payload.keyword_filter, candidate_k=payload.candidate_k
        )
    except CustomException as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    return QueryResponse(
        file_id=collection_id,
        query=payload.query,
        answer=None,
        sources=[service._doc_to_summary(d) for d in docs],
    )


@router.post("/query", response_model=QueryResponse, status_code=200)
async def query_document(payload: QueryRequest, db: Session = Depends(get_db)):
    """Full RAG: retrieve + generate a multimodal answer."""
    try:
        if payload.advanced_retrieval:
            result = service.answer_hybrid_search(
                db,
                agent_id=payload.agent_id,
                query=payload.query, 
                k=payload.k
            )
        else:
            result = service.answer(
                db,
                agent_id=payload.agent_id,
                query=payload.query, 
                k=payload.k
            )
    except CustomException as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    return QueryResponse(**result)







# ---- NEW streaming version ----
@router.post("/query/stream", status_code=200)
async def query_document_stream(
    payload: QueryRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Same as ``/query`` but streams the answer via Server-Sent Events (SSE).

    Event protocol:
    - ``event: sources``  → JSON array of retrieved chunk summaries
    - ``event: token``    → a text delta (JSON-escaped)
    - ``event: error``    → JSON ``{"error": "..."}``
    - ``event: done``     → terminal marker
    """
    stream = (
        service.answer_stream_hybrid_search(
            db, agent_id=payload.agent_id, query=payload.query, k=payload.k
        )
        if payload.advanced_retrieval
        else service.answer_stream(
            db, agent_id=payload.agent_id, query=payload.query, k=payload.k
        )
    )

    async def event_generator():
        async for frame in stream:
            if await request.is_disconnected():
                logging.info("Client disconnected from /query/stream")
                return
            yield frame

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",  # required behind nginx
            "Connection": "keep-alive",
        },
    )














#################################################
# Helper Functions
##################################################

def _file_size_bytes(upload: UploadFile) -> int:
    """Return file size without consuming the stream."""
    try:
        # Already fully read into temp file by the service, so .file.seek works
        current = upload.file.tell()
        upload.file.seek(0, 2)
        size = upload.file.tell()
        upload.file.seek(current)
        return size
    except Exception:
        return 0


def _checksum_from_file_id(file_id: str) -> str:
    """Deterministic checksum derived from file_id when no raw bytes are handy."""
    return hashlib.sha256(file_id.encode()).hexdigest()