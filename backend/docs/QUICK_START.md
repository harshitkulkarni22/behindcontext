# Quick Start Guide - Get Your Google OAuth Credentials

## What You Need from Google Cloud

You need **2 things** from Google Cloud Console:

1. **Client ID** (looks like: `123456789-abc.apps.googleusercontent.com`)
2. **Client Secret** (a long string)

## Step-by-Step: Get Your Credentials (5 minutes)

### Step 1: Go to Google Cloud Console
Open: https://console.cloud.google.com/apis/credentials?project=multipurpose-chatbot

### Step 2: Create OAuth 2.0 Credentials

1. Click **"+ CREATE CREDENTIALS"** at the top
2. Select **"OAuth client ID"**

### Step 3: Configure OAuth Consent Screen (if prompted)

If this is your first time, you'll need to set up the consent screen:

1. **User Type**: Choose **"External"** (unless you have Google Workspace)
2. Click **"CREATE"**
3. Fill in:
   - **App name**: `Hire-X`
   - **User support email**: Your email
   - **Developer contact information**: Your email
4. Click **"SAVE AND CONTINUE"**
5. **Scopes**: Click **"ADD OR REMOVE SCOPES"**
   - Check: `email`, `profile`, `openid`
   - Click **"UPDATE"**
   - Click **"SAVE AND CONTINUE"**
6. **Test users**: Add your email address
   - Click **"ADD USERS"**
   - Enter your email
   - Click **"ADD"**
   - Click **"SAVE AND CONTINUE"**
7. Click **"BACK TO DASHBOARD"**

### Step 4: Create OAuth Client ID

1. **Application type**: Select **"Web application"**
2. **Name**: `Hire-X Web Client`
3. **Authorized JavaScript origins**:
   - Click **"+ ADD URI"**
   - Add: `http://localhost:4200`
   - Add: `http://localhost:4000`
4. **Authorized redirect URIs**:
   - Click **"+ ADD URI"**
   - Add: `http://localhost:8000/api/auth/google/callback`
5. Click **"CREATE"**

### Step 5: Copy Your Credentials

You'll see a popup with:
- **Your Client ID**: Copy this (looks like `123456789-abc.apps.googleusercontent.com`)
- **Your Client Secret**: Click "Show" and copy it

## Step 6: Add to Backend

1. Go to the `backend` folder
2. Create or edit `.env` file:

```bash
cd backend
nano .env
```

3. Add these lines (replace with YOUR actual values):

```env
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback
SECRET_KEY=your-random-secret-key-here
DATABASE_URL=sqlite:///./hirex.db
```

4. Save the file (Ctrl+X, then Y, then Enter)

## Step 7: Start the Backend

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

You should see: `Application startup complete.`

## That's It!

Now your login should work. Go to `http://localhost:4200` and click "Sign In".

## Troubleshooting

**"OAuth not configured" error:**
- Make sure `.env` file exists in `backend/` folder
- Check that `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set
- Restart the backend server after adding credentials

**"Redirect URI mismatch" error:**
- Make sure the redirect URI in Google Console exactly matches: `http://localhost:8000/api/auth/google/callback`
- No trailing slashes!

**Backend won't start:**
- Make sure you're in the `backend` folder
- Check that all dependencies are installed: `pip install -r requirements.txt`

