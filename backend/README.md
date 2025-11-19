# Hire-X Backend API

Python backend for Hire-X AI Resume Screening application.

## Features

- **Google OAuth2 SSO** - Single Sign-On with Google
- User registration and authentication (email/password)
- JWT token-based authentication
- Password hashing with bcrypt
- SQLite database (easily upgradeable to PostgreSQL)
- CORS enabled for Angular frontend
- RESTful API endpoints

## Quick Setup (5 minutes)

**Need Google OAuth credentials?** See `QUICK_START.md` for step-by-step instructions.

**Or use the setup script:**
```bash
cd backend
bash setup_env.sh
```

## Setup

1. **Create a virtual environment:**
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. **Install dependencies:**
```bash
pip install -r requirements.txt
```

3. **Configure Google OAuth:**
   - See `QUICK_START.md` for getting credentials from Google Cloud
   - Or run `bash setup_env.sh` to create `.env` file interactively

4. **Run the server:**

From the project root:
```bash
python -m backend.run
```

Or from the backend directory:
```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Or using Python module from project root:
```bash
python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

### Health Check
- `GET /` - API information
- `GET /api/health` - Health check endpoint

### Authentication

#### Google OAuth2 SSO (Recommended)
- `GET /api/auth/google/url` - Get Google OAuth authorization URL
- `POST /api/auth/google/verify` - Verify Google ID token and get JWT
  - Body: `{ "token": "google-id-token" }`
  - Returns: `{ "access_token": "...", "token_type": "bearer" }`
- `POST /api/auth/google/callback` - OAuth callback handler (server-side flow)
  - Query param: `code` (authorization code)

#### Email/Password Authentication
- `POST /api/auth/register` - Register a new user
  - Body: `{ "email": "user@example.com", "full_name": "John Doe", "password": "password123" }`
- `POST /api/auth/login` - Login and get access token
  - Form data: `username` (email), `password`
  - Returns: `{ "access_token": "...", "token_type": "bearer" }`

#### User Management
- `GET /api/auth/me` - Get current user info (requires authentication)
- `POST /api/auth/logout` - Logout (client-side token removal)

## Google OAuth Setup

**Quick Setup:**
1. Run the setup helper: `./setup_google.sh` (or `bash setup_google.sh`)
2. Follow the instructions to get Google OAuth credentials
3. See `GOOGLE_SETUP.md` for detailed step-by-step guide

**Required Environment Variables:**
```env
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback
```

## Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Google OAuth2 (Required for SSO)
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback

# Application Settings
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///./hirex.db
ACCESS_TOKEN_EXPIRE_MINUTES=1440
CORS_ORIGINS=http://localhost:4200,http://localhost:4000
```

## Database

The application uses SQLite by default. The database file `hirex.db` will be created automatically on first run.

To use PostgreSQL instead, update `DATABASE_URL` in `.env`:
```
DATABASE_URL=postgresql://user:password@localhost/hirex
```

## Testing

You can test the API using:

1. **FastAPI Interactive Docs:**
   - Visit `http://localhost:8000/docs` for Swagger UI
   - Visit `http://localhost:8000/redoc` for ReDoc

2. **cURL examples:**
```bash
# Register
curl -X POST "http://localhost:8000/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","full_name":"Test User","password":"test123"}'

# Login
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=test@example.com&password=test123"

# Get current user (replace TOKEN with actual token)
curl -X GET "http://localhost:8000/api/auth/me" \
  -H "Authorization: Bearer TOKEN"
```

## Security Notes

- Passwords are hashed using bcrypt
- JWT tokens expire after 24 hours (configurable)
- CORS is configured for Angular frontend origins
- Use environment variables for sensitive configuration in production

