import os
from pydantic_settings import BaseSettings
from typing import Optional
from dotenv import load_dotenv

db_url = os.getenv('DATABASE_URL')

class Settings(BaseSettings):
    # Database configuration
    DATABASE_URL: str = db_url
    
    # Additional database fields from your .env
    db_host: Optional[str] = None
    db_port: Optional[str] = None
    db_username: Optional[str] = None
    db_password: Optional[str] = None
    db_database: Optional[str] = None
    
    # MLFlow configuration
    ml_flow_url: Optional[str] = None
    
    # Security
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30


    ##########################
    # RAG Ingestion Configs
    PROJECT_NAME: str = "RAG_Pipeline_Project"
    UPLOAD_DIR: str = "./uploads"
    ARTIFACTS_DIR: str = "./artifacts"
    MAX_FILE_SIZE: int = 50 * 1024 * 1024  # 50 MB
    ALLOWED_EXTENSIONS: set = {".pdf", ".docx", ".txt", ".pptx", ".xlsx", ".html", ".md"}

    #  //////////////////
    ####################
    
    class Config:
        env_file = ".env"
        extra = "ignore"  # This will ignore extra fields not defined in the class

settings = Settings()









# from pydantic_settings import BaseSettings
# from typing import Optional

# class Settings(BaseSettings):
#     # Database configuration
#     db_host: Optional[str] = None
#     db_port: Optional[str] = None
#     db_username: Optional[str] = None
#     db_password: Optional[str] = None
#     db_database: Optional[str] = None
    
#     # Security
#     SECRET_KEY: str = "your-secret-key-change-in-production"
#     ALGORITHM: str = "HS256"
#     ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
#     # MLFlow
#     ml_flow_url: Optional[str] = None
    
#     @property
#     def DATABASE_URL(self) -> str:
#         """Build database URL from individual components"""
#         if self.db_host and self.db_username and self.db_password and self.db_database:
#             # MySQL/TiDB connection string
#             return f"mysql+pymysql://{self.db_username}:{self.db_password}@{self.db_host}:{self.db_port}/{self.db_database}"
#         # Fallback to SQLite
#         return "sqlite:///./app.db"
    
#     class Config:
#         env_file = ".env"
#         extra = "ignore"  # Ignore extra fields

# settings = Settings()