#!/bin/bash

# Quick setup script to create .env file for Google OAuth

echo "=========================================="
echo "Hire-X Backend Setup"
echo "=========================================="
echo ""
echo "This script will help you create a .env file with Google OAuth credentials."
echo ""

# Check if .env already exists
if [ -f .env ]; then
    echo "⚠️  .env file already exists!"
    read -p "Do you want to overwrite it? (y/N): " overwrite
    if [ "$overwrite" != "y" ] && [ "$overwrite" != "Y" ]; then
        echo "Keeping existing .env file."
        exit 0
    fi
fi

echo ""
echo "You need to get these from Google Cloud Console:"
echo "1. GOOGLE_CLIENT_ID"
echo "2. GOOGLE_CLIENT_SECRET"
echo ""
echo "See QUICK_START.md for detailed instructions."
echo ""

read -p "Enter your Google Client ID: " client_id
read -p "Enter your Google Client Secret: " client_secret

# Generate a random secret key
secret_key=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))' 2>/dev/null || openssl rand -base64 32)

# Create .env file
cat > .env << EOF
# Google OAuth2 Credentials
GOOGLE_CLIENT_ID=$client_id
GOOGLE_CLIENT_SECRET=$client_secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/auth/google/callback

# Application Settings
SECRET_KEY=$secret_key
DATABASE_URL=sqlite:///./hirex.db
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# BigQuery (optional)
BIGQUERY_PROJECT_ID=multipurpose-chatbot
BIGQUERY_DATASET=hirex
BIGQUERY_LOCATION=US
USE_BIGQUERY=false

# CORS
CORS_ORIGINS=http://localhost:4200,http://localhost:4000,http://127.0.0.1:4200,http://127.0.0.1:4000
EOF

echo ""
echo "✅ .env file created successfully!"
echo ""
echo "Next steps:"
echo "1. Install dependencies: pip install -r requirements.txt"
echo "2. Start the server: python -m uvicorn main:app --reload"
echo ""

