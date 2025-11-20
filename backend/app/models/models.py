from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.sql import func
try:
    from app.core.database import Base
except ImportError:
    from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=True)  # Optional for Google OAuth users
    google_id = Column(String, unique=True, index=True, nullable=True)  # Google OAuth ID
    picture = Column(String, nullable=True)  # Google profile picture URL
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

