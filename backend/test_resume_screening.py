#!/usr/bin/env python3
"""
Test the complete resume screening flow.
Run: python3 test_resume_screening.py
"""
import asyncio
import sys
from pathlib import Path

# Add backend to path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from app.services.gemini_service import analyze_with_gemini, initialize_vertex_ai
from app.core.config import settings


async def test_complete_flow():
    """Test the complete resume screening flow."""
    print("=" * 70)
    print("🧪 Testing Complete Resume Screening Flow")
    print("=" * 70)
    print()
    
    # Sample job description
    job_description = """
    Senior Software Engineer Position
    
    Requirements:
    - 5+ years of experience in Python development
    - Strong knowledge of FastAPI or Django frameworks
    - Experience with cloud platforms (AWS, GCP, or Azure)
    - Understanding of RESTful API design
    - Experience with databases (PostgreSQL, MySQL)
    - Strong problem-solving and debugging skills
    - Bachelor's degree in Computer Science or related field
    - Good communication skills
    """
    
    # Sample resumes
    resumes = [
        {
            "filename": "john_doe_resume.txt",
            "content": """
            John Doe
            Email: john.doe@example.com
            Phone: (555) 123-4567
            
            PROFESSIONAL EXPERIENCE
            
            Senior Software Engineer | Tech Corp | 2019 - Present
            - Developed and maintained Python-based microservices using FastAPI
            - Designed and implemented RESTful APIs serving 1M+ requests daily
            - Deployed applications on AWS (EC2, Lambda, RDS)
            - Worked with PostgreSQL and MySQL databases
            - Collaborated with cross-functional teams in agile environment
            - Reduced API response time by 40% through optimization
            
            Software Engineer | Startup Inc | 2017 - 2019
            - Built web applications using Django framework
            - Implemented database schemas and optimized queries
            - Participated in code reviews and mentoring junior developers
            
            EDUCATION
            Bachelor of Science in Computer Science
            State University | 2013 - 2017
            
            SKILLS
            Python, FastAPI, Django, AWS, PostgreSQL, MySQL, Git, Docker
            """
        },
        {
            "filename": "jane_smith_resume.txt",
            "content": """
            Jane Smith
            Email: jane.smith@example.com
            Phone: (555) 987-6543
            
            PROFESSIONAL EXPERIENCE
            
            Junior Developer | Web Solutions | 2022 - Present
            - Developed frontend applications using React and JavaScript
            - Some experience with Python for scripting
            - Basic knowledge of HTML, CSS, and JavaScript
            - Worked on small web projects
            
            EDUCATION
            Associate Degree in Web Development
            Community College | 2020 - 2022
            
            SKILLS
            JavaScript, React, HTML, CSS, Basic Python
            """
        },
        {
            "filename": "mike_johnson_resume.txt",
            "content": """
            Mike Johnson
            Email: mike.johnson@example.com
            Phone: (555) 456-7890
            
            PROFESSIONAL EXPERIENCE
            
            Software Engineer | Cloud Systems | 2018 - Present
            - 6 years of Python development experience
            - Expert in FastAPI and Flask frameworks
            - Extensive AWS and GCP cloud experience
            - Designed scalable database architectures
            - Led team of 5 developers
            - Master's degree in Software Engineering
            
            EDUCATION
            Master of Science in Software Engineering
            Tech University | 2016 - 2018
            
            Bachelor of Science in Computer Science
            Tech University | 2012 - 2016
            
            SKILLS
            Python, FastAPI, Flask, AWS, GCP, PostgreSQL, MongoDB, Docker, Kubernetes
            """
        }
    ]
    
    try:
        print("1️⃣  Initializing Vertex AI...")
        initialize_vertex_ai()
        print("   ✅ Vertex AI initialized")
        print()
        
        print("2️⃣  Analyzing resumes...")
        print(f"   Job: Senior Software Engineer")
        print(f"   Resumes: {len(resumes)}")
        print()
        
        results = await analyze_with_gemini(job_description, resumes)
        
        print("3️⃣  Results:")
        print("=" * 70)
        
        # Sort by score (highest first)
        candidates = results.get("candidates", [])
        candidates.sort(key=lambda x: x.get("score", 0), reverse=True)
        
        for i, candidate in enumerate(candidates, 1):
            print(f"\n📄 Candidate #{i}: {candidate.get('name', 'Unknown')}")
            print(f"   📧 Email: {candidate.get('email', 'Not provided')}")
            print(f"   ⭐ Match Score: {candidate.get('score', 0)}%")
            print(f"   📋 Match Reasons:")
            for reason in candidate.get('match_reasons', []):
                print(f"      • {reason}")
        
        print()
        print("=" * 70)
        print("✅ Resume screening test completed successfully!")
        print()
        print("💡 The system is ready to use!")
        print("   - Start the backend: uvicorn main:app --reload")
        print("   - Use the dashboard to upload real resumes")
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("   Install: pip install google-cloud-aiplatform")
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    asyncio.run(test_complete_flow())


