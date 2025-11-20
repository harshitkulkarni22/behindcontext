from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
import os

import sys
import os
from pathlib import Path

# Add backend directory to Python path so 'app' module can be found
# This works whether running from backend/ or project root
backend_dir = Path(__file__).parent.absolute()
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

# Set up Google Cloud credentials from .env before importing app modules
# This ensures credentials are available when Vertex AI initializes
try:
    from app.core.config import settings
    if settings.GOOGLE_APPLICATION_CREDENTIALS and not os.getenv("GOOGLE_APPLICATION_CREDENTIALS"):
        creds_path = settings.GOOGLE_APPLICATION_CREDENTIALS
        if os.path.exists(creds_path):
            os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = creds_path
            print(f"✅ Set GOOGLE_APPLICATION_CREDENTIALS from config: {creds_path}")
except Exception as e:
    print(f"⚠️  Could not set credentials from config: {e}")

from app.core.database import SessionLocal, engine, Base
from app.models.models import User
from app.schemas.schemas import UserCreate, UserLogin, Token, UserResponse, GoogleToken, ContactRequest
from app.core.auth import verify_password, get_password_hash, create_access_token, verify_token
from app.core.config import settings
from app.services.google_oauth import verify_google_token, get_google_oauth_url, get_google_tokens
from app.services.email_service import send_contact_email

# Create database tables
# For BigQuery, tables should be created via bigquery_setup.py
# For SQLite, tables are created automatically
if not settings.USE_BIGQUERY:
    Base.metadata.create_all(bind=engine)
else:
    # Import and run BigQuery setup if using BigQuery
    try:
        from app.utils.bigquery_setup import setup_bigquery
        setup_bigquery()
    except Exception as e:
        print(f"Warning: BigQuery setup failed: {e}")
        print("Continuing with existing tables...")

app = FastAPI(
    title="Vector Match API",
    description="Backend API for Vector Match AI Resume Screening",
    version="1.0.0"
)

# CORS middleware for Angular frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

# Dependency to get database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Dependency to get current user
async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    payload = verify_token(token)
    if payload is None:
        raise credentials_exception
    
    # sub is stored as string, convert to int
    user_id_str = payload.get("sub")
    if user_id_str is None:
        raise credentials_exception
    
    try:
        user_id = int(user_id_str)
    except (ValueError, TypeError):
        raise credentials_exception
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise credentials_exception
    
    return user


@app.get("/")
async def root():
    return {"message": "Vector Match API", "version": "1.0.0"}


@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}


