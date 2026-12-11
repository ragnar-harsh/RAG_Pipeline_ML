You're absolutely right! The issue is that SQLite doesn't enforce foreign key constraints by default. We need to enable foreign key support and add proper validation. Let me fix this.

## Fix 1: Enable Foreign Key Support in SQLite

**app/core/database.py**
```python
from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .config import settings

SQLALCHEMY_DATABASE_URL = settings.DATABASE_URL

# Enable foreign key support for SQLite
@event.listens_for(Engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args={"check_same_thread": False}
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

## Fix 2: Add Validation in Services

### Update Base Service with Validation

**app/services/base_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional, Type, Generic, TypeVar, Dict, Any
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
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
        try:
            obj_data = obj_in.model_dump()
            db_obj = self.model(**obj_data)
            db.add(db_obj)
            db.commit()
            db.refresh(db_obj)
            return db_obj
        except IntegrityError as e:
            db.rollback()
            # Parse the error message to provide better feedback
            error_msg = str(e.orig) if hasattr(e, 'orig') else str(e)
            if "FOREIGN KEY" in error_msg:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Foreign key constraint failed: {error_msg}"
                )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Database integrity error: {error_msg}"
            )
    
    def update(self, db: Session, id: int, obj_in: UpdateSchemaType) -> Optional[ModelType]:
        db_obj = self.get_by_id(db, id)
        if not db_obj:
            return None
        try:
            update_data = obj_in.model_dump(exclude_unset=True)
            for field, value in update_data.items():
                setattr(db_obj, field, value)
            db.commit()
            db.refresh(db_obj)
            return db_obj
        except IntegrityError as e:
            db.rollback()
            error_msg = str(e.orig) if hasattr(e, 'orig') else str(e)
            if "FOREIGN KEY" in error_msg:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Foreign key constraint failed: {error_msg}"
                )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Database integrity error: {error_msg}"
            )
    
    def delete(self, db: Session, id: int) -> bool:
        db_obj = self.get_by_id(db, id)
        if not db_obj:
            return False
        try:
            db.delete(db_obj)
            db.commit()
            return True
        except IntegrityError as e:
            db.rollback()
            error_msg = str(e.orig) if hasattr(e, 'orig') else str(e)
            if "FOREIGN KEY" in error_msg:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Cannot delete: referenced by other records"
                )
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Database integrity error: {error_msg}"
            )
```

## Fix 3: Add Explicit Foreign Key Validation in Services

Create a new validation utility:

**app/utils/validators.py**
```python
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from typing import Type, Optional, Any
from ..models.sql_models import User, Project, Agent, LLMModel, EmbeddingModel, VectorDB

def validate_foreign_key(
    db: Session, 
    model: Type, 
    id: Any, 
    field_name: str,
    error_message: Optional[str] = None
) -> None:
    """Validate that a foreign key reference exists"""
    if id is None:
        return
    
    exists = db.query(model).filter(model.id == id).first()
    if not exists:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_message or f"{model.__name__} with id {id} does not exist"
        )

def validate_user_exists(db: Session, user_id: int) -> None:
    """Validate that a user exists"""
    validate_foreign_key(db, User, user_id, "user_id", f"User with id {user_id} does not exist")

def validate_project_exists(db: Session, project_id: int) -> None:
    """Validate that a project exists"""
    validate_foreign_key(db, Project, project_id, "project_id", f"Project with id {project_id} does not exist")

def validate_agent_exists(db: Session, agent_id: int) -> None:
    """Validate that an agent exists"""
    validate_foreign_key(db, Agent, agent_id, "agent_id", f"Agent with id {agent_id} does not exist")

def validate_llm_model_exists(db: Session, llm_model_id: int) -> None:
    """Validate that an LLM model exists"""
    validate_foreign_key(db, LLMModel, llm_model_id, "llm_model_id", f"LLM Model with id {llm_model_id} does not exist")

def validate_embedding_model_exists(db: Session, embedding_model_id: int) -> None:
    """Validate that an embedding model exists"""
    validate_foreign_key(db, EmbeddingModel, embedding_model_id, "embedding_model_id", f"Embedding Model with id {embedding_model_id} does not exist")

def validate_vector_db_exists(db: Session, vector_db_id: int) -> None:
    """Validate that a vector DB exists"""
    validate_foreign_key(db, VectorDB, vector_db_id, "vector_db_id", f"Vector DB with id {vector_db_id} does not exist")
```

