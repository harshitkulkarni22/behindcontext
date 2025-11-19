"""
Vertex AI Gemini 2.0 service for resume analysis.
"""
import vertexai
from vertexai.generative_models import GenerativeModel
from typing import List, Dict
from .config import settings


def initialize_vertex_ai():
    """Initialize Vertex AI with the project."""
    vertexai.init(project=settings.GCP_PROJECT_ID, location="us-central1")


async def analyze_with_gemini(job_description: str, resumes: List[Dict]) -> Dict:
    """
    Analyze resumes against job description using Gemini 2.0.
    
    Args:
        job_description: The job description with roles and responsibilities
        resumes: List of resume dictionaries with 'filename' and 'content'
    
    Returns:
        Dictionary with candidate analysis results
    """
    initialize_vertex_ai()
    
    # Prepare the prompt
    prompt = f"""You are an AI assistant helping to screen resumes for a job position.

Job Description:
{job_description}

Resumes to analyze:
"""
    
    for i, resume in enumerate(resumes, 1):
        prompt += f"\n--- Resume {i}: {resume.get('filename', 'Unknown')} ---\n"
        prompt += resume.get('content', '')[:5000]  # Limit content length
        prompt += "\n"
    
    prompt += """
Please analyze each resume and provide:
1. Candidate name (if available in resume)
2. Email (if available)
3. Match score (0-100) based on how well they match the job requirements
4. Specific reasons why they match or don't match

Return the results as a JSON object with this structure:
{
  "candidates": [
    {
      "name": "Candidate Name",
      "email": "email@example.com",
      "score": 85,
      "match_reasons": [
        "Reason 1",
        "Reason 2",
        "Reason 3"
      ]
    }
  ]
}

Focus on:
- Relevant skills and experience
- Education requirements
- Years of experience
- Specific qualifications mentioned in job description
- Cultural fit indicators

Be thorough but concise in your analysis.
"""
    
    try:
        # Use Gemini 2.0 Flash model
        model = GenerativeModel(settings.GEMINI_MODEL)
        
        # Generate response
        response = model.generate_content(prompt)
        
        # Parse the response
        response_text = response.text
        
        # Extract JSON from response (handle markdown code blocks)
        import json
        import re
        
        # Try to find JSON in the response
        json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
        if json_match:
            result = json.loads(json_match.group())
            return result
        else:
            # Fallback: try to parse the entire response
            result = json.loads(response_text)
            return result
            
    except json.JSONDecodeError as e:
        # If JSON parsing fails, create a structured response from text
        return {
            "candidates": [
                {
                    "name": resume.get('filename', 'Unknown').replace('.pdf', '').replace('.doc', '').replace('.docx', '').replace('.txt', ''),
                    "email": "Not provided",
                    "score": 50,
                    "match_reasons": [
                        "Analysis completed but response format was unexpected",
                        "Please review the resume manually"
                    ]
                }
                for resume in resumes
            ]
        }
    except Exception as e:
        raise Exception(f"Error calling Gemini API: {str(e)}")

