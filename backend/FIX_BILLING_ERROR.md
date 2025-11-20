# Fix Billing Error - Step by Step

## The Problem
Even though billing shows as "Active", you're still getting:
```
403 This API method requires billing to be enabled
```

## Solution Checklist

### ✅ Step 1: Verify Billing is Linked to Project

1. Go to: https://console.cloud.google.com/billing?project=multipurpose-chatbot
2. Check if you see your billing account listed
3. If not, click **"Link a billing account"** and select your active billing account

### ✅ Step 2: Grant Service Account Permissions

Your service account needs **"Vertex AI User"** role:

1. Go to: https://console.cloud.google.com/iam-admin/iam?project=multipurpose-chatbot
2. Find: `hirex-service@multipurpose-chatbot.iam.gserviceaccount.com`
3. If it doesn't exist, you need to grant it permissions
4. Click **"GRANT ACCESS"** or the **pencil icon** (Edit)
5. Add role: **"Vertex AI User"** (search for it)
6. Click **"SAVE"**

### ✅ Step 3: Enable Vertex AI API

1. Go to: https://console.cloud.google.com/apis/library/aiplatform.googleapis.com?project=multipurpose-chatbot
2. Click **"ENABLE"** if it's not already enabled
3. Wait for it to enable (usually 1-2 minutes)

### ✅ Step 4: Wait for Propagation

After making changes:
- **Wait 10-15 minutes** for all changes to propagate
- This is important! Google's systems need time to sync

### ✅ Step 5: Restart Backend Server

```bash
# Stop server (Ctrl+C)
cd backend
uvicorn main:app --reload
```

## Quick Verification

Check if billing is properly linked:

1. Go to: https://console.cloud.google.com/billing/projects?project=multipurpose-chatbot
2. You should see `multipurpose-chatbot` with a billing account linked
3. Status should be "Active"

## Alternative: Use Your User Account

If service account permissions are complex, you can temporarily use your user credentials:

```bash
# This will use your personal Google account
gcloud auth application-default login
```

Then restart the server. This uses your account's permissions instead of the service account.

## Still Not Working?

1. **Double-check billing link:**
   - https://console.cloud.google.com/billing/projects?project=multipurpose-chatbot
   - Make sure `multipurpose-chatbot` shows with billing account

2. **Check API status:**
   - https://console.cloud.google.com/apis/dashboard?project=multipurpose-chatbot
   - Look for "Vertex AI API" - should be enabled

3. **Wait longer:**
   - Sometimes takes 15-20 minutes for everything to sync

4. **Try using your user account:**
   ```bash
   gcloud auth application-default login
   ```
   Then restart server


