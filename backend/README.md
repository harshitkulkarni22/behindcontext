# Hire-X Backend API

Python backend for Hire-X AI Resume Screening application.

## Project Structure

```
backend/
├── app/                    # Application code
│   ├── api/               # API routes and endpoints
│   ├── core/              # Core functionality
│   │   ├── config.py      # Configuration and settings
│   │   ├── database.py    # Database connection and setup
│   │   └── auth.py        # Authentication utilities (JWT, password hashing)
│   ├── models/            # Database models
│   │   └── models.py      # SQLAlchemy ORM models
│   ├── schemas/           # Pydantic schemas
│   │   └── schemas.py     # Request/response validation schemas
│   ├── services/          # Business logic services
│   │   ├── gemini_service.py    # Vertex AI Gemini integration
│   │   └── google_oauth.py       # Google OAuth2 implementation
│   └── utils/             # Utility functions
│       ├── bigquery_setup.py     # BigQuery table setup
│       └── check_setup.py        # Setup verification
├── docs/                  # Documentation
│   ├── README.md
│   ├── QUICK_START.md
│   ├── START_BACKEND.md
│   ├── GOOGLE_CLOUD_SETUP.md
│   └── ...
├── scripts/               # Shell scripts
│   ├── start_server.sh
│   ├── setup_env.sh
│   └── ...
├── main.py               # FastAPI application entry point
├── requirements.txt      # Python dependencies
└── .env                  # Environment variables (create this)
```

## Quick Start

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Set up environment:**
   ```bash
   bash scripts/setup_env.sh
   ```

3. **Start the server:**
   ```bash
   bash scripts/start_server.sh
   ```

Or manually:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Documentation

See `docs/` folder for detailed documentation:
- `docs/QUICK_START.md` - Quick setup guide
- `docs/START_BACKEND.md` - How to start the server
- `docs/GOOGLE_CLOUD_SETUP.md` - Google Cloud setup
- `docs/GET_CREDENTIALS.md` - Getting OAuth credentials

## API Endpoints

- `GET /` - API information
- `GET /api/health` - Health check
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/google/url` - Get Google OAuth URL
- `POST /api/auth/google/verify` - Verify Google token
- `GET /api/auth/me` - Get current user
- `POST /api/analyze` - Analyze resumes with AI

## Features

- Google OAuth2 SSO
- JWT token authentication
- SQLite/BigQuery database support
- **Vertex AI Gemini 2.0 Flash** integration for resume analysis
- Resume analysis and matching

## Gemini 2.0 Flash Setup

The backend uses Vertex AI Gemini 2.0 Flash to analyze resumes. Quick setup:

1. **Install dependencies:**
   ```bash
   pip install google-cloud-aiplatform
   ```

2. **Authenticate with Google Cloud:**
   ```bash
   gcloud auth application-default login
   gcloud config set project multipurpose-chatbot
   ```

3. **Enable Vertex AI API:**
   ```bash
   gcloud services enable aiplatform.googleapis.com
   ```

4. **Test the integration:**
   ```bash
   python3 test_gemini.py
   ```

See `docs/GEMINI_SETUP.md` for detailed instructions.

