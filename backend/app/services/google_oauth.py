"""
Google OAuth2 authentication helper functions.
"""
import httpx
from typing import Optional, Dict
try:
    from app.core.config import settings
except ImportError:
    from app.core.config import settings


async def get_google_user_info(access_token: str) -> Optional[Dict]:
    """
    Get user information from Google using the access token.
    """
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://www.googleapis.com/oauth2/v2/userinfo",
                headers={"Authorization": f"Bearer {access_token}"}
            )
            response.raise_for_status()
            return response.json()
    except Exception as e:
        print(f"Error fetching Google user info: {e}")
        return None


async def verify_google_token(token: str) -> Optional[Dict]:
    """
    Verify Google ID token and return user info.
    """
    try:
        async with httpx.AsyncClient() as client:
            # Verify token with Google
            response = await client.get(
                f"https://oauth2.googleapis.com/tokeninfo",
                params={"id_token": token}
            )
            response.raise_for_status()
            token_info = response.json()
            
            # Verify the token is for our client
            if token_info.get("aud") != settings.GOOGLE_CLIENT_ID:
                return None
            
            return token_info
    except Exception as e:
        print(f"Error verifying Google token: {e}")
        return None


def get_google_oauth_url() -> str:
    """
    Generate Google OAuth2 authorization URL.
    """
    from urllib.parse import urlencode
    
    params = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "online",
        "prompt": "select_account",
    }
    
    return f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(params)}"


async def get_google_tokens(code: str) -> Optional[Dict]:
    """
    Exchange authorization code for access and ID tokens.
    """
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://oauth2.googleapis.com/token",
                data={
                    "code": code,
                    "client_id": settings.GOOGLE_CLIENT_ID,
                    "client_secret": settings.GOOGLE_CLIENT_SECRET,
                    "redirect_uri": settings.GOOGLE_REDIRECT_URI,
                    "grant_type": "authorization_code",
                }
            )
            response.raise_for_status()
            return response.json()
    except Exception as e:
        print(f"Error exchanging code for tokens: {e}")
        return None

