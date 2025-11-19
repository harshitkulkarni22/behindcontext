# Google OAuth2 Setup Guide for Hire-X

This guide will help you set up Google OAuth2 SSO for Hire-X authentication.

## Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown at the top
3. Click **"New Project"**
4. Enter project name: `Hire-X` (or your preferred name)
5. Click **"Create"**

## Step 2: Enable Google+ API

1. In the Google Cloud Console, go to **"APIs & Services"** > **"Library"**
2. Search for **"Google+ API"** or **"Google Identity"**
3. Click on **"Google+ API"** and click **"Enable"**
4. Alternatively, enable **"Google Identity Services API"** (newer)

## Step 3: Create OAuth 2.0 Credentials

1. Go to **"APIs & Services"** > **"Credentials"**
2. Click **"+ CREATE CREDENTIALS"** at the top
3. Select **"OAuth client ID"**
4. If prompted, configure the OAuth consent screen first:
   - Choose **"External"** (unless you have a Google Workspace)
   - Fill in the required information:
     - **App name**: Hire-X
     - **User support email**: Your email
     - **Developer contact information**: Your email
   - Click **"Save and Continue"**
   - Add scopes: `email`, `profile`, `openid`
   - Click **"Save and Continue"**
   - Add test users (your email) if in testing mode
   - Click **"Save and Continue"**
   - Review and click **"Back to Dashboard"**

5. Now create the OAuth client:
   - **Application type**: Web application
   - **Name**: Hire-X Web Client
   - **Authorized JavaScript origins**:
     - `http://localhost:4200`
     - `http://localhost:4000`
     - `http://127.0.0.1:4200`
     - `http://127.0.0.1:4000`
     - Add your production domain when ready
   - **Authorized redirect URIs**:
     - `http://localhost:8000/api/auth/google/callback`
     - Add your production callback URL when ready
   - Click **"Create"**

6. **Copy your credentials:**
   - **Client ID**: Copy this (looks like: `123456789-abc.apps.googleusercontent.com`)
   - **Client Secret**: Copy this (click "Show" if needed)

## Step 4: Configure Environment Variables

1. Create or update the `.env` file in the `backend` directory:

```env
# Google OAuth2 Credentials
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here

# Optional: Customize redirect URI
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback

# Other settings
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///./hirex.db
ACCESS_TOKEN_EXPIRE_MINUTES=1440
```

2. Replace `your-client-id-here` and `your-client-secret-here` with your actual credentials from Step 3.

## Step 5: Test the Setup

1. Start your backend server:
```bash
cd backend
python -m uvicorn main:app --reload
```

2. Test the Google OAuth URL endpoint:
```bash
curl http://localhost:8000/api/auth/google/url
```

You should get a response with an `auth_url` that you can use to test Google login.

## Frontend Integration

For your Angular frontend, you'll need to:

1. Install Google Sign-In library or use Google Identity Services
2. Call `/api/auth/google/verify` with the Google ID token
3. Store the returned JWT token for authenticated requests

### Example Frontend Flow:

```typescript
// After user signs in with Google, get the ID token
const idToken = googleUser.getAuthResponse().id_token;

// Send to your backend
const response = await fetch('http://localhost:8000/api/auth/google/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ token: idToken })
});

const { access_token } = await response.json();
// Store access_token and use for authenticated requests
```

## Production Deployment

When deploying to production:

1. Update **Authorized JavaScript origins** in Google Cloud Console:
   - Add your production domain (e.g., `https://hire-x.com`)

2. Update **Authorized redirect URIs**:
   - Add your production callback URL (e.g., `https://api.hire-x.com/api/auth/google/callback`)

3. Update `.env` file with production values:
   ```env
   GOOGLE_REDIRECT_URI=https://api.hire-x.com/api/auth/google/callback
   CORS_ORIGINS=https://hire-x.com,https://www.hire-x.com
   ```

4. Make sure your OAuth consent screen is published (not in testing mode) for public use.

## Troubleshooting

### "Invalid client" error
- Check that `GOOGLE_CLIENT_ID` matches exactly what's in Google Cloud Console
- Ensure the redirect URI matches exactly in both `.env` and Google Cloud Console

### "Redirect URI mismatch" error
- The redirect URI in your request must exactly match one of the authorized redirect URIs in Google Cloud Console
- Check for trailing slashes, http vs https, etc.

### Token verification fails
- Ensure Google+ API or Google Identity Services API is enabled
- Check that the token hasn't expired
- Verify the client ID matches

## Security Notes

- Never commit your `.env` file to version control
- Keep your `GOOGLE_CLIENT_SECRET` secure
- Use HTTPS in production
- Regularly rotate your secrets
- Monitor OAuth usage in Google Cloud Console

