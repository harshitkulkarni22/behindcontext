"""
Vertex AI Gemini 2.0 Flash service for resume analysis.
Simple and straightforward implementation.
"""
import json
import re
import os
from typing import List, Dict

try:
    import vertexai
    from vertexai.generative_models import GenerativeModel
    VERTEX_AI_AVAILABLE = True
except ImportError:
    VERTEX_AI_AVAILABLE = False

try:
    from app.core.config import settings
except ImportError:
    from app.core.config import settings


def initialize_vertex_ai():
    """Initialize Vertex AI with the project."""
    if not VERTEX_AI_AVAILABLE:
        raise ImportError("google-cloud-aiplatform is not installed. Run: pip install google-cloud-aiplatform")
    
    # Check for credentials - prioritize env var, then config, then check if file exists
    creds_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
    
    if not creds_path and settings.GOOGLE_APPLICATION_CREDENTIALS:
        creds_path = settings.GOOGLE_APPLICATION_CREDENTIALS
    
    # If we have a path, make sure it exists and set it
    if creds_path:
        if os.path.exists(creds_path):
            os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = creds_path
            # Only print in debug mode to avoid cluttering logs
            if settings.DEBUG:
                print(f"✅ Using credentials from: {creds_path}")
        else:
            print(f"⚠️  Credentials file not found: {creds_path}")
    else:
        # If no service account, try to use default credentials (user account)
        if not os.getenv("GOOGLE_APPLICATION_CREDENTIALS"):
            print("ℹ️  No service account configured, using default credentials")
    
    # Initialize Vertex AI
    vertexai.init(
        project=settings.GCP_PROJECT_ID,
        location="us-central1"
    )


