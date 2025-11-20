# Verify Billing is Linked to Project

## The Issue
Billing account is "Active" but the **project** might not be linked to it.

## Critical Step: Link Project to Billing Account

### Method 1: Via Billing Console (Recommended)

1. **Go to Billing Projects:**
   https://console.cloud.google.com/billing/projects?project=multipurpose-chatbot

2. **Check if `multipurpose-chatbot` is listed:**
   - If you see it with a billing account → ✅ Linked
   - If you DON'T see it → ❌ Not linked

3. **If NOT linked, link it:**
   - Click **"LINK A BILLING ACCOUNT"** (top right)
   - Select your billing account: `017AB5-15CC76-2B51EB`
   - Click **"SET ACCOUNT"**

### Method 2: Via Project Settings

1. Go to: https://console.cloud.google.com/billing?project=multipurpose-chatbot
2. You should see your billing account listed
3. If it says "No billing account" → Click **"LINK BILLING ACCOUNT"**
4. Select: `017AB5-15CC76-2B51EB`
5. Click **"SET ACCOUNT"**

## Verify It's Linked

After linking, you should see:
- Project: `multipurpose-chatbot`
- Billing Account: `017AB5-15CC76-2B51EB`
- Status: Active

## Then Wait

After linking:
1. **Wait 10-15 minutes** for propagation
2. **Restart your backend server**
3. **Try again**

## Alternative: Use Your User Account (Temporary Workaround)

If service account is causing issues, use your personal account temporarily:

```bash
# This will authenticate with YOUR Google account
gcloud auth application-default login

# Then restart server
cd backend
uvicorn main:app --reload
```

This uses your account's permissions (which should have billing access).


