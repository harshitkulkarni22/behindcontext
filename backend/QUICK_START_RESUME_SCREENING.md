# Quick Start: Resume Screening with Gemini 2.0 Flash

## ✅ Prerequisites Completed
- ✅ Vertex AI API enabled (`gcloud services enable aiplatform.googleapis.com`)

## 🚀 Setup Steps

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

This installs:
- `google-cloud-aiplatform` - For Vertex AI Gemini
- `PyPDF2` - For PDF parsing (optional)
- `python-docx` - For DOCX parsing (optional)
- All other backend dependencies

### 2. Authenticate with Google Cloud

**Option A: Using gcloud CLI (Recommended for development)**
```bash
gcloud auth application-default login
gcloud config set project multipurpose-chatbot
```

**Option B: Using Service Account (For production)**
```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account-key.json"
```

### 3. Test the Integration

```bash
# Test Gemini connection
python3 test_gemini.py

# Test complete resume screening flow
python3 test_resume_screening.py
```

### 4. Start the Backend Server

```bash
# From backend directory
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Or from project root
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

### 5. Start the Frontend

```bash
# From project root
npm start
# or
ng serve
```

## 📋 How to Use

1. **Login**: Go to `http://localhost:4200/login` and sign in with Google
2. **Dashboard**: You'll be redirected to the dashboard
3. **Enter Job Description**: Paste the job requirements in the text area
4. **Upload Resumes**: 
   - Click to upload or drag & drop resume files
   - Currently supports `.txt` files
   - For PDF/DOCX, convert to text first or we can add parsing later
5. **Analyze**: Click "Analyze Resumes with AI (Gemini 2.0)"
6. **View Results**: See ranked candidates with match scores and reasons

## 🧪 Testing

### Test with Sample Data

```bash
cd backend
python3 test_resume_screening.py
```

This will:
- Initialize Vertex AI
- Analyze 3 sample resumes against a job description
- Display ranked results with scores and match reasons

### Test via API

```bash
# Get auth token first (from login)
TOKEN="your-jwt-token"

curl -X POST http://localhost:8000/api/analyze \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "job_description": "Senior Software Engineer with 5+ years Python experience",
    "resumes": [
      {
        "filename": "resume1.txt",
        "content": "John Doe\nSoftware Engineer\n5 years Python experience..."
      }
    ]
  }'
```

## 🔧 Configuration

Edit `backend/.env` or `backend/app/core/config.py`:

```env
GCP_PROJECT_ID=multipurpose-chatbot
GEMINI_MODEL=gemini-2.0-flash-exp
```

## 📊 Expected Response Format

```json
{
  "candidates": [
    {
      "name": "John Doe",
      "email": "john.doe@example.com",
      "score": 85,
      "match_reasons": [
        "5+ years of Python experience matches requirement",
        "Strong FastAPI and AWS experience",
        "Relevant education and skills"
      ]
    }
  ]
}
```

## 🐛 Troubleshooting

**"Vertex AI is not available"**
- Install: `pip install google-cloud-aiplatform`

**"Permission denied"**
- Run: `gcloud auth application-default login`

**"Project not found"**
- Check `GCP_PROJECT_ID` in config matches your project

**"API not enabled"**
- You already enabled it! ✅
- If still errors, verify: `gcloud services list --enabled | grep aiplatform`

**Frontend can't read PDF files**
- Currently supports `.txt` files
- For PDFs, convert to text or we can add PDF parsing

## ✨ Features

- ✅ **Gemini 2.0 Flash** - Latest AI model for analysis
- ✅ **Smart Matching** - Analyzes skills, experience, education
- ✅ **Ranked Results** - Candidates sorted by match score
- ✅ **Detailed Reasons** - Explains why each candidate matches
- ✅ **Simple & Fast** - Clean Python code, quick responses

## 🎯 Next Steps

1. Test with real resumes (convert PDFs to text)
2. Fine-tune the prompt in `gemini_service.py` if needed
3. Add PDF/DOCX parsing for direct file uploads
4. Add more analysis features (skills extraction, etc.)

---

**You're all set!** 🎉 The resume screening system is fully functional and ready to use.


