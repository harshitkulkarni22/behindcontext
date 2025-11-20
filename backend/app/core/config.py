from pydantic_settings import BaseSettings
from typing import List
import secrets
import os
from pathlib import Path


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "Vector Match API"
    DEBUG: bool = False
    
    # Security
    SECRET_KEY: str = secrets.token_urlsafe(32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # Database
    DATABASE_URL: str = "sqlite:///./hirex.db"
    
    # BigQuery (optional, for production)
    BIGQUERY_PROJECT_ID: str = "multipurpose-chatbot"
    BIGQUERY_DATASET: str = "hirex"
    BIGQUERY_LOCATION: str = "US"
    USE_BIGQUERY: bool = False  # Set to True to use BigQuery instead of SQLite
    
    # Google OAuth2
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GOOGLE_REDIRECT_URI: str = "http://localhost:8000/api/auth/google/callback"
    
    # Vertex AI Gemini
    GCP_PROJECT_ID: str = "multipurpose-chatbot"
    GEMINI_MODEL: str = "gemini-2.0-flash-exp"  # Gemini 2.0 Flash Experimental
    GOOGLE_APPLICATION_CREDENTIALS: str = ""  # Path to service account key (optional, can use env var)
    
    # Resend Email API (free tier: 100 emails/day)
    RESEND_API_KEY: str = ""  # Get from https://resend.com/api-keys
    RESEND_SENDER_EMAIL: str = ""  # Verified email in Resend (or use recipient email for testing)
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:4200",
        "http://localhost:4000",
        "http://127.0.0.1:4200",
        "http://127.0.0.1:4000",
    ]
    
    class Config:
        # Find .env file in backend directory (2 levels up from app/core/)
        backend_dir = Path(__file__).parent.parent.parent
        env_file = str(backend_dir / ".env")
        env_file_encoding = "utf-8"
        case_sensitive = True


settings = Settings()
