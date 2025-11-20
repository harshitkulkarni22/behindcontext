# Authentication Guide - Fix "Default credentials not found"

## The Problem
```
Error: Your default credentials were not found
```

This means Google Cloud doesn't know who you are. You need to authenticate.

## Solution Options

### Option 1: Use Service Account Key (Recommended - No gcloud needed)

**Step 1: Create Service Account in Google Cloud Console**

1. Go to: https://console.cloud.google.com/iam-admin/serviceaccounts?project=multipurpose-chatbot
2. Click **"+ CREATE SERVICE ACCOUNT"**
3. Fill in:
   - **Name**: `hirex-service`
   - **Description**: `Service account for Hire-X resume screening`
4. Click **"CREATE AND CONTINUE"**

**Step 2: Grant Permissions**

1. In "Grant this service account access to project":
   - Select role: **"Vertex AI User"** (search for "Vertex AI")
   - Or use: **"AI Platform Developer"**
2. Click **"CONTINUE"**
3. Click **"DONE"**

**Step 3: Create and Download Key**

1. Click on the service account you just created
2. Go to **"KEYS"** tab
3. Click **"ADD KEY"** → **"Create new key"**
4. Choose **JSON** format
5. Click **"CREATE"** - This downloads a JSON file

**Step 4: Use the Key**

Save the downloaded JSON file somewhere safe (e.g., `~/hirex-key.json`)

Then set the environment variable:

```bash
export GOOGLE_APPLICATION_CREDENTIALS="$HOME/hirex-key.json"
```

Or add to your `.env` file in the backend directory:
```env
GOOGLE_APPLICATION_CREDENTIALS=/Users/harshitkulkarni/hirex-key.json
```

**Step 5: Test**

```bash
cd backend
python3 -c "from app.services.gemini_service import initialize_vertex_ai; initialize_vertex_ai(); print('✅ Works!')"
```

### Option 2: Install gcloud CLI (Alternative)

If you prefer using gcloud CLI:

**Install gcloud:**
- Mac: `brew install google-cloud-sdk`
- Or download from: https://cloud.google.com/sdk/docs/install

**Then authenticate:**
```bash
gcloud auth application-default login
gcloud config set project multipurpose-chatbot
```

## Quick Test Script

Create a file `test_auth.py`:

```python
import os
from app.services.gemini_service import initialize_vertex_ai

print("Testing authentication...")
print(f"GOOGLE_APPLICATION_CREDENTIALS: {os.getenv('GOOGLE_APPLICATION_CREDENTIALS', 'Not set')}")

try:
    initialize_vertex_ai()
    print("✅ Authentication successful!")
except Exception as e:
    print(f"❌ Error: {e}")
    print("\nTo fix:")
    print("1. Create service account in Google Cloud Console")
    print("2. Download JSON key")
    print("3. Set: export GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json")
```

Run: `python3 test_auth.py`

## For Your Backend Server

**Option A: Environment Variable (Temporary)**
```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/your-key.json"
uvicorn main:app --reload
```

**Option B: Add to .env file (Persistent)**
Add this line to `backend/.env`:
```env
GOOGLE_APPLICATION_CREDENTIALS=/Users/harshitkulkarni/hirex-key.json
```

Then the backend will automatically use it.

## Security Note

⚠️ **Never commit the service account key file to git!**

Make sure `.gitignore` includes:
```
*.json
hirex-key.json
service-account*.json
```

## Summary

1. ✅ Create service account in Google Cloud Console
2. ✅ Grant "Vertex AI User" role
3. ✅ Download JSON key file
4. ✅ Set `GOOGLE_APPLICATION_CREDENTIALS` environment variable
5. ✅ Test with the script above
6. ✅ Start your backend server

That's it! Your resume screening will work. 🎉


