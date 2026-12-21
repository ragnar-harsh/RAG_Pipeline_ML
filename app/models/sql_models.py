from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float, ForeignKey, UUID
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base
import uuid

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True)
    name = Column(String)
    username = Column(String)
    # email = Column(String)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String)
    isSuperAdmin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    isActive = Column(Boolean, default=True)
    
    # Relationships
    projects = relationship("Project", back_populates="user")
    agents = relationship("Agent", back_populates="user")
    llm_models = relationship("LLMModel", back_populates="user")
    embedding_models = relationship("EmbeddingModel", back_populates="user")
    vector_dbs = relationship("VectorDB", back_populates="user")
    conversations = relationship("Conversation", back_populates="user")
    contributors = relationship("Contributor", back_populates="user")

# class User(Base):
#     __tablename__ = "users"
#     id = Column(Integer, primary_key=True, index=True)
#     email = Column(String, unique=True, index=True, nullable=False)
#     hashed_password = Column(String, nullable=False)
#     is_active = Column(Boolean, default=True)
#     created_at = Column(DateTime, default=datetime.utcnow)

class RefreshToken(Base):
    __tablename__ = "refresh_tokens"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    token_hash = Column(String, unique=True, index=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    revoked = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True)
    title = Column(String)
    description = Column(Text)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    isActive = Column(Boolean, default=True)
    
    # Relationships
    user = relationship("User", back_populates="projects")
    agents = relationship("Agent", back_populates="project")
    contributors = relationship("Contributor", back_populates="project")

class Agent(Base):
    __tablename__ = "agents"
    
    id = Column(Integer, primary_key=True)
    name = Column(String)
    description = Column(Text)
    instructions = Column(Text)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    isActive = Column(Boolean, default=True)
    collection_id = Column(String(36), unique=True, index=True, nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="agents")
    project = relationship("Project", back_populates="agents")
    documents = relationship("Document", back_populates="agent")
    configurations = relationship("AgentConfiguration", back_populates="agent")
    conversations = relationship("Conversation", back_populates="agent")

class LLMModel(Base):
    __tablename__ = "llm_models"
    
    id = Column(Integer, primary_key=True)
    model_name = Column(String)
    provider = Column(String)
    api_key = Column(String)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    isActive = Column(Boolean, default=True)
    
    # Relationships
    user = relationship("User", back_populates="llm_models")
    configurations = relationship("AgentConfiguration", back_populates="llm_model")

class EmbeddingModel(Base):
    __tablename__ = "embedding_models"
    
    id = Column(Integer, primary_key=True)
    name = Column(String)
    provider = Column(String)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    isActive = Column(Boolean, default=True)
    
    # Relationships
    user = relationship("User", back_populates="embedding_models")
    configurations = relationship("AgentConfiguration", back_populates="embedding_model")

class VectorDB(Base):
    __tablename__ = "vector_DBs"
    
    id = Column(Integer, primary_key=True)
    name = Column(String)
    description = Column(Text)
    endpoint = Column(String)
    api_key = Column(String, nullable=True)  # Add this column
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    isActive = Column(Boolean, default=True)
    
    # Relationships
    user = relationship("User", back_populates="vector_dbs")
    configurations = relationship("AgentConfiguration", back_populates="vector_db")

class AgentConfiguration(Base):
    __tablename__ = "agent_configurations"
    
    id = Column(Integer, primary_key=True)
    llm_model_id = Column(Integer, ForeignKey("llm_models.id"), nullable=False)
    embedding_model_id = Column(Integer, ForeignKey("embedding_models.id"), nullable=False)
    temperature = Column(Integer)
    top_p = Column(Integer)
    vector_db_id = Column(Integer, ForeignKey("vector_DBs.id"), nullable=False)
    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    llm_model = relationship("LLMModel", back_populates="configurations")
    embedding_model = relationship("EmbeddingModel", back_populates="configurations")
    vector_db = relationship("VectorDB", back_populates="configurations")
    agent = relationship("Agent", back_populates="configurations")

class Document(Base):
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True)
    document_id = Column(UUID, default=uuid.uuid4, unique=True)
    file_name = Column(String)
    file_path = Column(Text)
    file_type = Column(String)
    file_size_bytes = Column(Integer)
    title = Column(String)
    summary = Column(Text)
    checksum = Column(String)
    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    doc_id = Column(String, unique=True)
    isActive = Column(Boolean, default=True)
    
    # Relationships
    agent = relationship("Agent", back_populates="documents")

class Conversation(Base):
    __tablename__ = "conversations"
    
    id = Column(Integer, primary_key=True)
    conversation_id = Column(String)
    title = Column(String)
    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    is_group_chat = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    isActive = Column(Boolean, default=True)
    
    # Relationships
    agent = relationship("Agent", back_populates="conversations")
    user = relationship("User", back_populates="conversations")
    messages = relationship("Message", back_populates="conversation")

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True)
    message_text = Column(String)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False)
    sender_id = Column(Integer)
    is_agent_message = Column(Boolean, default=False)
    is_human_message = Column(Boolean, default=False)
    sent_at = Column(DateTime, default=datetime.utcnow)
    is_Read = Column(Boolean, default=False)
    
    # Relationships
    conversation = relationship("Conversation", back_populates="messages")

class Contributor(Base):
    __tablename__ = "contributors"
    
    contributor_user_id = Column(Integer, ForeignKey("users.id"), nullable=False, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, primary_key=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    isActive = Column(Boolean, default=True)
    
    # Relationships
    user = relationship("User", back_populates="contributors")
    project = relationship("Project", back_populates="contributors")