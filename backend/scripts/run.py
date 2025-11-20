"""
Run script for the Hire-X backend API.
Run this from the project root: python -m backend.run
Or from backend directory: python run.py
"""
import uvicorn

if __name__ == "__main__":
    uvicorn.run(
        "backend.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )

