# FastAPI Project with SQLite Database

I'll help you build a complete FastAPI project with proper architecture following your database schema. Let's create a clean, well-structured project.

## Project Structure

```
fastapi_project/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── database.py
│   │   └── dependencies.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── sql_models.py
│   │   └── pydantic_models.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── user_service.py
│   │   ├── project_service.py
│   │   ├── agent_service.py
│   │   ├── llm_model_service.py
│   │   ├── embedding_model_service.py
│   │   ├── vector_db_service.py
│   │   ├── document_service.py
│   │   ├── agent_config_service.py
│   │   ├── conversation_service.py
│   │   ├── message_service.py
│   │   └── contributor_service.py
│   ├── api/
│   │   ├── __init__.py
│   │   ├── v1/
│   │   │   ├── __init__.py
│   │   │   ├── routes/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── users.py
│   │   │   │   ├── projects.py
│   │   │   │   ├── agents.py
│   │   │   │   ├── llm_models.py
│   │   │   │   ├── embedding_models.py
│   │   │   │   ├── vector_dbs.py
│   │   │   │   ├── documents.py
│   │   │   │   ├── agent_configurations.py
│   │   │   │   ├── conversations.py
│   │   │   │   ├── messages.py
│   │   │   │   └── contributors.py
│   │   │   └── __init__.py
│   └── utils/
│       ├── __init__.py
│       └── validators.py
├── alembic/
├── .env
├── requirements.txt
└── README.md
```

## Step-by-Step Implementation

### Step 1: Install Dependencies

Create `requirements.txt`:

```txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
sqlalchemy==2.0.23
pydantic==2.5.0
python-dotenv==1.0.0
alembic==1.12.1
python-multipart==0.0.6
pydantic-settings==2.1.0
```

Install dependencies:
```bash
pip install -r requirements.txt
```

### Step 2: Core Configuration Files

**app/core/config.py**
```python
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./app.db"
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    class Config:
        env_file = ".env"

settings = Settings()
```

**app/core/database.py**
```python
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .config import settings

SQLALCHEMY_DATABASE_URL = settings.DATABASE_URL

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args={"check_same_thread": False}  # Needed for SQLite
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

### Step 3: SQLAlchemy Models

**app/models/sql_models.py**
```python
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
    email = Column(String)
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
```

### Step 4: Pydantic Models (DTOs)

**app/models/pydantic_models.py**
```python
from pydantic import BaseModel, Field, UUID4
from datetime import datetime
from typing import Optional, List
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
    user_id: int

class VectorDBCreate(VectorDBBase):
    pass

class VectorDBUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    endpoint: Optional[str] = None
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
```

### Step 5: Service Layer

**app/services/base_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional, Type, Generic, TypeVar
from ..core.database import Base

ModelType = TypeVar("ModelType", bound=Base)
CreateSchemaType = TypeVar("CreateSchemaType")
UpdateSchemaType = TypeVar("UpdateSchemaType")

class BaseService(Generic[ModelType, CreateSchemaType, UpdateSchemaType]):
    def __init__(self, model: Type[ModelType]):
        self.model = model
    
    def get_all(self, db: Session, skip: int = 0, limit: int = 100) -> List[ModelType]:
        return db.query(self.model).offset(skip).limit(limit).all()
    
    def get_by_id(self, db: Session, id: int) -> Optional[ModelType]:
        return db.query(self.model).filter(self.model.id == id).first()
    
    def create(self, db: Session, obj_in: CreateSchemaType) -> ModelType:
        obj_data = obj_in.model_dump()
        db_obj = self.model(**obj_data)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
    
    def update(self, db: Session, id: int, obj_in: UpdateSchemaType) -> Optional[ModelType]:
        db_obj = self.get_by_id(db, id)
        if not db_obj:
            return None
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        db.commit()
        db.refresh(db_obj)
        return db_obj
    
    def delete(self, db: Session, id: int) -> bool:
        db_obj = self.get_by_id(db, id)
        if not db_obj:
            return False
        db.delete(db_obj)
        db.commit()
        return True
```

**app/services/user_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import User
from ..models.pydantic_models import UserCreate, UserUpdate
from .base_service import BaseService

class UserService(BaseService[User, UserCreate, UserUpdate]):
    def __init__(self):
        super().__init__(User)
    
    def get_by_username(self, db: Session, username: str) -> Optional[User]:
        return db.query(User).filter(User.username == username).first()
    
    def get_by_email(self, db: Session, email: str) -> Optional[User]:
        return db.query(User).filter(User.email == email).first()
    
    def get_active_users(self, db: Session) -> List[User]:
        return db.query(User).filter(User.isActive == True).all()
```

**app/services/project_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Project
from ..models.pydantic_models import ProjectCreate, ProjectUpdate
from .base_service import BaseService

class ProjectService(BaseService[Project, ProjectCreate, ProjectUpdate]):
    def __init__(self):
        super().__init__(Project)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Project]:
        return db.query(Project).filter(Project.user_id == user_id).all()
    
    def get_active_projects(self, db: Session) -> List[Project]:
        return db.query(Project).filter(Project.isActive == True).all()
    
    def get_by_status(self, db: Session, status: str) -> List[Project]:
        return db.query(Project).filter(Project.status == status).all()
```

**app/services/agent_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Agent
from ..models.pydantic_models import AgentCreate, AgentUpdate
from .base_service import BaseService

class AgentService(BaseService[Agent, AgentCreate, AgentUpdate]):
    def __init__(self):
        super().__init__(Agent)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Agent]:
        return db.query(Agent).filter(Agent.user_id == user_id).all()
    
    def get_by_project_id(self, db: Session, project_id: int) -> List[Agent]:
        return db.query(Agent).filter(Agent.project_id == project_id).all()
    
    def get_active_agents(self, db: Session) -> List[Agent]:
        return db.query(Agent).filter(Agent.isActive == True).all()
```

**app/services/llm_model_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import LLMModel
from ..models.pydantic_models import LLMModelCreate, LLMModelUpdate
from .base_service import BaseService

class LLMModelService(BaseService[LLMModel, LLMModelCreate, LLMModelUpdate]):
    def __init__(self):
        super().__init__(LLMModel)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.user_id == user_id).all()
    
    def get_by_provider(self, db: Session, provider: str) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.provider == provider).all()
    
    def get_active_models(self, db: Session) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.isActive == True).all()
```

**app/services/embedding_model_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import EmbeddingModel
from ..models.pydantic_models import EmbeddingModelCreate, EmbeddingModelUpdate
from .base_service import BaseService

class EmbeddingModelService(BaseService[EmbeddingModel, EmbeddingModelCreate, EmbeddingModelUpdate]):
    def __init__(self):
        super().__init__(EmbeddingModel)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[EmbeddingModel]:
        return db.query(EmbeddingModel).filter(EmbeddingModel.user_id == user_id).all()
    
    def get_by_provider(self, db: Session, provider: str) -> List[EmbeddingModel]:
        return db.query(EmbeddingModel).filter(EmbeddingModel.provider == provider).all()
    
    def get_active_models(self, db: Session) -> List[EmbeddingModel]:
        return db.query(EmbeddingModel).filter(EmbeddingModel.isActive == True).all()
```

**app/services/vector_db_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import VectorDB
from ..models.pydantic_models import VectorDBCreate, VectorDBUpdate
from .base_service import BaseService

class VectorDBService(BaseService[VectorDB, VectorDBCreate, VectorDBUpdate]):
    def __init__(self):
        super().__init__(VectorDB)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[VectorDB]:
        return db.query(VectorDB).filter(VectorDB.user_id == user_id).all()
    
    def get_active_dbs(self, db: Session) -> List[VectorDB]:
        return db.query(VectorDB).filter(VectorDB.isActive == True).all()
```

**app/services/agent_config_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import AgentConfiguration
from ..models.pydantic_models import AgentConfigurationCreate, AgentConfigurationUpdate
from .base_service import BaseService