@app.post("/api/auth/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        hashed_password=hashed_password,
        is_active=True
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return UserResponse(
        id=new_user.id,
        email=new_user.email,
        full_name=new_user.full_name,
        is_active=new_user.is_active,
        created_at=new_user.created_at
    )


@app.post("/api/auth/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    # Find user by email (OAuth2PasswordRequestForm uses 'username' field)
    user = db.query(User).filter(User.email == form_data.username).first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive"
        )
    
    # Create access token (sub must be a string)
    access_token = create_access_token(data={"sub": str(user.id)})

    return Token(access_token=access_token, token_type="bearer")


@app.get("/api/auth/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        picture=current_user.picture,
        is_active=current_user.is_active,
        created_at=current_user.created_at
    )


@app.post("/api/auth/logout")
async def logout(current_user: User = Depends(get_current_user)):
    # In a stateless JWT system, logout is handled client-side by removing the token
    # For token blacklisting, you'd need to implement a token blacklist cache (Redis)
    return {"message": "Successfully logged out"}


@app.post("/api/analyze")
async def analyze_resumes(
    request_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Analyze resumes against job description using Vertex AI Gemini 2.0 Flash.
    
    Expected request body:
    {
        "job_description": "Job description text...",
        "resumes": [
            {
                "filename": "resume.pdf",
                "content": "Resume text content..."
            }
        ]
    }
    """
    # Import services
    try:
        from app.services.gemini_service import analyze_with_gemini
    except ImportError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Gemini service is not available. Please install: pip install google-cloud-aiplatform"
        )
    
    # Validate input
    job_description = request_data.get("job_description", "").strip()
    resumes = request_data.get("resumes", [])
    
    if not job_description:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Job description is required"
        )
    
    if not resumes or len(resumes) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one resume is required"
        )
    
    # Validate resume structure
    for i, resume in enumerate(resumes):
        if not isinstance(resume, dict):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Resume {i+1} is not in the correct format"
            )
        if not resume.get("filename"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Resume {i+1} is missing filename"
            )
        if not resume.get("content"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Resume {i+1} has no content"
            )
    
    try:
        # Call Gemini service
        results = await analyze_with_gemini(job_description, resumes)
        
        # Validate response structure
        if not isinstance(results, dict) or "candidates" not in results:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Invalid response format from AI service"
            )
        
        return results
        
    except HTTPException:
        raise
    except Exception as e:
        error_msg = str(e)
        print(f"❌ Error in analyze_resumes: {error_msg}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error analyzing resumes: {error_msg}"
        )


@app.get("/api/auth/google/url")
async def get_google_login_url():
    """
    Get Google OAuth2 authorization URL for frontend redirect.
    """
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Google OAuth not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env file. See backend/QUICK_START.md for instructions."
        )
    
    try:
        auth_url = get_google_oauth_url()
        return {"auth_url": auth_url}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating OAuth URL: {str(e)}. Please check your Google OAuth configuration."
        )


@app.get("/api/auth/google/callback")
async def google_callback(code: str, db: Session = Depends(get_db)):
    """
    Handle Google OAuth callback with authorization code.
    """
    try:
        from fastapi.responses import RedirectResponse
    except ImportError:
        from fastapi.responses import RedirectResponse
    
    if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
        return RedirectResponse(url="http://localhost:4200/login?error=oauth_not_configured")
    
    # Exchange code for tokens
    tokens = await get_google_tokens(code)
    if not tokens:
        return RedirectResponse(url="http://localhost:4200/login?error=token_exchange_failed")
    
    id_token = tokens.get("id_token")
    if not id_token:
        return RedirectResponse(url="http://localhost:4200/login?error=no_id_token")
    
    # Verify and decode ID token
    token_info = await verify_google_token(id_token)
    if not token_info:
        return RedirectResponse(url="http://localhost:4200/login?error=invalid_token")
    
    google_id = token_info.get("sub")
    email = token_info.get("email")
    full_name = token_info.get("name", "")
    picture = token_info.get("picture")
    
    if not email or not google_id:
        return RedirectResponse(url="http://localhost:4200/login?error=missing_user_info")
    
    # Find or create user
    user = db.query(User).filter(User.google_id == google_id).first()
    
    if not user:
        # Check if user exists with this email
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            # Link Google account to existing user
            existing_user.google_id = google_id
            existing_user.picture = picture
            if not existing_user.full_name:
                existing_user.full_name = full_name
            user = existing_user
        else:
            # Create new user
            user = User(
                email=email,
                full_name=full_name,
                google_id=google_id,
                picture=picture,
                is_active=True
            )
            db.add(user)
    else:
        # Update user info
        user.email = email
        user.picture = picture
        if not user.full_name:
            user.full_name = full_name
    
    db.commit()
    db.refresh(user)
    
    # Create our JWT token (sub must be a string)
    access_token = create_access_token(data={"sub": str(user.id)})
    print(f"✅ Created JWT token for user {user.id} ({user.email})")
    
    # Redirect to frontend with token
    redirect_url = f"http://localhost:4200/auth/callback?token={access_token}"
    return RedirectResponse(url=redirect_url)


@app.post("/api/auth/google/verify", response_model=Token)
async def verify_google_id_token(token_data: GoogleToken, db: Session = Depends(get_db)):
    """
    Verify Google ID token from frontend and create/update user.
    This is the recommended flow for web applications.
    """
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Google OAuth not configured"
        )
    
    # Verify the Google ID token
    token_info = await verify_google_token(token_data.token)
    if not token_info:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token"
        )
    
    google_id = token_info.get("sub")
    email = token_info.get("email")
    full_name = token_info.get("name", "")
    picture = token_info.get("picture")
    
    if not email or not google_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing required user information from Google"
        )
    
    # Find or create user
    user = db.query(User).filter(User.google_id == google_id).first()
    
    if not user:
        # Check if user exists with this email
        existing_user = db.query(User).filter(User.email == email).first()
        if existing_user:
            # Link Google account to existing user
            existing_user.google_id = google_id
            existing_user.picture = picture
            if not existing_user.full_name:
                existing_user.full_name = full_name
            user = existing_user
        else:
            # Create new user
            user = User(
                email=email,
                full_name=full_name,
                google_id=google_id,
                picture=picture,
                is_active=True
            )
            db.add(user)
    else:
        # Update user info
        user.email = email
        user.picture = picture
        if not user.full_name:
            user.full_name = full_name
    
    db.commit()
    db.refresh(user)
    
    # Create our JWT token (sub must be a string)
    access_token = create_access_token(data={"sub": str(user.id)})

    return Token(access_token=access_token, token_type="bearer")


@app.get("/api/user/subscriptions")
async def get_user_subscriptions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get user's subscribed products.
    For now, returns default products. Can be extended to check actual subscriptions.
    """
    try:
        # Default: All new users get Vector Match on free trial
        products = [
            {
                "id": "vector-match",
                "name": "Vector Match",
                "description": "AI-powered resume screening and candidate matching",
                "status": "trial",
                "icon": "🎯",
                "link": "/dashboard"
            }
        ]
        
        # TODO: In the future, query actual subscriptions from database
        # For now, we'll return default products for all users
        
        return {"products": products}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch subscriptions: {str(e)}"
        )


@app.post("/api/contact")
async def contact_form(contact_data: ContactRequest):
    """
    Handle contact form submission and send email via SES.
    """
    try:
        await send_contact_email(
            name=contact_data.name,
            email=contact_data.email,
            description=contact_data.description,
            recipient_email="harshitkulkarni22@gmail.com"
        )
        return {"message": "Contact form submitted successfully", "status": "success"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

