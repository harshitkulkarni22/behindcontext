#!/bin/bash

# Google OAuth Setup Helper Script for Hire-X
# This script helps you set up Google OAuth credentials

echo "=========================================="
echo "Hire-X Google OAuth Setup Helper"
echo "=========================================="
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "Creating .env file..."
    touch .env
    echo "# Google OAuth2 Credentials" >> .env
    echo "GOOGLE_CLIENT_ID=" >> .env
    echo "GOOGLE_CLIENT_SECRET=" >> .env
    echo "" >> .env
    echo "# Other settings" >> .env
    echo "SECRET_KEY=$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')" >> .env
    echo "DATABASE_URL=sqlite:///./hirex.db" >> .env
    echo "ACCESS_TOKEN_EXPIRE_MINUTES=1440" >> .env
    echo ""
    echo ".env file created!"
else
    echo ".env file already exists."
fi

echo ""
echo "=========================================="
echo "Next Steps:"
echo "=========================================="
echo ""
echo "1. Go to Google Cloud Console:"
echo "   https://console.cloud.google.com/"
echo ""
echo "2. Create a new project (or select existing)"
echo ""
echo "3. Enable Google+ API or Google Identity Services API"
echo ""
echo "4. Go to APIs & Services > Credentials"
echo ""
echo "5. Create OAuth 2.0 Client ID:"
echo "   - Application type: Web application"
echo "   - Authorized JavaScript origins:"
echo "     * http://localhost:4200"
echo "     * http://localhost:4000"
echo "   - Authorized redirect URIs:"
echo "     * http://localhost:8000/api/auth/google/callback"
echo ""
echo "6. Copy your Client ID and Client Secret"
echo ""
echo "7. Update .env file with your credentials:"
echo "   GOOGLE_CLIENT_ID=your-client-id-here"
echo "   GOOGLE_CLIENT_SECRET=your-client-secret-here"
echo ""
echo "8. See GOOGLE_SETUP.md for detailed instructions"
echo ""
echo "=========================================="

