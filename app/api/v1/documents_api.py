from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

from ...core.database import get_db
from ...services.document_service import DocumentService
from ...services.rag_service import RAGService
from ...models.pydantic_models import DocumentCreate, DocumentUpdate, DocumentResponse, APIResponseDto

router = APIRouter(prefix="/documents", tags=["Documents"])
document_service = DocumentService()
rag_service = RAGService()

@router.get("/", response_model=List[DocumentResponse])
def get_documents(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    documents = document_service.get_all(db, skip=skip, limit=limit)
    return documents

@router.get("/{document_id}", response_model=DocumentResponse)
def get_document(document_id: int, db: Session = Depends(get_db)):
    document = document_service.get_by_id(db, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    return document

@router.get("/uuid/{doc_uuid}", response_model=DocumentResponse)
def get_document_by_uuid(doc_uuid: UUID, db: Session = Depends(get_db)):
    document = document_service.get_by_document_id(db, doc_uuid)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    return document

@router.post("/", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
def create_document(document: DocumentCreate, db: Session = Depends(get_db)):
    return document_service.create(db, document)

@router.put("/{document_id}", response_model=DocumentResponse)
def update_document(document_id: int, document: DocumentUpdate, db: Session = Depends(get_db)):
    updated_document = document_service.update(db, document_id, document)
    if not updated_document:
        raise HTTPException(status_code=404, detail="Document not found")
    return updated_document

@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(document_id: int, db: Session = Depends(get_db)):

    document = document_service.get_by_id(db, document_id)
    if not rag_service.remove_doc(db, document.agent_id, document.doc_id):
        raise HTTPException(status_code=404, detail="Document not found")

    if not document_service.delete(db, document_id):
        raise HTTPException(status_code=404, detail="Document not found")
    
    return APIResponseDto(success=True, message="Document removed Successfully")

@router.get("/agent/{agent_id}", response_model=List[DocumentResponse])
def get_documents_by_agent(agent_id: int, db: Session = Depends(get_db)):
    documents = document_service.get_by_agent_id(db, agent_id)
    return documents