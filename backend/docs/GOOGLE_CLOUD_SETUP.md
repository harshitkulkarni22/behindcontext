# Google Cloud Setup for Hire-X

## Project Information
- **Project ID**: `multipurpose-chatbot`
- **Project Name**: `multipurpose-chatbot`

## Quick Setup

### Option 1: Automated Setup Script

```bash
cd backend
bash setup_gcloud.sh
```

This script will:
- Set your Google Cloud project
- Enable required APIs (OAuth2, BigQuery)
- Create BigQuery dataset and tables
- Generate `.env` file with project configuration

### Option 2: Manual Setup

## Step 1: Set Google Cloud Project

```bash
gcloud config set project multipurpose-chatbot
```

## Step 2: Enable Required APIs

```bash
gcloud services enable oauth2.googleapis.com
gcloud services enable bigquery.googleapis.com
gcloud services enable bigqueryconnection.googleapis.com
```

## Step 3: Create OAuth 2.0 Credentials

1. Go to [Google Cloud Console - Credentials](https://console.cloud.google.com/apis/credentials?project=multipurpose-chatbot)

2. Click **"+ CREATE CREDENTIALS"** > **"OAuth client ID"**

3. If prompted, configure OAuth consent screen:
   - **User Type**: External
   - **App name**: Hire-X
   - **User support email**: Your email
   - **Developer contact information**: Your email
   - **Scopes**: `email`, `profile`, `openid`
   - **Test users**: Add your email for testing

4. Create OAuth Client:
   - **Application type**: Web application
   - **Name**: Hire-X Web Client
   - **Authorized JavaScript origins**:
     - `http://localhost:4200`
     - `http://localhost:4000`
   - **Authorized redirect URIs**:
     - `http://localhost:8000/api/auth/google/callback`

5. Copy the **Client ID** and **Client Secret**

## Step 4: Set Up BigQuery

### Create Dataset

```bash
bq mk --dataset --location=US multipurpose-chatbot:hirex
```

### Create Users Table

The table will be created automatically when you run the backend, or you can create it manually:

```bash
bq query --use_legacy_sql=false "
CREATE TABLE IF NOT EXISTS \`multipurpose-chatbot.hirex.users\` (
  id INT64 NOT NULL,
  email STRING NOT NULL,
  full_name STRING NOT NULL,
  hashed_password STRING,
  google_id STRING,
  picture STRING,
  is_active BOOL NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP
)
PARTITION BY DATE(created_at)
CLUSTER BY email
OPTIONS(
  description='Hire-X users table'
)"
```

## Step 5: Authenticate for BigQuery

```bash
gcloud auth application-default login
```

This allows the backend to access BigQuery using your credentials.

## Step 6: Configure Environment Variables

Create or update `.env` file in the `backend` directory:

```env
# Google Cloud Project
GOOGLE_PROJECT_ID=multipurpose-chatbot

# Google OAuth2 Credentials
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback

# BigQuery Configuration
BIGQUERY_PROJECT_ID=multipurpose-chatbot
BIGQUERY_DATASET=hirex
BIGQUERY_LOCATION=US
USE_BIGQUERY=false  # Set to true to use BigQuery instead of SQLite

# Application Settings
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///./hirex.db  # Ignored if USE_BIGQUERY=true
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# CORS
CORS_ORIGINS=http://localhost:4200,http://localhost:4000,http://127.0.0.1:4200,http://127.0.0.1:4000
```

## Step 7: Install Dependencies

```bash
pip install -r requirements.txt
```

## Step 8: Initialize BigQuery Tables (Optional)

If you want to use BigQuery, run:

```bash
python -m backend.bigquery_setup
```

Or set `USE_BIGQUERY=true` in `.env` and the tables will be created automatically on first run.

## Step 9: Start the Server

```bash
python -m uvicorn main:app --reload
```

## Using BigQuery vs SQLite

- **SQLite (default)**: Good for development, no setup needed
- **BigQuery**: Better for production, scalable, requires Google Cloud setup

To switch to BigQuery:
1. Set `USE_BIGQUERY=true` in `.env`
2. Ensure `BIGQUERY_PROJECT_ID` is set
3. Run `gcloud auth application-default login`
4. Restart the server

## Verifying Setup

1. **Check OAuth credentials**:
   ```bash
   curl http://localhost:8000/api/auth/google/url
   ```
   Should return an authorization URL.

2. **Check BigQuery**:
   ```bash
   bq ls multipurpose-chatbot:hirex
   ```
   Should show the `users` table.

3. **Check API health**:
   ```bash
   curl http://localhost:8000/api/health
   ```

## Troubleshooting

### BigQuery Authentication Errors
- Run: `gcloud auth application-default login`
- Ensure you have BigQuery permissions in the project

### OAuth Errors
- Verify Client ID and Secret in `.env`
- Check redirect URIs match exactly
- Ensure OAuth consent screen is configured

### Table Creation Errors
- Check BigQuery API is enabled
- Verify project ID is correct
- Ensure you have BigQuery Admin or Editor role

