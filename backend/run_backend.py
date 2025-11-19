#!/usr/bin/env python3
"""
Simple script to start the backend server.
Run: python3 run_backend.py
"""
import subprocess
import sys
import os

def main():
    # Change to backend directory
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(backend_dir)
    
    print("=" * 50)
    print("Starting Hire-X Backend Server")
    print("=" * 50)
    print()
    
    # Check if .env exists
    if not os.path.exists('.env'):
        print("❌ .env file not found!")
        print("   Please create .env file with Google OAuth credentials")
        sys.exit(1)
    
    print("✅ .env file found")
    
    # Check dependencies
    try:
        import fastapi
        import uvicorn
        print("✅ Dependencies installed")
    except ImportError as e:
        print(f"❌ Missing dependency: {e}")
        print("   Run: pip3 install -r requirements.txt")
        sys.exit(1)
    
    print()
    print("🚀 Starting server on http://localhost:8000")
    print("   Press Ctrl+C to stop")
    print()
    print("=" * 50)
    print()
    
    # Start uvicorn from parent directory
    parent_dir = os.path.dirname(backend_dir)
    os.chdir(parent_dir)
    
    try:
        subprocess.run([
            sys.executable, "-m", "uvicorn",
            "backend.main:app",
            "--reload",
            "--host", "0.0.0.0",
            "--port", "8000"
        ])
    except KeyboardInterrupt:
        print("\n\nServer stopped.")
    except Exception as e:
        print(f"\n❌ Error starting server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()