## Fix 4: Update Services with Validation

### Updated User Service

**app/services/user_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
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
    
    def create(self, db: Session, obj_in: UserCreate) -> User:
        # Check for duplicates
        if self.get_by_username(db, obj_in.username):
            raise HTTPException(status_code=400, detail="Username already exists")
        if self.get_by_email(db, obj_in.email):
            raise HTTPException(status_code=400, detail="Email already exists")
        return super().create(db, obj_in)
```

### Updated Project Service with Validation

**app/services/project_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
from ..models.sql_models import Project
from ..models.pydantic_models import ProjectCreate, ProjectUpdate
from .base_service import BaseService
from ..utils.validators import validate_user_exists

class ProjectService(BaseService[Project, ProjectCreate, ProjectUpdate]):
    def __init__(self):
        super().__init__(Project)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Project]:
        return db.query(Project).filter(Project.user_id == user_id).all()
    
    def get_active_projects(self, db: Session) -> List[Project]:
        return db.query(Project).filter(Project.isActive == True).all()
    
    def get_by_status(self, db: Session, status: str) -> List[Project]:
        return db.query(Project).filter(Project.status == status).all()
    
    def create(self, db: Session, obj_in: ProjectCreate) -> Project:
        # Validate foreign keys
        validate_user_exists(db, obj_in.user_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: ProjectUpdate) -> Optional[Project]:
        # If user_id is being updated, validate it
        if hasattr(obj_in, 'user_id') and obj_in.user_id is not None:
            validate_user_exists(db, obj_in.user_id)
        return super().update(db, id, obj_in)
```

### Updated Agent Service with Validation

**app/services/agent_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Agent
from ..models.pydantic_models import AgentCreate, AgentUpdate
from .base_service import BaseService
from ..utils.validators import validate_user_exists, validate_project_exists

class AgentService(BaseService[Agent, AgentCreate, AgentUpdate]):
    def __init__(self):
        super().__init__(Agent)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Agent]:
        return db.query(Agent).filter(Agent.user_id == user_id).all()
    
    def get_by_project_id(self, db: Session, project_id: int) -> List[Agent]:
        return db.query(Agent).filter(Agent.project_id == project_id).all()
    
    def get_active_agents(self, db: Session) -> List[Agent]:
        return db.query(Agent).filter(Agent.isActive == True).all()
    
    def create(self, db: Session, obj_in: AgentCreate) -> Agent:
        # Validate foreign keys
        validate_user_exists(db, obj_in.user_id)
        validate_project_exists(db, obj_in.project_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: AgentUpdate) -> Optional[Agent]:
        # If foreign keys are being updated, validate them
        if hasattr(obj_in, 'user_id') and obj_in.user_id is not None:
            validate_user_exists(db, obj_in.user_id)
        if hasattr(obj_in, 'project_id') and obj_in.project_id is not None:
            validate_project_exists(db, obj_in.project_id)
        return super().update(db, id, obj_in)
```

### Updated LLM Model Service with Validation

**app/services/llm_model_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import LLMModel
from ..models.pydantic_models import LLMModelCreate, LLMModelUpdate
from .base_service import BaseService
from ..utils.validators import validate_user_exists

class LLMModelService(BaseService[LLMModel, LLMModelCreate, LLMModelUpdate]):
    def __init__(self):
        super().__init__(LLMModel)
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.user_id == user_id).all()
    
    def get_by_provider(self, db: Session, provider: str) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.provider == provider).all()
    
    def get_active_models(self, db: Session) -> List[LLMModel]:
        return db.query(LLMModel).filter(LLMModel.isActive == True).all()
    
    def create(self, db: Session, obj_in: LLMModelCreate) -> LLMModel:
        validate_user_exists(db, obj_in.user_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: LLMModelUpdate) -> Optional[LLMModel]:
        if hasattr(obj_in, 'user_id') and obj_in.user_id is not None:
            validate_user_exists(db, obj_in.user_id)
        return super().update(db, id, obj_in)
```

