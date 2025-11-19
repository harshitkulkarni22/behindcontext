# 🚨 EXACT FIX: redirect_uri_mismatch Error

## The Error
```
Error 400: redirect_uri_mismatch
```

This means the redirect URI in Google Cloud Console **doesn't exactly match** what your backend is sending.

## ✅ The EXACT Redirect URI You Need

Your backend is sending this redirect URI to Google:
```
http://localhost:8000/api/auth/google/callback
```

## 📝 Step-by-Step Fix

### 1. Open Google Cloud Console
- Go to: https://console.cloud.google.com/
- Select project: **multipurpose-chatbot**

### 2. Navigate to Credentials
- Click: **APIs & Services** → **Credentials**
- Find your **OAuth 2.0 Client ID** (the one with your Client ID)

### 3. Edit the Client ID
- Click the **Edit** button (pencil icon ✏️)

### 4. Check "Authorized redirect URIs"
- Scroll down to **Authorized redirect URIs**
- **DELETE** any existing redirect URIs that don't match
- **ADD** this EXACT URI (copy-paste it):
  ```
  http://localhost:8000/api/auth/google/callback
  ```

### 5. Critical Details
- ✅ Must be `http://` (NOT `https://`)
- ✅ Must be `localhost` (NOT `127.0.0.1`)
- ✅ Must be port `8000` (NOT `4200`)
- ✅ Must be `/api/auth/google/callback` (exact path)
- ❌ NO trailing slash
- ❌ NO extra spaces

### 6. Save
- Click **SAVE** at the bottom
- Wait 1-2 minutes for changes to propagate

## 🧪 Verify It's Correct

After saving, the "Authorized redirect URIs" section should show:
```
http://localhost:8000/api/auth/google/callback
```

## 🔄 Test Again

1. Make sure backend is running:
   ```bash
   python3 -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
   ```

2. Go to: http://localhost:4200/login

3. Click "Sign in with Google"

4. The error should be gone! ✅

## ❓ Still Not Working?

1. **Double-check the URI** - Copy it exactly from above, no variations
2. **Check for typos** - Even one character wrong will fail
3. **Wait 2-3 minutes** - Google's changes can take a moment to propagate
4. **Clear browser cache** - Sometimes browsers cache OAuth errors
5. **Check backend logs** - Look for what redirect_uri is being sent

## 🔍 Debug: See What Backend Is Sending

Run this to see exactly what your backend is sending:
```bash
cd backend
python3 -c "from google_oauth import get_google_oauth_url; import urllib.parse; url = get_google_oauth_url(); parsed = urllib.parse.urlparse(url); params = urllib.parse.parse_qs(parsed.query); print('Redirect URI being sent:', params['redirect_uri'][0])"
```

This should print: `Redirect URI being sent: http://localhost:8000/api/auth/google/callback`

Make sure this EXACT value is in Google Cloud Console!

