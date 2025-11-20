# Fix Authentication Error

## Error Message
```
Your default credentials were not found. To set up Application Default Credentials...
```

## Quick Fix (Choose One)

### Option 1: Using gcloud CLI (Easiest)

```bash
# Authenticate
gcloud auth application-default login

# Set your project
gcloud config set project multipurpose-chatbot

# Verify
gcloud config get-value project
```

This will:
1. Open a browser window
2. Ask you to sign in with your Google account
3. Grant permissions
4. Save credentials locally

### Option 2: Using Service Account (For Production)

1. **Create a service account:**
   ```bash
   gcloud iam service-accounts create hirex-service \
     --display-name="Hire-X Service Account"
   ```

2. **Grant necessary permissions:**
   ```bash
   gcloud projects add-iam-policy-binding multipurpose-chatbot \
     --member="serviceAccount:hirex-service@multipurpose-chatbot.iam.gserviceaccount.com" \
     --role="roles/aiplatform.user"
   ```

3. **Create and download key:**
   ```bash
   gcloud iam service-accounts keys create ~/hirex-key.json \
     --iam-account=hirex-service@multipurpose-chatbot.iam.gserviceaccount.com
   ```

4. **Set environment variable:**
   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS="$HOME/hirex-key.json"
   ```

   Or add to your `.env` file (but don't commit it!):
   ```env
   GOOGLE_APPLICATION_CREDENTIALS=/path/to/hirex-key.json
   ```

### Option 3: Check Existing Credentials

```bash
# Check if credentials exist
ls -la ~/.config/gcloud/application_default_credentials.json

# If they exist but don't work, refresh them
gcloud auth application-default login --no-launch-browser
```

## Verify It Works

After setting up credentials, test:

```bash
cd backend
python3 -c "
from app.services.gemini_service import initialize_vertex_ai
initialize_vertex_ai()
print('✅ Authentication successful!')
"
```

## Common Issues

**"Permission denied"**
- Make sure you're using the correct Google account
- Check that the account has access to the project

**"Project not found"**
- Verify project ID: `gcloud config get-value project`
- Set it: `gcloud config set project multipurpose-chatbot`

**"API not enabled"**
- Enable it: `gcloud services enable aiplatform.googleapis.com`

## For Backend Server

If running the server, make sure credentials are set before starting:

```bash
# Set credentials
gcloud auth application-default login

# Then start server
uvicorn main:app --reload
```

Or with service account:

```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/key.json"
uvicorn main:app --reload
```