async def analyze_with_gemini(job_description: str, resumes: List[Dict]) -> Dict:
    """
    Analyze resumes against job description using Gemini 2.0 Flash.
    
    Args:
        job_description: The job description with roles and responsibilities
        resumes: List of resume dictionaries with 'filename' and 'content'
    
    Returns:
        Dictionary with candidate analysis results
    """
    if not VERTEX_AI_AVAILABLE:
        raise Exception("Vertex AI is not available. Please install google-cloud-aiplatform")
    
    # Initialize Vertex AI
    initialize_vertex_ai()
    
    # Extract keywords from job description for detailed matching
    job_keywords = []
    # Simple keyword extraction (can be enhanced)
    job_lower = job_description.lower()
    common_tech_keywords = ['python', 'java', 'javascript', 'react', 'angular', 'node', 'aws', 'azure', 'docker', 
                           'kubernetes', 'sql', 'mongodb', 'postgresql', 'fastapi', 'django', 'flask', 'spring',
                           'machine learning', 'ai', 'tensorflow', 'pytorch', 'scikit-learn', 'git', 'ci/cd',
                           'rest api', 'graphql', 'microservices', 'agile', 'scrum', 'devops', 'linux', 'unix']
    
    for keyword in common_tech_keywords:
        if keyword in job_lower:
            job_keywords.append(keyword)
    
    # Build comprehensive, clear prompt for accurate analysis
    prompt_parts = [
        "You are an expert AI recruiter and resume screening specialist with deep knowledge of hiring best practices.",
        "Your task is to perform a DETAILED, KEYWORD-BY-KEYWORD analysis of each resume against the job description.",
        "",
        "═══════════════════════════════════════════════════════════════",
        "JOB DESCRIPTION & REQUIREMENTS (READ CAREFULLY):",
        "═══════════════════════════════════════════════════════════════",
        job_description,
        "",
        "KEY REQUIREMENTS TO MATCH:",
        "Analyze the job description above and identify ALL of the following:",
        "- Required skills, technologies, and tools",
        "- Years of experience needed",
        "- Education requirements",
        "- Certifications or licenses",
        "- Soft skills and competencies",
        "- Job responsibilities and duties",
        "- Industry or domain expertise",
        "",
        "═══════════════════════════════════════════════════════════════",
        "CANDIDATE RESUMES TO ANALYZE (READ FULL RESUME):",
        "═══════════════════════════════════════════════════════════════",
    ]
    
    # Add each resume with clear formatting
    for i, resume in enumerate(resumes, 1):
        filename = resume.get('filename', f'Resume_{i}')
        content = resume.get('content', '')
        # Limit content to avoid token limits (keep first 10000 chars for better analysis)
        content = content[:10000] if len(content) > 10000 else content
        
        prompt_parts.append(f"\n{'─' * 60}")
        prompt_parts.append(f"RESUME #{i}: {filename}")
        prompt_parts.append(f"{'─' * 60}")
        prompt_parts.append(content)
        prompt_parts.append("")
    
    prompt_parts.append("""
═══════════════════════════════════════════════════════════════
ANALYSIS INSTRUCTIONS:
═══════════════════════════════════════════════════════════════

For EACH resume, perform a comprehensive analysis:

1. EXTRACT CANDIDATE INFORMATION:
   - Name: Extract the full name from the resume header/contact section
   - Email: Extract the email address from contact information
   - If name/email not found, use "Unknown" or "Not provided"

2. CALCULATE MATCH SCORE (0-100):
   Use this precise scoring rubric with KEYWORD MATCHING emphasis:
   
   KEYWORD & SKILLS MATCH (45 points) - MOST IMPORTANT:
   - Match EVERY keyword from job description:
     * Exact keyword match: +3-5 points per keyword
     * Related/synonym match: +1-2 points per keyword
     * Missing critical keyword: -5-10 points per keyword
   - Calculate: (matched keywords / total keywords) × 45
   - Example: 8/10 keywords matched = 36 points
   - Critical skills (mentioned multiple times in JD) count double
   
   EXPERIENCE LEVEL (25 points):
   - Meets/exceeds required years: +20-25 points
   - Close to requirement (within 1-2 years): +12-18 points
   - Significantly below requirement: +5-12 points
   - No relevant experience: 0 points
   - Verify actual years worked, not just listed
   
   EDUCATION & QUALIFICATIONS (15 points):
   - Meets required education exactly: +12-15 points
   - Related/equivalent education: +8-12 points
   - Missing required education: +0-5 points
   - Certifications mentioned in JD: +2-3 points each
   
   JOB TITLE & ROLE FIT (10 points):
   - Exact or very similar role: +8-10 points
   - Related role with transferable skills: +5-8 points
   - Unrelated role: +0-3 points
   
   OVERALL QUALITY & DETAIL (5 points):
   - Well-structured, detailed resume: +4-5 points
   - Clear communication, good formatting: +2-3 points
   - Poor formatting/unclear/incomplete: +0-2 points

3. RANKING CRITERIA:
   - Rank candidates from HIGHEST to LOWEST match score
   - Scores should be distinct and reflect real differences
   - Use the full 0-100 scale appropriately:
     * 90-100: Exceptional match, exceeds requirements
     * 80-89: Strong match, meets all key requirements
     * 70-79: Good match, meets most requirements
     * 60-69: Moderate match, some gaps
     * 50-59: Weak match, significant gaps
     * 0-49: Poor match, major misalignment

4. MATCH REASONS (Minimum 4, Maximum 6):
   Provide SPECIFIC, ACTIONABLE reasons that explain the score:
   - Be concrete: mention specific skills, years of experience, technologies
   - Be balanced: include both strengths AND weaknesses
   - Be relevant: focus on job requirements, not generic statements
   - Format: Start with "+" for strengths, "-" for gaps/weaknesses
   
   Examples of GOOD reasons:
   ✅ "+ 5 years of Python experience matches the 5+ years requirement"
   ✅ "+ Strong background in FastAPI and REST API development"
   ✅ "- Missing AWS cloud experience mentioned in job requirements"
   ✅ "+ Bachelor's in Computer Science meets education requirement"
   
   Examples of BAD reasons (avoid):
   ❌ "Good candidate" (too vague)
   ❌ "Has relevant experience" (not specific)
   ❌ "Matches job description" (doesn't explain why)

5. KEYWORD MATCHING (CRITICAL):
   - Extract EVERY keyword, skill, technology, and requirement from the job description
   - For EACH keyword/requirement, check if it appears in the resume
   - Count exact matches, related terms, and synonyms
   - Calculate keyword match percentage: (matched keywords / total keywords) × 100
   - Example: If JD mentions "Python, FastAPI, AWS, Docker, Kubernetes" and resume has "Python, FastAPI, AWS" = 60% keyword match
   - Higher keyword match = higher score

6. DETAILED RESUME ANALYSIS:
   - Read the ENTIRE resume from top to bottom, including:
     * Header/Contact information
     * Professional summary/objective
     * Work experience (read each role in detail)
     * Education section
     * Skills section
     * Certifications
     * Projects and achievements
     * Any additional sections
   - Don't skip any section - every detail matters
   - Look for implicit skills (e.g., "built REST APIs" implies API development skills)
   - Check for related experience even if exact keywords aren't used

7. JOB DESCRIPTION UNDERSTANDING:
   - Understand the CONTEXT of each requirement, not just keywords
   - Example: "5+ years Python" means you need to verify actual years of Python experience
   - Example: "AWS experience" could mean EC2, S3, Lambda, etc. - check for any AWS services
   - Distinguish between "required" vs "preferred" qualifications
   - Understand the role level (junior, mid, senior) from the JD

═══════════════════════════════════════════════════════════════
OUTPUT FORMAT (STRICT JSON):
═══════════════════════════════════════════════════════════════

Return ONLY valid JSON. No markdown, no explanations, just JSON.

{
  "candidates": [
    {
      "name": "John Doe",
      "email": "john.doe@email.com",
      "score": 87,
      "match_reasons": [
        "+ 6 years of Python development experience exceeds the 5+ years requirement",
        "+ Strong expertise in FastAPI, Django, and Flask frameworks",
        "+ AWS Certified Solutions Architect with hands-on cloud experience",
        "+ Bachelor's degree in Computer Science matches education requirement",
        "- Limited experience with machine learning frameworks (mentioned in job requirements)",
        "+ Excellent problem-solving skills demonstrated through project portfolio"
      ]
    }
  ]
}

IMPORTANT RULES:
1. Return candidates in order from HIGHEST to LOWEST score
2. Ensure scores accurately reflect the ranking (higher score = better match)
3. Each candidate must have at least 4 match reasons
4. Match reasons must be specific and reference actual resume content
5. Scores should be integers between 0-100
6. Be strict but fair - don't inflate scores unnecessarily
7. If a resume is poorly formatted or hard to read, reflect that in the score

Now analyze all resumes and return the JSON response.
""")
    
    prompt = "\n".join(prompt_parts)
    
    try:
        # Use Gemini 2.0 Flash model
        model = GenerativeModel(settings.GEMINI_MODEL)
        
        # Generate response with optimized settings for accuracy
        response = model.generate_content(
            prompt,
            generation_config={
                "temperature": 0.1,  # Very low temperature for maximum accuracy and consistency
                "max_output_tokens": 8192,  # Increased for detailed analysis of multiple candidates
                "top_p": 0.9,  # Slightly lower for more focused responses
                "top_k": 32,  # Reduced for more deterministic outputs
            }
        )
        
        # Get response text
        response_text = response.text.strip()
        
        # Extract JSON from response (handle markdown code blocks)
        # Remove markdown code blocks if present
        if "```json" in response_text:
            response_text = re.sub(r'```json\s*', '', response_text)
            response_text = re.sub(r'```\s*$', '', response_text)
        elif "```" in response_text:
            response_text = re.sub(r'```\s*', '', response_text)
        
        # Find JSON object
        json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
        if json_match:
            result = json.loads(json_match.group())
            
            # Validate structure
            if "candidates" in result and isinstance(result["candidates"], list):
                # Ensure candidates are sorted by score (highest first)
                result["candidates"].sort(key=lambda x: x.get("score", 0), reverse=True)
                
                # Validate and normalize scores (ensure 0-100 range)
                for candidate in result["candidates"]:
                    score = candidate.get("score", 0)
                    # Clamp score to 0-100 range
                    candidate["score"] = max(0, min(100, int(score)))
                    
                    # Ensure match_reasons is a list with at least 3 items
                    if "match_reasons" not in candidate or not isinstance(candidate["match_reasons"], list):
                        candidate["match_reasons"] = ["Analysis completed"]
                    elif len(candidate["match_reasons"]) < 3:
                        # Pad with generic reasons if needed
                        while len(candidate["match_reasons"]) < 3:
                            candidate["match_reasons"].append("Additional review recommended")
                
                return result
            else:
                raise ValueError("Invalid response structure from Gemini")
        else:
            raise ValueError("No JSON found in response")
            
    except json.JSONDecodeError as e:
        # If JSON parsing fails, create a fallback response
        print(f"⚠️ JSON parsing error: {e}")
        print(f"Response text: {response_text[:500]}")
        
        return {
            "candidates": [
                {
                    "name": resume.get('filename', 'Unknown').replace('.pdf', '').replace('.doc', '').replace('.docx', '').replace('.txt', ''),
                    "email": "Not provided",
                    "score": 50,
                    "match_reasons": [
                        "Unable to parse AI response",
                        "Please review resume manually"
                    ]
                }
                for resume in resumes
            ]
        }
    except Exception as e:
        error_msg = str(e)
        print(f"❌ Gemini API error: {error_msg}")
        
        # Provide helpful error messages
        if "billing" in error_msg.lower() or "BILLING_DISABLED" in error_msg:
            raise Exception(
                f"Billing error: {error_msg}\n\n"
                "To fix:\n"
                "1. Verify billing is linked: https://console.cloud.google.com/billing/projects?project=multipurpose-chatbot\n"
                "2. Grant 'Vertex AI User' role to service account: https://console.cloud.google.com/iam-admin/iam?project=multipurpose-chatbot\n"
                "3. Wait 10-15 minutes for changes to propagate\n"
                "4. Restart your backend server"
            )
        
        raise Exception(f"Error analyzing resumes with Gemini: {error_msg}")

