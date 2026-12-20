from pydantic import BaseModel, Field, UUID4
from datetime import datetime
from typing import Optional, List, Dict, Any
from uuid import UUID

# Base models for common fields
class BaseModelFields(BaseModel):
    created_at: Optional[datetime] = None
    isActive: bool = True

class BaseModelCreate(BaseModelFields):
    pass

class BaseModelUpdate(BaseModel):
    pass

# User Models
class UserBase(BaseModel):
    name: str
    username: str
    email: str
    role: Optional[str] = None
    isSuperAdmin: bool = False

class UserCreate(UserBase):
    pass

class UserUpdate(BaseModel):
    name: Optional[str] = None
    username: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    isSuperAdmin: Optional[bool] = None
    isActive: Optional[bool] = None

class UserResponse(UserBase, BaseModelFields):
    id: int
    
    class Config:
        from_attributes = True

# Project Models
class ProjectBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: Optional[str] = None
    user_id: int

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    isActive: Optional[bool] = None

class ProjectResponse(ProjectBase, BaseModelFields):
    id: int
    
    class Config:
        from_attributes = True

# Agent Models
class AgentBase(BaseModel):
    name: str
    description: Optional[str] = None
    instructions: Optional[str] = None
    user_id: int
    project_id: int
    collection_id: Optional[str] = None

class AgentCreate(AgentBase):
    pass

class AgentUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    instructions: Optional[str] = None
    isActive: Optional[bool] = None

class AgentResponse(AgentBase, BaseModelFields):
    id: int
    
    class Config:
        from_attributes = True

# LLM Model Models
class LLMModelBase(BaseModel):
    model_name: str
    provider: str
    api_key: str
    user_id: int

class LLMModelCreate(LLMModelBase):
    pass

class LLMModelUpdate(BaseModel):
    model_name: Optional[str] = None
    provider: Optional[str] = None
    api_key: Optional[str] = None
    isActive: Optional[bool] = None

class LLMModelResponse(LLMModelBase, BaseModelFields):
    id: int
    
    class Config:
        from_attributes = True

# Embedding Model Models
class EmbeddingModelBase(BaseModel):
    name: str
    provider: str
    user_id: int

class EmbeddingModelCreate(EmbeddingModelBase):
    pass

class EmbeddingModelUpdate(BaseModel):
    name: Optional[str] = None
    provider: Optional[str] = None
    isActive: Optional[bool] = None

class EmbeddingModelResponse(EmbeddingModelBase, BaseModelFields):
    id: int
    
    class Config:
        from_attributes = True



# Vector DB Models
class VectorDBBase(BaseModel):
    name: str
    description: Optional[str] = None
    endpoint: str
    api_key: str
    user_id: int

class VectorDBCreate(VectorDBBase):
    pass

class VectorDBUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    endpoint: Optional[str] = None
    api_key: Optional[str] = None
    isActive: Optional[bool] = None

class VectorDBResponse(VectorDBBase, BaseModelFields):
    id: int
    
    class Config:
        from_attributes = True

# Agent Configuration Models
class AgentConfigurationBase(BaseModel):
    llm_model_id: int
    embedding_model_id: int
    temperature: Optional[int] = None
    top_p: Optional[int] = None
    vector_db_id: int
    agent_id: int

class AgentConfigurationCreate(AgentConfigurationBase):
    pass

class AgentConfigurationUpdate(BaseModel):
    llm_model_id: Optional[int] = None
    embedding_model_id: Optional[int] = None
    temperature: Optional[int] = None
    top_p: Optional[int] = None
    vector_db_id: Optional[int] = None

class AgentConfigurationResponse(AgentConfigurationBase, BaseModelFields):
    id: int
    
    class Config:
        from_attributes = True

# Document Models
class DocumentBase(BaseModel):
    file_name: str
    file_path: str
    file_type: str
    file_size_bytes: int
    title: Optional[str] = None
    summary: Optional[str] = None
    checksum: Optional[str] = None
    doc_id: str
    agent_id: int

class DocumentCreate(DocumentBase):
    pass

class DocumentUpdate(BaseModel):
    file_name: Optional[str] = None
    file_path: Optional[str] = None
    file_type: Optional[str] = None
    file_size_bytes: Optional[int] = None
    title: Optional[str] = None
    summary: Optional[str] = None
    checksum: Optional[str] = None
    isActive: Optional[bool] = None

class DocumentResponse(BaseModel):
    id: int
    document_id: UUID
    file_name: str
    file_path: str
    file_type: str
    file_size_bytes: int
    title: Optional[str] = None
    summary: Optional[str] = None
    checksum: Optional[str] = None
    agent_id: int
    created_at: datetime
    isActive: bool
    
    class Config:
        from_attributes = True

# Conversation Models
class ConversationBase(BaseModel):
    conversation_id: str
    title: Optional[str] = None
    agent_id: int
    user_id: int
    is_group_chat: bool = False

class ConversationCreate(ConversationBase):
    pass

class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    is_group_chat: Optional[bool] = None
    isActive: Optional[bool] = None

class ConversationResponse(ConversationBase, BaseModelFields):
    id: int
    
    class Config:
        from_attributes = True

# Message Models
class MessageBase(BaseModel):
    message_text: str
    conversation_id: int
    sender_id: Optional[int] = None
    is_agent_message: bool = False
    is_human_message: bool = False
    is_Read: bool = False

class MessageCreate(MessageBase):
    pass

class MessageUpdate(BaseModel):
    message_text: Optional[str] = None
    is_Read: Optional[bool] = None

class MessageResponse(MessageBase):
    id: int
    sent_at: datetime
    
    class Config:
        from_attributes = True

# Contributor Models
class ContributorBase(BaseModel):
    contributor_user_id: int
    project_id: int

class ContributorCreate(ContributorBase):
    pass

class ContributorUpdate(BaseModel):
    isActive: Optional[bool] = None

class ContributorResponse(ContributorBase, BaseModelFields):
    pass
    
    class Config:
        from_attributes = True





class ElementDetail(BaseModel):
    element_id: Optional[str] = None
    type: Optional[str] = None
    text: Optional[str] = None
    metadata: Dict[str, Any] = {}


class MediaSummary(BaseModel):
    has_images: bool
    has_tables: bool


class Artifacts(BaseModel):
    chunks_json: Optional[str] = None
    vector_store: Optional[str] = None


class IngestResponse(BaseModel):
    status: str
    message: str
    # file_id: str
    doc_id: str
    collection_id: str
    project_name: str
    filename: str
    atomic_elements: int
    element_details: List[ElementDetail]
    unique_types: List[str]
    type_count: Dict[str, int]
    total_chunks: int
    media_summary: MediaSummary
    artifacts: Artifacts



class QueryRequest(BaseModel):
    agent_id: int
    query: str
    k: int = 3,
    advanced_retrieval: bool = False,



class QueryRequestHybrid(BaseModel):
    agent_id: int
    query: str
    k: int = 3
    keyword_filter: List[str] | None = None,
    candidate_k: int = 10


class RetrievedChunk(BaseModel):
    content: str
    metadata: Dict[str, Any] = {}


class QueryResponse(BaseModel):
    file_id: str
    query: str
    answer: Optional[str] = None
    sources: List[RetrievedChunk]
    # raw_retrieval: Any = None






class APIResponseDto(BaseModel):
    success: bool
    message: Optional[str] = None
    detail: Optional[str] = None

