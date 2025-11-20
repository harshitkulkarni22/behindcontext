"""
Business logic services: AI services, OAuth, etc.
"""
# Lazy imports to avoid errors if dependencies aren't installed
try:
    from .gemini_service import analyze_with_gemini
except ImportError:
    analyze_with_gemini = None

from .google_oauth import (
    verify_google_token,
    get_google_oauth_url,
    get_google_tokens
)

__all__ = [
    'analyze_with_gemini',
    'verify_google_token',
    'get_google_oauth_url',
    'get_google_tokens',
]