### Updated Agent Configuration Service

**app/services/agent_config_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import AgentConfiguration
from ..models.pydantic_models import AgentConfigurationCreate, AgentConfigurationUpdate
from .base_service import BaseService
from ..utils.validators import (
    validate_agent_exists, 
    validate_llm_model_exists, 
    validate_embedding_model_exists,
    validate_vector_db_exists
)

class AgentConfigurationService(BaseService[AgentConfiguration, AgentConfigurationCreate, AgentConfigurationUpdate]):
    def __init__(self):
        super().__init__(AgentConfiguration)
    
    def get_by_agent_id(self, db: Session, agent_id: int) -> List[AgentConfiguration]:
        return db.query(AgentConfiguration).filter(AgentConfiguration.agent_id == agent_id).all()
    
    def get_by_llm_model_id(self, db: Session, llm_model_id: int) -> List[AgentConfiguration]:
        return db.query(AgentConfiguration).filter(AgentConfiguration.llm_model_id == llm_model_id).all()
    
    def create(self, db: Session, obj_in: AgentConfigurationCreate) -> AgentConfiguration:
        # Validate all foreign keys
        validate_agent_exists(db, obj_in.agent_id)
        validate_llm_model_exists(db, obj_in.llm_model_id)
        validate_embedding_model_exists(db, obj_in.embedding_model_id)
        validate_vector_db_exists(db, obj_in.vector_db_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: AgentConfigurationUpdate) -> Optional[AgentConfiguration]:
        # Validate foreign keys if they're being updated
        if hasattr(obj_in, 'agent_id') and obj_in.agent_id is not None:
            validate_agent_exists(db, obj_in.agent_id)
        if hasattr(obj_in, 'llm_model_id') and obj_in.llm_model_id is not None:
            validate_llm_model_exists(db, obj_in.llm_model_id)
        if hasattr(obj_in, 'embedding_model_id') and obj_in.embedding_model_id is not None:
            validate_embedding_model_exists(db, obj_in.embedding_model_id)
        if hasattr(obj_in, 'vector_db_id') and obj_in.vector_db_id is not None:
            validate_vector_db_exists(db, obj_in.vector_db_id)
        return super().update(db, id, obj_in)
```

### Updated Document Service

**app/services/document_service.py**
```python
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
        return db.query(Document).filter(Document.agent_id == agent_id).all()
    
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
```

### Updated Conversation Service

**app/services/conversation_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Conversation
from ..models.pydantic_models import ConversationCreate, ConversationUpdate
from .base_service import BaseService
from ..utils.validators import validate_agent_exists, validate_user_exists

class ConversationService(BaseService[Conversation, ConversationCreate, ConversationUpdate]):
    def __init__(self):
        super().__init__(Conversation)
    
    def get_by_agent_id(self, db: Session, agent_id: int) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.agent_id == agent_id).all()
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.user_id == user_id).all()
    
    def get_active_conversations(self, db: Session) -> List[Conversation]:
        return db.query(Conversation).filter(Conversation.isActive == True).all()
    
    def create(self, db: Session, obj_in: ConversationCreate) -> Conversation:
        validate_agent_exists(db, obj_in.agent_id)
        validate_user_exists(db, obj_in.user_id)
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: ConversationUpdate) -> Optional[Conversation]:
        if hasattr(obj_in, 'agent_id') and obj_in.agent_id is not None:
            validate_agent_exists(db, obj_in.agent_id)
        if hasattr(obj_in, 'user_id') and obj_in.user_id is not None:
            validate_user_exists(db, obj_in.user_id)
        return super().update(db, id, obj_in)
```

### Updated Message Service

