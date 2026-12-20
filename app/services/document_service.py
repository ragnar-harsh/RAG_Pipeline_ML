from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
from ..models.sql_models import Document
from ..models.pydantic_models import DocumentCreate, DocumentUpdate
from .base_service import BaseService
from ..utils.validators import validate_agent_exists

class DocumentService(BaseService[Document, DocumentCreate, DocumentUpdate]):
    def __init__(self):
        super().__init__(Document)
    
    def get_by_agent_id(self, db: Session, agent_id: int) -> List[Document]:
        return db.query(Document).filter(Document.agent_id == agent_id, Document.isActive.is_(True)).all()
    
    def get_by_document_id(self, db: Session, document_id: UUID) -> Optional[Document]:
        return db.query(Document).filter(Document.document_id == document_id).first()
    
    def get_active_documents(self, db: Session) -> List[Document]:
        return db.query(Document).filter(Document.isActive == True).all()
    
    def create(self, db: Session, obj_in: DocumentCreate) -> Document:
        validate_agent_exists(db, obj_in.agent_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: DocumentUpdate) -> Optional[Document]:
        if hasattr(obj_in, 'agent_id') and obj_in.agent_id is not None:
            validate_agent_exists(db, obj_in.agent_id)
        return super().update(db, id, obj_in)