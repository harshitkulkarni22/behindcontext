# What I Need From You - Google Cloud Credentials

## Simple Answer: Just 2 Things!

I need you to give me:

1. **Client ID** - A string that looks like: `123456789-abcxyz.apps.googleusercontent.com`
2. **Client Secret** - A long random string

## Where to Get Them (2 minutes)

### Option 1: If You Already Have Them
- Go to: https://console.cloud.google.com/apis/credentials?project=multipurpose-chatbot
- Find your OAuth 2.0 Client ID
- Click on it to see the Client ID and Client Secret

### Option 2: Create New Ones (5 minutes)

1. **Go to Google Cloud Console:**
   ```
   https://console.cloud.google.com/apis/credentials?project=multipurpose-chatbot
   ```

2. **Click "+ CREATE CREDENTIALS"** → **"OAuth client ID"**

3. **If asked to configure consent screen:**
   - Choose "External"
   - App name: `Hire-X`
   - Your email for support
   - Add scopes: `email`, `profile`, `openid`
   - Add your email as test user
   - Save and continue

4. **Create OAuth Client:**
   - Type: **Web application**
   - Name: `Hire-X Web Client`
   - **Authorized JavaScript origins:**
     - `http://localhost:4200`
     - `http://localhost:4000`
   - **Authorized redirect URIs:**
     - `http://localhost:8000/api/auth/google/callback`
   - Click **CREATE**

5. **Copy the credentials:**
   - Copy the **Client ID**
   - Click "Show" and copy the **Client Secret**

## Give Me The Credentials

Once you have them, you can either:

**Option A: Run the setup script**
```bash
cd backend
bash setup_env.sh
```
Then paste your Client ID and Client Secret when asked.

**Option B: Create .env file manually**
```bash
cd backend
nano .env
```

Paste this (replace with YOUR values):
```env
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback
SECRET_KEY=any-random-string-here
DATABASE_URL=sqlite:///./hirex.db
```

Save and exit (Ctrl+X, Y, Enter)

## That's It!

After you add the credentials, restart the backend:
```bash
python -m uvicorn main:app --reload
```

The login should work! 🎉

