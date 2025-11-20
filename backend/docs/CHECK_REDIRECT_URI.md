# Fix: Redirect URI Mismatch

If you're being redirected back to the login page after Google authentication, it's likely a **redirect URI mismatch** in Google Cloud Console.

## The Correct Redirect URI

Your backend expects this redirect URI:
```
http://localhost:8000/api/auth/google/callback
```

## How to Fix in Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project: **multipurpose-chatbot**
3. Navigate to: **APIs & Services** → **Credentials**
4. Find your OAuth 2.0 Client ID (the one with Client ID ending in `.apps.googleusercontent.com`)
5. Click **Edit** (pencil icon)
6. Under **Authorized redirect URIs**, make sure you have EXACTLY:
   ```
   http://localhost:8000/api/auth/google/callback
   ```
7. **Important**: 
   - No trailing slash
   - Must be `http://` (not `https://`)
   - Must be port `8000` (backend port, not frontend port 4200)
   - Must be `/api/auth/google/callback` (the backend endpoint)

8. Click **Save**

## Common Mistakes

❌ **Wrong**: `http://localhost:4200/api/auth/google/callback` (frontend port)
✅ **Correct**: `http://localhost:8000/api/auth/google/callback` (backend port)

❌ **Wrong**: `http://localhost:8000/api/auth/google/callback/` (trailing slash)
✅ **Correct**: `http://localhost:8000/api/auth/google/callback` (no trailing slash)

❌ **Wrong**: `https://localhost:8000/api/auth/google/callback` (https)
✅ **Correct**: `http://localhost:8000/api/auth/google/callback` (http)

## Verify Your Current Settings

Run this command to check what redirect URI your backend is using:

```bash
cd backend
python3 -c "from config import settings; print('Redirect URI:', settings.GOOGLE_REDIRECT_URI)"
```

It should print: `Redirect URI: http://localhost:8000/api/auth/google/callback`

## Test the Flow

1. Make sure backend is running: `python3 -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000`
2. Go to: http://localhost:4200/login
3. Click "Sign in with Google"
4. After Google authentication, you should be redirected to: `http://localhost:4200/auth/callback?token=...`
5. Then automatically to: `http://localhost:4200/dashboard`

If you still get redirected to login, check the browser console and backend logs for error messages.

