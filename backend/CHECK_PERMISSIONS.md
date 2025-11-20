# Check Service Account Permissions

## Your Service Account
- **Email**: `hirex-service@multipurpose-chatbot.iam.gserviceaccount.com`
- **Project**: `multipurpose-chatbot`
- **Billing**: ✅ Active

## Required Permissions

Your service account needs the **"Vertex AI User"** role to use Gemini.

## Quick Fix

### Option 1: Grant Permission via Console

1. Go to: https://console.cloud.google.com/iam-admin/iam?project=multipurpose-chatbot
2. Find: `hirex-service@multipurpose-chatbot.iam.gserviceaccount.com`
3. Click the **pencil icon** (Edit)
4. Click **"+ ADD ANOTHER ROLE"**
5. Search for and select: **"Vertex AI User"**
6. Click **"SAVE"**

### Option 2: Wait a Few Minutes

If you just enabled billing, wait 5-10 minutes for it to propagate, then:
1. Restart your backend server
2. Try again

### Option 3: Verify API is Enabled

Make sure Vertex AI API is enabled:
1. Go to: https://console.cloud.google.com/apis/library/aiplatform.googleapis.com?project=multipurpose-chatbot
2. Click **"ENABLE"** if not already enabled

## Test After Fixing

```bash
cd backend
python3 test_auth.py
```

If it works, restart your server and try resume screening again!


