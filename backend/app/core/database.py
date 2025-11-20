from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

try:
    from app.core.config import settings
except ImportError:
    from app.core.config import settings

# Determine which database to use
if settings.USE_BIGQUERY and settings.BIGQUERY_PROJECT_ID:
    # Use BigQuery
    try:
        database_url = f"bigquery://{settings.BIGQUERY_PROJECT_ID}/{settings.BIGQUERY_DATASET}"
        engine = create_engine(
            database_url,
            credentials_path=os.getenv("GOOGLE_APPLICATION_CREDENTIALS"),
            location=settings.BIGQUERY_LOCATION,
        )
    except Exception as e:
        print(f"Warning: Could not connect to BigQuery: {e}")
        print("Falling back to SQLite...")
        database_url = settings.DATABASE_URL
        engine = create_engine(
            database_url,
            connect_args={"check_same_thread": False} if "sqlite" in database_url else {}
        )
else:
    # Use SQLite (default)
    database_url = settings.DATABASE_URL
    engine = create_engine(
        database_url,
        connect_args={"check_same_thread": False} if "sqlite" in database_url else {}
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

