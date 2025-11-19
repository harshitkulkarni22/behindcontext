# 🔍 Debug: Redirecting Back to Login Page

If you're being redirected back to `/login` after Google authentication, follow these steps:

## Step 1: Check Browser Console

Open your browser's Developer Tools (F12) and check the Console tab. You should see logs like:

```
✅ Token received: ...
✅ Token stored in localStorage
✅ Token storage verified
🔄 Loading user info from backend...
✅ User loaded successfully: your@email.com
✅ All checks passed, redirecting to dashboard...
```

## Step 2: Check What's Failing

Look for error messages in the console:

### ❌ If you see: "No token received from authentication"
- The backend callback didn't send a token
- Check backend logs for errors
- Verify Google OAuth is configured correctly

### ❌ If you see: "Token stored but authentication check failed"
- Token was stored but `isAuthenticated()` returns false
- Check if token key matches: `hirex_token`

### ❌ If you see: "Error loading user" or "Failed to load user"
- The `/auth/me` endpoint is failing
- Check if backend is running on port 8000
- Check backend logs for errors
- Verify the token is valid

### ❌ If you see: "Not authenticated, redirecting to login" in dashboard
- Dashboard is checking authentication before token is loaded
- This should be fixed now with the improved timing

## Step 3: Check Backend Logs

Make sure your backend is running:
```bash
python3 -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Look for:
- Errors when calling `/api/auth/google/callback`
- Errors when calling `/api/auth/me`
- Database connection issues

## Step 4: Test the Flow Manually

1. **Check token storage:**
   - After Google login, check browser console
   - Open DevTools → Application → Local Storage → `http://localhost:4200`
   - Look for `hirex_token` - it should have a JWT token
   - Look for `hirex_user` - it should have user JSON

2. **Test `/auth/me` endpoint:**
   ```bash
   # Get your token from localStorage first
   curl -H "Authorization: Bearer YOUR_TOKEN_HERE" http://localhost:8000/api/auth/me
   ```
   This should return your user info.

## Step 5: Common Issues

### Issue: Backend not running
**Solution:** Start the backend server

### Issue: CORS error
**Solution:** Check backend CORS settings in `config.py`

### Issue: Database error
**Solution:** Check if SQLite database exists and is accessible

### Issue: Token expired or invalid
**Solution:** Try logging in again

## Step 6: Enable More Logging

The code now has extensive logging. Check:
- Browser console (F12)
- Backend terminal output
- Network tab in DevTools (check API calls)

## What Changed

I've improved:
1. ✅ Better error messages and logging
2. ✅ Token storage verification
3. ✅ User loading with proper error handling
4. ✅ Dashboard authentication check with delays
5. ✅ SSR compatibility (window checks)

## Still Not Working?

1. **Clear browser cache and localStorage:**
   - DevTools → Application → Clear storage → Clear site data
   - Or use incognito mode

2. **Check backend is accessible:**
   ```bash
   curl http://localhost:8000/api/health
   ```

3. **Verify Google OAuth redirect URI:**
   - Must be: `http://localhost:8000/api/auth/google/callback`
   - In Google Cloud Console → Credentials

4. **Check all environment variables:**
   ```bash
   cd backend
   python3 -c "from config import settings; print('Client ID:', settings.GOOGLE_CLIENT_ID[:30] + '...'); print('Redirect URI:', settings.GOOGLE_REDIRECT_URI)"
   ```

