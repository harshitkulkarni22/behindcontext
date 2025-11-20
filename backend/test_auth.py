#!/usr/bin/env python3
"""
Quick test to verify Google Cloud authentication.
Run: python3 test_auth.py
"""
import os
import sys
from pathlib import Path

# Add backend to path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

print("=" * 60)
print("🔐 Testing Google Cloud Authentication")
print("=" * 60)
print()

# Check credentials
creds_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
if creds_path:
    print(f"✅ GOOGLE_APPLICATION_CREDENTIALS is set")
    print(f"   Path: {creds_path}")
    if os.path.exists(creds_path):
        print(f"   ✅ File exists")
    else:
        print(f"   ❌ File not found!")
else:
    print("⚠️  GOOGLE_APPLICATION_CREDENTIALS not set")
    print("   You need to set this to authenticate")
    print()

try:
    from app.services.gemini_service import initialize_vertex_ai
    from app.core.config import settings
    
    print(f"📋 Project ID: {settings.GCP_PROJECT_ID}")
    print(f"🤖 Model: {settings.GEMINI_MODEL}")
    print()
    print("🔄 Initializing Vertex AI...")
    
    initialize_vertex_ai()
    
    print()
    print("=" * 60)
    print("✅ Authentication successful!")
    print("=" * 60)
    print()
    print("🎉 You're ready to use resume screening!")
    
except ImportError as e:
    print(f"❌ Import error: {e}")
    print()
    print("💡 Install: pip install google-cloud-aiplatform")
    
except Exception as e:
    error_msg = str(e)
    print(f"❌ Authentication failed: {error_msg}")
    print()
    
    if "credentials" in error_msg.lower() or "authentication" in error_msg.lower():
        print("🔧 To fix this:")
        print()
        print("Option 1: Use Service Account Key (Recommended)")
        print("   1. Go to: https://console.cloud.google.com/iam-admin/serviceaccounts?project=multipurpose-chatbot")
        print("   2. Create a service account")
        print("   3. Grant 'Vertex AI User' role")
        print("   4. Create and download JSON key")
        print("   5. Set: export GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json")
        print()
        print("Option 2: Install gcloud CLI")
        print("   brew install google-cloud-sdk")
        print("   gcloud auth application-default login")
        print()
        print("See AUTHENTICATION_GUIDE.md for detailed instructions")
    else:
        print("💡 Check the error message above for details")


