from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
from ..models.sql_models import Document
from ..models.pydantic_models import DocumentCreate, DocumentUpdate
from .base_service import BaseService

class DocumentService(BaseService[Document, DocumentCreate, DocumentUpdate]):
    def __init__(self):
        super().__init__(Document)
    
    def get_by_agent_id(self, db: Session, agent_id: int) -> List[Document]:
        return db.query(Document).filter(Document.agent_id == agent_id).all()
    
    def get_by_document_id(self, db: Session, document_id: UUID) -> Optional[Document]:
        return db.query(Document).filter(Document.document_id == document_id).first()
    
    def get_active_documents(self, db: Session) -> List[Document]:
        return db.query(Document).filter(Document.isActive == True).all()