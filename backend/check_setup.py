#!/usr/bin/env python3
"""
Quick script to check if backend is configured correctly.
"""
import os
from pathlib import Path

def check_setup():
    print("=" * 50)
    print("Hire-X Backend Setup Checker")
    print("=" * 50)
    print()
    
    # Check .env file
    env_path = Path(".env")
    if not env_path.exists():
        print("❌ .env file not found!")
        print("   Run: bash setup_env.sh")
        print("   Or see QUICK_START.md for manual setup")
        return False
    
    print("✅ .env file exists")
    
    # Check required variables
    from dotenv import load_dotenv
    load_dotenv()
    
    required_vars = {
        "GOOGLE_CLIENT_ID": os.getenv("GOOGLE_CLIENT_ID"),
        "GOOGLE_CLIENT_SECRET": os.getenv("GOOGLE_CLIENT_SECRET"),
    }
    
    all_good = True
    for var_name, var_value in required_vars.items():
        if var_value:
            print(f"✅ {var_name} is set")
        else:
            print(f"❌ {var_name} is missing")
            all_good = False
    
    if all_good:
        print()
        print("=" * 50)
        print("✅ Setup looks good! You can start the server:")
        print("   python -m uvicorn main:app --reload")
        print("=" * 50)
    else:
        print()
        print("=" * 50)
        print("❌ Missing required configuration")
        print("   See QUICK_START.md for instructions")
        print("=" * 50)
    
    return all_good

if __name__ == "__main__":
    check_setup()

