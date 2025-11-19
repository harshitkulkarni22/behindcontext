# 🔧 Fix Redirect URI Issue

## The Problem
You're being redirected back to the login page because the redirect URI in Google Cloud Console doesn't match what your backend expects.

## ✅ The Correct Redirect URI

Your backend expects:
```
http://localhost:8000/api/auth/google/callback
```

## 📝 Steps to Fix

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Select project: **multipurpose-chatbot**

2. **Navigate to Credentials**
   - Go to: **APIs & Services** → **Credentials**
   - Find your OAuth 2.0 Client ID (the one you're using)

3. **Edit the Client ID**
   - Click the **Edit** button (pencil icon)

4. **Add/Update Authorized Redirect URIs**
   - Under **Authorized redirect URIs**, add:
   ```
   http://localhost:8000/api/auth/google/callback
   ```
   - ⚠️ **IMPORTANT**: 
     - Must be `http://` (NOT `https://`)
     - Must be port `8000` (backend port, NOT `4200`)
     - Must be `/api/auth/google/callback` (exact path)
     - NO trailing slash

5. **Save**
   - Click **Save** at the bottom

## ❌ Common Mistakes

| Wrong | Correct |
|-------|---------|
| `http://localhost:4200/api/auth/google/callback` | `http://localhost:8000/api/auth/google/callback` |
| `http://localhost:8000/api/auth/google/callback/` | `http://localhost:8000/api/auth/google/callback` |
| `https://localhost:8000/api/auth/google/callback` | `http://localhost:8000/api/auth/google/callback` |

## 🧪 Verify It's Fixed

After updating, wait 1-2 minutes for changes to propagate, then:

1. Make sure backend is running:
   ```bash
   python3 -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
   ```

2. Go to: http://localhost:4200/login

3. Click "Sign in with Google"

4. You should now be redirected to `/dashboard` instead of back to login!

## 🔍 If Still Not Working

Check the browser console (F12) and backend terminal for error messages. The backend will show what went wrong.

