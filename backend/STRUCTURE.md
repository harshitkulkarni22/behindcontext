# Backend Folder Structure

This document explains the organization of the backend folder.

## Directory Structure

```
backend/
├── app/                          # Main application package
│   ├── __init__.py
│   ├── api/                      # API routes and endpoints (future)
│   │   └── __init__.py
│   ├── core/                     # Core application components
│   │   ├── __init__.py
│   │   ├── config.py            # Configuration and settings (environment variables)
│   │   ├── database.py          # Database connection and SQLAlchemy setup
│   │   └── auth.py              # Authentication utilities (JWT, password hashing)
│   ├── models/                   # Database models
│   │   ├── __init__.py
│   │   └── models.py            # SQLAlchemy ORM models (User, etc.)
│   ├── schemas/                  # Pydantic schemas
│   │   ├── __init__.py
│   │   └── schemas.py           # Request/response validation schemas
│   ├── services/                 # Business logic services
│   │   ├── __init__.py
│   │   ├── gemini_service.py    # Vertex AI Gemini 2.0 integration
│   │   └── google_oauth.py      # Google OAuth2 implementation
│   └── utils/                    # Utility functions
│       ├── __init__.py
│       ├── bigquery_setup.py    # BigQuery table setup
│       └── check_setup.py        # Setup verification script
├── docs/                         # Documentation
│   ├── README.md
│   ├── QUICK_START.md
│   ├── START_BACKEND.md
│   ├── GOOGLE_CLOUD_SETUP.md
│   ├── GOOGLE_SETUP.md
│   ├── GET_CREDENTIALS.md
│   └── CHECK_REDIRECT_URI.md
├── scripts/                      # Shell scripts
│   ├── start_server.sh
│   ├── setup_env.sh
│   ├── setup_gcloud.sh
│   ├── setup_google.sh
│   ├── run.py
│   └── run_backend.py
├── main.py                       # FastAPI application entry point
├── requirements.txt              # Python dependencies
├── .env                          # Environment variables (not in git)
├── hirex.db                      # SQLite database file (if using SQLite)
└── README.md                     # Main README
```

## Module Descriptions

### `app/core/`
Core application components that are used throughout the application:
- **config.py**: Loads environment variables and application settings
- **database.py**: Sets up SQLAlchemy engine, session, and Base class
- **auth.py**: JWT token creation/verification and password hashing

### `app/models/`
Database models using SQLAlchemy ORM:
- **models.py**: Defines database tables (User, etc.)

### `app/schemas/`
Pydantic schemas for request/response validation:
- **schemas.py**: Defines data structures for API requests and responses

### `app/services/`
Business logic services:
- **gemini_service.py**: Integrates with Vertex AI Gemini 2.0 for resume analysis
- **google_oauth.py**: Handles Google OAuth2 authentication flow

### `app/utils/`
Utility functions and setup scripts:
- **bigquery_setup.py**: Sets up BigQuery tables if using BigQuery
- **check_setup.py**: Verifies that the backend is properly configured

### `docs/`
All documentation files for setup, configuration, and usage.

### `scripts/`
Shell scripts for common tasks:
- **start_server.sh**: Starts the backend server
- **setup_env.sh**: Interactive script to create .env file
- **run.py / run_backend.py**: Python scripts to start the server

## Import Patterns

All imports should use the `app.` prefix:

```python
from app.core.config import settings
from app.core.database import SessionLocal, engine, Base
from app.models.models import User
from app.schemas.schemas import UserCreate, Token
from app.services.gemini_service import analyze_with_gemini
from app.services.google_oauth import verify_google_token
```

## Running the Application

From the backend directory:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Or from the project root:
```bash
python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Or use the script:
```bash
bash scripts/start_server.sh
```