**app/services/message_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.sql_models import Message
from ..models.pydantic_models import MessageCreate, MessageUpdate
from .base_service import BaseService
from ..utils.validators import validate_foreign_key
from ..models.sql_models import Conversation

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
    
    def create(self, db: Session, obj_in: MessageCreate) -> Message:
        validate_foreign_key(db, Conversation, obj_in.conversation_id, "conversation_id", "Conversation does not exist")
        return super().create(db, obj_in)
    
    def update(self, db: Session, id: int, obj_in: MessageUpdate) -> Optional[Message]:
        if hasattr(obj_in, 'conversation_id') and obj_in.conversation_id is not None:
            validate_foreign_key(db, Conversation, obj_in.conversation_id, "conversation_id", "Conversation does not exist")
        return super().update(db, id, obj_in)
```

### Updated Contributor Service

**app/services/contributor_service.py**
```python
from sqlalchemy.orm import Session
from typing import List, Optional
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
from ..models.sql_models import Contributor
from ..models.pydantic_models import ContributorCreate, ContributorUpdate
from .base_service import BaseService
from ..utils.validators import validate_user_exists, validate_project_exists

class ContributorService(BaseService[Contributor, ContributorCreate, ContributorUpdate]):
    def __init__(self):
        super().__init__(Contributor)
    
    def get_by_project_id(self, db: Session, project_id: int) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.project_id == project_id).all()
    
    def get_by_user_id(self, db: Session, user_id: int) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.contributor_user_id == user_id).all()
    
    def get_active_contributors(self, db: Session) -> List[Contributor]:
        return db.query(Contributor).filter(Contributor.isActive == True).all()
    
    def create(self, db: Session, obj_in: ContributorCreate) -> Contributor:
        # Validate foreign keys
        validate_user_exists(db, obj_in.contributor_user_id)
        validate_project_exists(db, obj_in.project_id)
        
        # Check if already exists
        existing = db.query(Contributor).filter(
            Contributor.contributor_user_id == obj_in.contributor_user_id,
            Contributor.project_id == obj_in.project_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Contributor already exists")
        
        try:
            return super().create(db, obj_in)
        except IntegrityError as e:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Database integrity error"
            )
    
    def update(self, db: Session, id: int, obj_in: ContributorUpdate) -> Optional[Contributor]:
        # Get the contributor by composite key
        contributor = db.query(Contributor).filter(Contributor.id == id).first()
        if not contributor:
            return None
        
        # If updating foreign keys, validate them
        if hasattr(obj_in, 'contributor_user_id') and obj_in.contributor_user_id is not None:
            validate_user_exists(db, obj_in.contributor_user_id)
        if hasattr(obj_in, 'project_id') and obj_in.project_id is not None:
            validate_project_exists(db, obj_in.project_id)
        
        return super().update(db, id, obj_in)
```

## Fix 5: Update the Main Application to Handle Errors Better

**app/main.py**
```python
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import IntegrityError
from .core.database import engine, Base
from .api.v1.routes import (
    users, projects, agents, llm_models, embedding_models,
    vector_dbs, documents, agent_configurations, conversations,
    messages, contributors
)

# Create tables with foreign key support
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FastAPI Project",
    description="FastAPI project with SQLite database and foreign key constraints",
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

# Global exception handler for integrity errors
@app.exception_handler(IntegrityError)
async def integrity_error_handler(request: Request, exc: IntegrityError):
    error_msg = str(exc.orig) if hasattr(exc, 'orig') else str(exc)
    return JSONResponse(
        status_code=400,
        content={"detail": f"Database integrity error: {error_msg}"}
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
    return {"message": "Welcome to FastAPI Project with Foreign Key Support"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
```

## How to Test Foreign Key Validation

Now when you try to create a project with a non-existent user_id:

```bash
curl -X POST "http://localhost:8000/api/v1/projects/" \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Project", "user_id": 999, "description": "Test"}'
```

You'll get a response like:
```json
{
  "detail": "User with id 999 does not exist"
}
```

## Summary of Fixes

1. **Enabled SQLite Foreign Key Support**: Added event listener to enable `PRAGMA foreign_keys=ON`
2. **Added Validation Layer**: Created validators for all foreign key relationships
3. **Updated Services**: All services now validate foreign keys before creating/updating
4. **Better Error Handling**: Proper error messages when foreign key constraints are violated
5. **Global Exception Handler**: Handles integrity errors gracefully

Now your API will properly enforce foreign key constraints and prevent invalid data from being inserted!