class AgentConfigurationService(BaseService[AgentConfiguration, AgentConfigurationCreate, AgentConfigurationUpdate]):
    def __init__(self):
        super().__init__(AgentConfiguration)
    
    def get_by_agent_id(self, db: Session, agent_id: int) -> List[AgentConfiguration]:
        return db.query(AgentConfiguration).filter(AgentConfiguration.agent_id == agent_id).all()
    
    def get_by_llm_model_id(self, db: Session, llm_model_id: int) -> List[AgentConfiguration]:
        return db.query(AgentConfiguration).filter(AgentConfiguration.llm_model_id == llm_model_id).all()
```

**app/services/document_service.py**
```python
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
```

**app/services/conversation_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Conversation
from ..models.pydantic_models import ConversationCreate, ConversationUpdate
from .base_service import BaseService

class ConversationService(BaseService[Conversation, ConversationCreate, ConversationUpdate]):
    def __init__(self):
        super().__init__(Conversation)
    
    def get_by_agent_id(self, db: Session, agent_id: int) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.agent_id == agent_id).all()
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.user_id == user_id).all()
    
    def get_active_conversations(self, db: Session) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.isActive == True).all()
```

**app/services/message_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Message
from ..models.pydantic_models import MessageCreate, MessageUpdate
from .base_service import BaseService

class MessageService(BaseService[Message, MessageCreate, MessageUpdate]):
    def __init__(self):
        super().__init__(Message)
    
    def get_by_conversation_id(self, db: Session, conversation_id: int) -> List[Message]:
        return db.query(Message).filter(Message.conversation_id == conversation_id).all()
    
    def get_unread_messages(self, db: Session, conversation_id: int) -> List[Message]:
        return db.query(Message).filter(
            Message.conversation_id == conversation_id,
            Message.is_Read == False
        ).all()
    
    def mark_as_read(self, db: Session, message_id: int) -> Optional[Message]:
        message = self.get_by_id(db, message_id)
        if message:
            message.is_Read = True
            db.commit()
            db.refresh(message)
        return message
```

**app/services/contributor_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Contributor
from ..models.pydantic_models import ContributorCreate, ContributorUpdate
from .base_service import BaseService

class ContributorService(BaseService[Contributor, ContributorCreate, ContributorUpdate]):
    def __init__(self):
        super().__init__(Contributor)
    
    def get_by_project_id(self, db: Session, project_id: int) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.project_id == project_id).all()
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.contributor_user_id == user_id).all()
    
    def get_active_contributors(self, db: Session) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.isActive == True).all()
```

### Step 6: API Routes

**app/api/v1/routes/users.py**
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....core.database import get_db
from ....services.user_service import UserService
from ....models.pydantic_models import UserCreate, UserUpdate, UserResponse

router = APIRouter(prefix="/users", tags=["Users"])
user_service = UserService()

@router.get("/", response_model=List[UserResponse])
def get_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all users"""
    users = user_service.get_all(db, skip=skip, limit=limit)
    return users

@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    """Get user by ID"""
    user = user_service.get_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    """Create a new user"""
    # Check if username exists
    if user_service.get_by_username(db, user.username):
        raise HTTPException(status_code=400, detail="Username already exists")
    # Check if email exists
    if user_service.get_by_email(db, user.email):
        raise HTTPException(status_code=400, detail="Email already exists")
    return user_service.create(db, user)

@router.put("/{user_id}", response_model=UserResponse)
def update_user(user_id: int, user: UserUpdate, db: Session = Depends(get_db)):
    """Update user"""
    updated_user = user_service.update(db, user_id, user)
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found")
    return updated_user

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: int, db: Session = Depends(get_db)):
    """Delete user"""
    if not user_service.delete(db, user_id):
        raise HTTPException(status_code=404, detail="User not found")
    return None

@router.get("/username/{username}", response_model=UserResponse)
def get_user_by_username(username: str, db: Session = Depends(get_db)):
    """Get user by username"""
    user = user_service.get_by_username(db, username)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.get("/email/{email}", response_model=UserResponse)
def get_user_by_email(email: str, db: Session = Depends(get_db)):
    """Get user by email"""
    user = user_service.get_by_email(db, email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
```

**app/api/v1/routes/projects.py**
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....core.database import get_db
from ....services.project_service import ProjectService
from ....models.pydantic_models import ProjectCreate, ProjectUpdate, ProjectResponse

router = APIRouter(prefix="/projects", tags=["Projects"])
project_service = ProjectService()

@router.get("/", response_model=List[ProjectResponse])
def get_projects(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all projects"""
    projects = project_service.get_all(db, skip=skip, limit=limit)
    return projects

