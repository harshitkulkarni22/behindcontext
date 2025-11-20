#!/usr/bin/env python3
"""
Simple test script to verify Gemini 2.0 Flash integration.
Run: python3 test_gemini.py
"""
import asyncio
import sys
from pathlib import Path

# Add backend to path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from app.services.gemini_service import analyze_with_gemini, initialize_vertex_ai
from app.core.config import settings


async def test_gemini():
    """Test Gemini service with sample data."""
    print("=" * 60)
    print("Testing Gemini 2.0 Flash Integration")
    print("=" * 60)
    print(f"Project ID: {settings.GCP_PROJECT_ID}")
    print(f"Model: {settings.GEMINI_MODEL}")
    print()
    
    try:
        # Initialize Vertex AI
        print("1. Initializing Vertex AI...")
        initialize_vertex_ai()
        print("   ✅ Vertex AI initialized")
        print()
        
        # Test data
        job_description = """
        Senior Software Engineer
        - 5+ years of Python experience
        - Experience with FastAPI or Django
        - Knowledge of cloud platforms (AWS/GCP)
        - Strong problem-solving skills
        """
        
        resumes = [
            {
                "filename": "john_doe_resume.txt",
                "content": """
                John Doe
                Email: john.doe@example.com
                
                Experience:
                - Software Engineer at Tech Corp (2019-2024)
                - 6 years of Python development
                - Built APIs using FastAPI
                - Deployed applications on AWS
                - Strong problem-solving and debugging skills
                """
            },
            {
                "filename": "jane_smith_resume.txt",
                "content": """
                Jane Smith
                Email: jane.smith@example.com
                
                Experience:
                - Junior Developer at Startup Inc (2022-2024)
                - 2 years of JavaScript and React
                - Some Python coursework
                - No cloud experience
                """
            }
        ]
        
        print("2. Analyzing resumes with Gemini...")
        print(f"   Job Description: {job_description[:50]}...")
        print(f"   Resumes: {len(resumes)}")
        print()
        
        results = await analyze_with_gemini(job_description, resumes)
        
        print("3. Results:")
        print("=" * 60)
        for candidate in results.get("candidates", []):
            print(f"\n📄 {candidate.get('name', 'Unknown')}")
            print(f"   Email: {candidate.get('email', 'Not provided')}")
            print(f"   Match Score: {candidate.get('score', 0)}%")
            print(f"   Reasons:")
            for reason in candidate.get('match_reasons', []):
                print(f"     • {reason}")
        
        print()
        print("=" * 60)
        print("✅ Test completed successfully!")
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("   Install: pip install google-cloud-aiplatform")
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    asyncio.run(test_gemini())


