#!/bin/bash

# Google Cloud Setup Script for Hire-X
# Project: multipurpose-chatbot

PROJECT_ID="multipurpose-chatbot"
PROJECT_NAME="multipurpose-chatbot"

echo "=========================================="
echo "Hire-X Google Cloud Setup"
echo "Project: $PROJECT_NAME ($PROJECT_ID)"
echo "=========================================="
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "ERROR: gcloud CLI is not installed."
    echo "Please install it from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

echo "Setting Google Cloud project..."
gcloud config set project $PROJECT_ID

echo ""
echo "Enabling required APIs..."
gcloud services enable oauth2.googleapis.com
gcloud services enable bigquery.googleapis.com
gcloud services enable bigqueryconnection.googleapis.com

echo ""
echo "=========================================="
echo "Creating OAuth 2.0 Credentials"
echo "=========================================="
echo ""
echo "Please follow these steps in Google Cloud Console:"
echo ""
echo "1. Go to: https://console.cloud.google.com/apis/credentials?project=$PROJECT_ID"
echo ""
echo "2. Click '+ CREATE CREDENTIALS' > 'OAuth client ID'"
echo ""
echo "3. If prompted, configure OAuth consent screen:"
echo "   - User Type: External"
echo "   - App name: Hire-X"
echo "   - User support email: (your email)"
echo "   - Scopes: email, profile, openid"
echo "   - Test users: (add your email)"
echo ""
echo "4. Create OAuth Client:"
echo "   - Application type: Web application"
echo "   - Name: Hire-X Web Client"
echo "   - Authorized JavaScript origins:"
echo "     * http://localhost:4200"
echo "     * http://localhost:4000"
echo "   - Authorized redirect URIs:"
echo "     * http://localhost:8000/api/auth/google/callback"
echo ""
echo "5. After creating, copy the Client ID and Client Secret"
echo ""
read -p "Press Enter after you've created the OAuth credentials..."

echo ""
echo "=========================================="
echo "Setting up BigQuery"
echo "=========================================="
echo ""

# Create BigQuery dataset
echo "Creating BigQuery dataset 'hirex'..."
bq mk --dataset --location=US $PROJECT_ID:hirex 2>/dev/null || echo "Dataset may already exist"

# Create users table
echo "Creating users table in BigQuery..."
bq query --use_legacy_sql=false "
CREATE TABLE IF NOT EXISTS \`$PROJECT_ID.hirex.users\` (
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
)" 2>/dev/null || echo "Table may already exist"

echo ""
echo "=========================================="
echo "Creating .env file"
echo "=========================================="
echo ""

# Create .env file
cat > .env << EOF
# Google Cloud Project
GOOGLE_PROJECT_ID=$PROJECT_ID

# Google OAuth2 Credentials (fill these in after creating OAuth client)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback

# BigQuery Configuration
BIGQUERY_PROJECT_ID=$PROJECT_ID
BIGQUERY_DATASET=hirex
BIGQUERY_LOCATION=US

# Application Settings
SECRET_KEY=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))' 2>/dev/null || echo "change-this-secret-key")
DATABASE_URL=bigquery://$PROJECT_ID/hirex
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# CORS
CORS_ORIGINS=http://localhost:4200,http://localhost:4000,http://127.0.0.1:4200,http://127.0.0.1:4000
EOF

echo ".env file created!"
echo ""
echo "=========================================="
echo "Next Steps:"
echo "=========================================="
echo ""
echo "1. Update .env file with your OAuth credentials:"
echo "   GOOGLE_CLIENT_ID=your-client-id"
echo "   GOOGLE_CLIENT_SECRET=your-client-secret"
echo ""
echo "2. Install Python dependencies:"
echo "   pip install -r requirements.txt"
echo ""
echo "3. Set up Google Cloud credentials for BigQuery:"
echo "   gcloud auth application-default login"
echo ""
echo "4. Start the server:"
echo "   python -m uvicorn main:app --reload"
echo ""
echo "=========================================="