@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(project_id: int, db: Session = Depends(get_db)):
    """Get project by ID"""
    project = project_service.get_by_id(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(project: ProjectCreate, db: Session = Depends(get_db)):
    """Create a new project"""
    return project_service.create(db, project)

@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(project_id: int, project: ProjectUpdate, db: Session = Depends(get_db)):
    """Update project"""
    updated_project = project_service.update(db, project_id, project)
    if not updated_project:
        raise HTTPException(status_code=404, detail="Project not found")
    return updated_project

@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, db: Session = Depends(get_db)):
    """Delete project"""
    if not project_service.delete(db, project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    return None

@router.get("/user/{user_id}", response_model=List[ProjectResponse])
def get_projects_by_user(user_id: int, db: Session = Depends(get_db)):
    """Get projects by user ID"""
    projects = project_service.get_by_user_id(db, user_id)
    return projects

@router.get("/status/{status}", response_model=List[ProjectResponse])
def get_projects_by_status(status: str, db: Session = Depends(get_db)):
    """Get projects by status"""
    projects = project_service.get_by_status(db, status)
    return projects
```

**app/api/v1/routes/agents.py**
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....core.database import get_db
from ....services.agent_service import AgentService
from ....models.pydantic_models import AgentCreate, AgentUpdate, AgentResponse

router = APIRouter(prefix="/agents", tags=["Agents"])
agent_service = AgentService()

@router.get("/", response_model=List[AgentResponse])
def get_agents(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all agents"""
    agents = agent_service.get_all(db, skip=skip, limit=limit)
    return agents

@router.get("/{agent_id}", response_model=AgentResponse)
def get_agent(agent_id: int, db: Session = Depends(get_db)):
    """Get agent by ID"""
    agent = agent_service.get_by_id(db, agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent

@router.post("/", response_model=AgentResponse, status_code=status.HTTP_201_CREATED)
def create_agent(agent: AgentCreate, db: Session = Depends(get_db)):
    """Create a new agent"""
    return agent_service.create(db, agent)

@router.put("/{agent_id}", response_model=AgentResponse)
def update_agent(agent_id: int, agent: AgentUpdate, db: Session = Depends(get_db)):
    """Update agent"""
    updated_agent = agent_service.update(db, agent_id, agent)
    if not updated_agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    return updated_agent

@router.delete("/{agent_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_agent(agent_id: int, db: Session = Depends(get_db)):
    """Delete agent"""
    if not agent_service.delete(db, agent_id):
        raise HTTPException(status_code=404, detail="Agent not found")
    return None

@router.get("/user/{user_id}", response_model=List[AgentResponse])
def get_agents_by_user(user_id: int, db: Session = Depends(get_db)):
    """Get agents by user ID"""
    agents = agent_service.get_by_user_id(db, user_id)
    return agents

@router.get("/project/{project_id}", response_model=List[AgentResponse])
def get_agents_by_project(project_id: int, db: Session = Depends(get_db)):
    """Get agents by project ID"""
    agents = agent_service.get_by_project_id(db, project_id)
    return agents
```

**app/api/v1/routes/llm_models.py**
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....core.database import get_db
from ....services.llm_model_service import LLMModelService
from ....models.pydantic_models import LLMModelCreate, LLMModelUpdate, LLMModelResponse

router = APIRouter(prefix="/llm-models", tags=["LLM Models"])
llm_model_service = LLMModelService()

@router.get("/", response_model=List[LLMModelResponse])
def get_llm_models(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all LLM models"""
    models = llm_model_service.get_all(db, skip=skip, limit=limit)
    return models

@router.get("/{model_id}", response_model=LLMModelResponse)
def get_llm_model(model_id: int, db: Session = Depends(get_db)):
    """Get LLM model by ID"""
    model = llm_model_service.get_by_id(db, model_id)
    if not model:
        raise HTTPException(status_code=404, detail="LLM model not found")
    return model

@router.post("/", response_model=LLMModelResponse, status_code=status.HTTP_201_CREATED)
def create_llm_model(model: LLMModelCreate, db: Session = Depends(get_db)):
    """Create a new LLM model"""
    return llm_model_service.create(db, model)

@router.put("/{model_id}", response_model=LLMModelResponse)
def update_llm_model(model_id: int, model: LLMModelUpdate, db: Session = Depends(get_db)):
    """Update LLM model"""
    updated_model = llm_model_service.update(db, model_id, model)
    if not updated_model:
        raise HTTPException(status_code=404, detail="LLM model not found")
    return updated_model

@router.delete("/{model_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_llm_model(model_id: int, db: Session = Depends(get_db)):
    """Delete LLM model"""
    if not llm_model_service.delete(db, model_id):
        raise HTTPException(status_code=404, detail="LLM model not found")
    return None

@router.get("/user/{user_id}", response_model=List[LLMModelResponse])
def get_llm_models_by_user(user_id: int, db: Session = Depends(get_db)):
    """Get LLM models by user ID"""
    models = llm_model_service.get_by_user_id(db, user_id)
    return models

@router.get("/provider/{provider}", response_model=List[LLMModelResponse])
def get_llm_models_by_provider(provider: str, db: Session = Depends(get_db)):
    """Get LLM models by provider"""
    models = llm_model_service.get_by_provider(db, provider)
    return models
```

[Continue with similar routes for other entities...]

### Step 7: Main Application

**app/main.py**
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.database import engine, Base
from .api.v1.routes import (
    users, projects, agents, llm_models, embedding_models,
    vector_dbs, documents, agent_configurations, conversations,
    messages, contributors
)

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FastAPI Project",
    description="FastAPI project with SQLite database",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(users.router, prefix="/api/v1")
app.include_router(projects.router, prefix="/api/v1")
app.include_router(agents.router, prefix="/api/v1")
app.include_router(llm_models.router, prefix="/api/v1")
app.include_router(embedding_models.router, prefix="/api/v1")
app.include_router(vector_dbs.router, prefix="/api/v1")
app.include_router(documents.router, prefix="/api/v1")
app.include_router(agent_configurations.router, prefix="/api/v1")
app.include_router(conversations.router, prefix="/api/v1")
app.include_router(messages.router, prefix="/api/v1")
app.include_router(contributors.router, prefix="/api/v1")

@app.get("/")
def read_root():
    return {"message": "Welcome to FastAPI Project"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
```

### Step 8: Running the Application

Create a run script or use uvicorn directly:

**run.py**
```python
import uvicorn

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
```

### Step 9: Environment Variables

**.env**
```env
DATABASE_URL=sqlite:///./app.db
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### Step 10: Additional Routes (Complete the remaining files)

I'll provide the remaining router files as they follow the same pattern:

**app/api/v1/routes/embedding_models.py**
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....core.database import get_db
from ....services.embedding_model_service import EmbeddingModelService
from ....models.pydantic_models import EmbeddingModelCreate, EmbeddingModelUpdate, EmbeddingModelResponse

router = APIRouter(prefix="/embedding-models", tags=["Embedding Models"])
embedding_model_service = EmbeddingModelService()

@router.get("/", response_model=List[EmbeddingModelResponse])
def get_embedding_models(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    models = embedding_model_service.get_all(db, skip=skip, limit=limit)
    return models

@router.get("/{model_id}", response_model=EmbeddingModelResponse)
def get_embedding_model(model_id: int, db: Session = Depends(get_db)):
    model = embedding_model_service.get_by_id(db, model_id)
    if not model:
        raise HTTPException(status_code=404, detail="Embedding model not found")
    return model

@router.post("/", response_model=EmbeddingModelResponse, status_code=status.HTTP_201_CREATED)
def create_embedding_model(model: EmbeddingModelCreate, db: Session = Depends(get_db)):
    return embedding_model_service.create(db, model)

@router.put("/{model_id}", response_model=EmbeddingModelResponse)
def update_embedding_model(model_id: int, model: EmbeddingModelUpdate, db: Session = Depends(get_db)):
    updated_model = embedding_model_service.update(db, model_id, model)
    if not updated_model:
        raise HTTPException(status_code=404, detail="Embedding model not found")
    return updated_model

@router.delete("/{model_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_embedding_model(model_id: int, db: Session = Depends(get_db)):
    if not embedding_model_service.delete(db, model_id):
        raise HTTPException(status_code=404, detail="Embedding model not found")
    return None

@router.get("/user/{user_id}", response_model=List[EmbeddingModelResponse])
def get_embedding_models_by_user(user_id: int, db: Session = Depends(get_db)):
    models = embedding_model_service.get_by_user_id(db, user_id)
    return models
```

**app/api/v1/routes/vector_dbs.py**
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....core.database import get_db
from ....services.vector_db_service import VectorDBService
from ....models.pydantic_models import VectorDBCreate, VectorDBUpdate, VectorDBResponse

router = APIRouter(prefix="/vector-dbs", tags=["Vector DBs"])
vector_db_service = VectorDBService()

@router.get("/", response_model=List[VectorDBResponse])
def get_vector_dbs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    dbs = vector_db_service.get_all(db, skip=skip, limit=limit)
    return dbs

@router.get("/{db_id}", response_model=VectorDBResponse)
def get_vector_db(db_id: int, db: Session = Depends(get_db)):
    db_obj = vector_db_service.get_by_id(db, db_id)
    if not db_obj:
        raise HTTPException(status_code=404, detail="Vector DB not found")
    return db_obj

@router.post("/", response_model=VectorDBResponse, status_code=status.HTTP_201_CREATED)
def create_vector_db(db_obj: VectorDBCreate, db: Session = Depends(get_db)):
    return vector_db_service.create(db, db_obj)

@router.put("/{db_id}", response_model=VectorDBResponse)
def update_vector_db(db_id: int, db_obj: VectorDBUpdate, db: Session = Depends(get_db)):
    updated_db = vector_db_service.update(db, db_id, db_obj)
    if not updated_db:
        raise HTTPException(status_code=404, detail="Vector DB not found")
    return updated_db

@router.delete("/{db_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_vector_db(db_id: int, db: Session = Depends(get_db)):
    if not vector_db_service.delete(db, db_id):
        raise HTTPException(status_code=404, detail="Vector DB not found")
    return None
```

**app/api/v1/routes/documents.py**
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

from ....core.database import get_db
from ....services.document_service import DocumentService
from ....models.pydantic_models import DocumentCreate, DocumentUpdate, DocumentResponse

router = APIRouter(prefix="/documents", tags=["Documents"])
document_service = DocumentService()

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
    if not document_service.delete(db, document_id):
        raise HTTPException(status_code=404, detail="Document not found")
    return None

@router.get("/agent/{agent_id}", response_model=List[DocumentResponse])
def get_documents_by_agent(agent_id: int, db: Session = Depends(get_db)):
    documents = document_service.get_by_agent_id(db, agent_id)
    return documents
```

**app/api/v1/routes/agent_configurations.py**
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....core.database import get_db
from ....services.agent_config_service import AgentConfigurationService
from ....models.pydantic_models import AgentConfigurationCreate, AgentConfigurationUpdate, AgentConfigurationResponse

router = APIRouter(prefix="/agent-configurations", tags=["Agent Configurations"])
agent_config_service = AgentConfigurationService()

@router.get("/", response_model=List[AgentConfigurationResponse])
def get_agent_configurations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    configs = agent_config_service.get_all(db, skip=skip, limit=limit)
    return configs

@router.get("/{config_id}", response_model=AgentConfigurationResponse)
def get_agent_configuration(config_id: int, db: Session = Depends(get_db)):
    config = agent_config_service.get_by_id(db, config_id)
    if not config:
        raise HTTPException(status_code=404, detail="Agent configuration not found")
    return config

@router.post("/", response_model=AgentConfigurationResponse, status_code=status.HTTP_201_CREATED)
def create_agent_configuration(config: AgentConfigurationCreate, db: Session = Depends(get_db)):
    return agent_config_service.create(db, config)

@router.put("/{config_id}", response_model=AgentConfigurationResponse)
def update_agent_configuration(config_id: int, config: AgentConfigurationUpdate, db: Session = Depends(get_db)):
    updated_config = agent_config_service.update(db, config_id, config)
    if not updated_config:
        raise HTTPException(status_code=404, detail="Agent configuration not found")
    return updated_config

@router.delete("/{config_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_agent_configuration(config_id: int, db: Session = Depends(get_db)):
    if not agent_config_service.delete(db, config_id):
        raise HTTPException(status_code=404, detail="Agent configuration not found")
    return None

@router.get("/agent/{agent_id}", response_model=List[AgentConfigurationResponse])
def get_configs_by_agent(agent_id: int, db: Session = Depends(get_db)):
    configs = agent_config_service.get_by_agent_id(db, agent_id)
    return configs
```

**app/api/v1/routes/conversations.py**
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....core.database import get_db
from ....services.conversation_service import ConversationService
from ....models.pydantic_models import ConversationCreate, ConversationUpdate, ConversationResponse

router = APIRouter(prefix="/conversations", tags=["Conversations"])
conversation_service = ConversationService()

@router.get("/", response_model=List[ConversationResponse])
def get_conversations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    conversations = conversation_service.get_all(db, skip=skip, limit=limit)
    return conversations

@router.get("/{conversation_id}", response_model=ConversationResponse)
def get_conversation(conversation_id: int, db: Session = Depends(get_db)):
    conversation = conversation_service.get_by_id(db, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation

@router.post("/", response_model=ConversationResponse, status_code=status.HTTP_201_CREATED)
def create_conversation(conversation: ConversationCreate, db: Session = Depends(get_db)):
    return conversation_service.create(db, conversation)

@router.put("/{conversation_id}", response_model=ConversationResponse)
def update_conversation(conversation_id: int, conversation: ConversationUpdate, db: Session = Depends(get_db)):
    updated_conversation = conversation_service.update(db, conversation_id, conversation)
    if not updated_conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return updated_conversation

@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(conversation_id: int, db: Session = Depends(get_db)):
    if not conversation_service.delete(db, conversation_id):
        raise HTTPException(status_code=404, detail="Conversation not found")
    return None

@router.get("/agent/{agent_id}", response_model=List[ConversationResponse])
def get_conversations_by_agent(agent_id: int, db: Session = Depends(get_db)):
    conversations = conversation_service.get_by_agent_id(db, agent_id)
    return conversations

@router.get("/user/{user_id}", response_model=List[ConversationResponse])
def get_conversations_by_user(user_id: int, db: Session = Depends(get_db)):
    conversations = conversation_service.get_by_user_id(db, user_id)
    return conversations
```

**app/api/v1/routes/messages.py**
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....core.database import get_db
from ....services.message_service import MessageService
from ....models.pydantic_models import MessageCreate, MessageUpdate, MessageResponse

router = APIRouter(prefix="/messages", tags=["Messages"])
message_service = MessageService()

@router.get("/", response_model=List[MessageResponse])
def get_messages(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    messages = message_service.get_all(db, skip=skip, limit=limit)
    return messages

@router.get("/{message_id}", response_model=MessageResponse)
def get_message(message_id: int, db: Session = Depends(get_db)):
    message = message_service.get_by_id(db, message_id)
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    return message

@router.post("/", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def create_message(message: MessageCreate, db: Session = Depends(get_db)):
    return message_service.create(db, message)

@router.put("/{message_id}", response_model=MessageResponse)
def update_message(message_id: int, message: MessageUpdate, db: Session = Depends(get_db)):
    updated_message = message_service.update(db, message_id, message)
    if not updated_message:
        raise HTTPException(status_code=404, detail="Message not found")
    return updated_message

@router.delete("/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(message_id: int, db: Session = Depends(get_db)):
    if not message_service.delete(db, message_id):
        raise HTTPException(status_code=404, detail="Message not found")
    return None

@router.get("/conversation/{conversation_id}", response_model=List[MessageResponse])
def get_messages_by_conversation(conversation_id: int, db: Session = Depends(get_db)):
    messages = message_service.get_by_conversation_id(db, conversation_id)
    return messages

@router.post("/{message_id}/read", response_model=MessageResponse)
def mark_message_as_read(message_id: int, db: Session = Depends(get_db)):
    message = message_service.mark_as_read(db, message_id)
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    return message
```

**app/api/v1/routes/contributors.py**
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ....core.database import get_db
from ....services.contributor_service import ContributorService
from ....models.pydantic_models import ContributorCreate, ContributorUpdate, ContributorResponse

router = APIRouter(prefix="/contributors", tags=["Contributors"])
contributor_service = ContributorService()

@router.get("/", response_model=List[ContributorResponse])
def get_contributors(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    contributors = contributor_service.get_all(db, skip=skip, limit=limit)
    return contributors

@router.get("/project/{project_id}", response_model=List[ContributorResponse])
def get_contributors_by_project(project_id: int, db: Session = Depends(get_db)):
    contributors = contributor_service.get_by_project_id(db, project_id)
    return contributors

@router.get("/user/{user_id}", response_model=List[ContributorResponse])
def get_contributors_by_user(user_id: int, db: Session = Depends(get_db)):
    contributors = contributor_service.get_by_user_id(db, user_id)
    return contributors

@router.post("/", response_model=ContributorResponse, status_code=status.HTTP_201_CREATED)
def create_contributor(contributor: ContributorCreate, db: Session = Depends(get_db)):
    # Check if contributor already exists
    existing = db.query(ContributorService.model).filter(
        ContributorService.model.contributor_user_id == contributor.contributor_user_id,
        ContributorService.model.project_id == contributor.project_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Contributor already exists")
    return contributor_service.create(db, contributor)

@router.put("/{user_id}/{project_id}", response_model=ContributorResponse)
def update_contributor(user_id: int, project_id: int, contributor: ContributorUpdate, db: Session = Depends(get_db)):
    # Get contributor by composite key
    db_contributor = db.query(ContributorService.model).filter(
        ContributorService.model.contributor_user_id == user_id,
        ContributorService.model.project_id == project_id
    ).first()
    if not db_contributor:
        raise HTTPException(status_code=404, detail="Contributor not found")
    updated_contributor = contributor_service.update(db, db_contributor.id, contributor)
    return updated_contributor

@router.delete("/{user_id}/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_contributor(user_id: int, project_id: int, db: Session = Depends(get_db)):
    # Get contributor by composite key
    db_contributor = db.query(ContributorService.model).filter(
        ContributorService.model.contributor_user_id == user_id,
        ContributorService.model.project_id == project_id
    ).first()
    if not db_contributor:
        raise HTTPException(status_code=404, detail="Contributor not found")
    contributor_service.delete(db, db_contributor.id)
    return None
```

### Step 11: Initialize the Application

**app/__init__.py**
```python
# Empty file to mark as package
```

**app/api/__init__.py**
```python
# Empty file to mark as package
```

**app/api/v1/__init__.py**
```python
# Empty file to mark as package
```

**app/api/v1/routes/__init__.py**
```python
# Empty file to mark as package
```

**app/core/__init__.py**
```python
# Empty file to mark as package
```

**app/models/__init__.py**
```python
# Empty file to mark as package
```

**app/services/__init__.py**
```python
# Empty file to mark as package
```

**app/utils/__init__.py**
```python
# Empty file to mark as package
```

## Running the Application

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Create the database:
```bash
python -c "from app.core.database import engine, Base; Base.metadata.create_all(bind=engine)"
```

3. Run the application:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Or using the run script:
```bash
python run.py
```

4. Access the API documentation:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Features Implemented

1. **Clean Architecture**: Separation of concerns with models, services, and routes
2. **CRUD Operations**: Full CRUD for all 11 tables
3. **Foreign Key Relationships**: Proper relationships maintained in models
4. **SQLite Database**: Using SQLAlchemy ORM with SQLite
5. **Pydantic Models**: Request/Response validation with DTOs
6. **Service Layer**: Business logic separated from routes
7. **API Versioning**: APIs under `/api/v1/`
8. **Error Handling**: Proper HTTP status codes and error messages
9. **Type Hints**: Full type annotations for better IDE support
10. **Base Service**: Reusable CRUD operations

This implementation provides a solid foundation for your FastAPI project with proper architecture patterns, clean code organization, and all the required CRUD operations for your database schema.