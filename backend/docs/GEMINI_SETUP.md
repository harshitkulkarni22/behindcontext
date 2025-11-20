# Gemini 2.0 Flash Setup Guide

## Quick Setup

### 1. Install Dependencies

```bash
cd backend
pip install google-cloud-aiplatform
```

Or install all requirements:
```bash
pip install -r requirements.txt
```

### 2. Set Up Google Cloud Authentication

You need to authenticate with Google Cloud to use Vertex AI.

**Option A: Using Service Account (Recommended for production)**

1. Create a service account in Google Cloud Console
2. Download the JSON key file
3. Set environment variable:
   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS="/path/to/your/service-account-key.json"
   ```

**Option B: Using gcloud CLI (For development)**

```bash
# Install gcloud CLI if not installed
# Then authenticate:
gcloud auth application-default login

# Set your project:
gcloud config set project multipurpose-chatbot
```

### 3. Enable Vertex AI API

Make sure Vertex AI API is enabled in your Google Cloud project:

```bash
gcloud services enable aiplatform.googleapis.com
```

Or enable it in the console:
- Go to: https://console.cloud.google.com/apis/library/aiplatform.googleapis.com
- Click "Enable"

### 4. Verify Setup

Test that everything works:

```bash
cd backend
python3 -c "from app.services.gemini_service import initialize_vertex_ai; initialize_vertex_ai(); print('✅ Vertex AI initialized successfully')"
```

## Configuration

The Gemini model is configured in `app/core/config.py`:

- `GCP_PROJECT_ID`: Your Google Cloud project ID (default: "multipurpose-chatbot")
- `GEMINI_MODEL`: Model name (default: "gemini-2.0-flash-exp")

You can override these in your `.env` file:

```env
GCP_PROJECT_ID=multipurpose-chatbot
GEMINI_MODEL=gemini-2.0-flash-exp
```

## Usage

The service is automatically used when you call the `/api/analyze` endpoint:

```bash
POST http://localhost:8000/api/analyze
Authorization: Bearer <your-token>
Content-Type: application/json

{
  "job_description": "Senior Software Engineer...",
  "resumes": [
    {
      "filename": "resume1.pdf",
      "content": "John Doe\nSoftware Engineer..."
    }
  ]
}
```

## Troubleshooting

**Error: "Vertex AI is not available"**
- Install: `pip install google-cloud-aiplatform`

**Error: "Permission denied" or "Authentication failed"**
- Make sure `GOOGLE_APPLICATION_CREDENTIALS` is set correctly
- Or run `gcloud auth application-default login`

**Error: "API not enabled"**
- Enable Vertex AI API in Google Cloud Console
- Or run: `gcloud services enable aiplatform.googleapis.com`

**Error: "Project not found"**
- Check that `GCP_PROJECT_ID` matches your actual project ID
- Verify you have access to the project

## Model Information

- **Model**: Gemini 2.0 Flash Experimental
- **Location**: us-central1
- **Max tokens**: 2048 output tokens
- **Temperature**: 0.3 (for consistent results)


