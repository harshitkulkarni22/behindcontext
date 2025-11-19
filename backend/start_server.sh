#!/bin/bash

# Start script for Hire-X backend

echo "=========================================="
echo "Starting Hire-X Backend Server"
echo "=========================================="
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found!"
    echo "   Please create .env file with Google OAuth credentials"
    echo "   See GET_CREDENTIALS.md for instructions"
    exit 1
fi

echo "✅ .env file found"

# Check if virtual environment exists
if [ -d "venv" ]; then
    echo "✅ Virtual environment found"
    echo "Activating virtual environment..."
    source venv/bin/activate
else
    echo "⚠️  No virtual environment found"
    echo "   Installing dependencies globally..."
fi

# Check if dependencies are installed
if ! python3 -c "import fastapi" 2>/dev/null; then
    echo "📦 Installing dependencies..."
    pip install -r requirements.txt
fi

echo ""
echo "🚀 Starting server on http://localhost:8000"
echo "   Press Ctrl+C to stop"
echo ""
echo "=========================================="
echo ""

# Start the server
# Run from parent directory so imports work correctly
cd ..
python3 -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000

