# 🚨 URGENT: Fix redirect_uri_mismatch Error

## The Error
```
Error 400: redirect_uri_mismatch
```

This means Google Cloud Console doesn't have the exact redirect URI your backend is sending.

## ⚡ Quick Fix (2 minutes)

### Step 1: Check What Your Backend Is Sending
Run this command to see the exact redirect URI:
```bash
cd backend
python3 -c "from config import settings; print('Redirect URI:', settings.GOOGLE_REDIRECT_URI)"
```

It should show: `http://localhost:8000/api/auth/google/callback`

### Step 2: Update Google Cloud Console

1. **Go to Google Cloud Console:**
   - https://console.cloud.google.com/
   - Select project: **multipurpose-chatbot**

2. **Navigate to Credentials:**
   - Click: **APIs & Services** → **Credentials**
   - Find your **OAuth 2.0 Client ID**

3. **Edit the Client ID:**
   - Click the **Edit** button (pencil icon ✏️)

4. **Update Authorized Redirect URIs:**
   - Scroll to **Authorized redirect URIs**
   - **DELETE** any existing ones that don't match
   - **ADD** this EXACT URI:
     ```
     http://localhost:8000/api/auth/google/callback
     ```
   - ⚠️ **CRITICAL - Must be EXACT:**
     - ✅ `http://` (NOT `https://`)
     - ✅ `localhost` (NOT `127.0.0.1`)
     - ✅ Port `8000` (NOT `4200`)
     - ✅ Path: `/api/auth/google/callback`
     - ❌ NO trailing slash
     - ❌ NO extra spaces
     - ❌ NO quotes

5. **Save:**
   - Click **SAVE** at the bottom
   - Wait 1-2 minutes for changes to propagate

### Step 3: Test Again

1. Clear browser cache (or use incognito)
2. Go to: http://localhost:4200/login
3. Click "Sign in with Google"
4. Should work now! ✅

## 🔍 Verify It's Correct

After saving, your "Authorized redirect URIs" should show EXACTLY:
```
http://localhost:8000/api/auth/google/callback
```

## ❌ Common Mistakes

| ❌ Wrong | ✅ Correct |
|----------|------------|
| `http://localhost:4200/api/auth/google/callback` | `http://localhost:8000/api/auth/google/callback` |
| `http://localhost:8000/api/auth/google/callback/` | `http://localhost:8000/api/auth/google/callback` |
| `https://localhost:8000/api/auth/google/callback` | `http://localhost:8000/api/auth/google/callback` |
| `http://127.0.0.1:8000/api/auth/google/callback` | `http://localhost:8000/api/auth/google/callback` |

## 🆘 Still Not Working?

1. **Double-check the URI** - Copy it character by character
2. **Wait 2-3 minutes** - Google's changes take time to propagate
3. **Clear browser cache** - Old errors might be cached
4. **Check backend logs** - Make sure backend is running
5. **Try incognito mode** - Rules out browser cache issues

## 📞 Need More Help?

Check the backend terminal output when you click "Sign in with Google" - it will show what redirect URI is being sent.

