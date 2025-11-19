# How to Start the Backend Server

## Quick Start

**Option 1: Use the start script (easiest)**
```bash
cd backend
bash start_server.sh
```

**Option 2: Manual start**
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

## What You Should See

When the server starts successfully, you'll see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

## Verify It's Working

1. Open: http://localhost:8000/docs
   - You should see the FastAPI documentation page

2. Or test the health endpoint:
   ```bash
   curl http://localhost:8000/api/health
   ```

## Troubleshooting

**"Module not found" errors:**
- Run: `pip install -r requirements.txt`

**"Port already in use" error:**
- Another process is using port 8000
- Kill it: `lsof -ti:8000 | xargs kill`
- Or change the port in the command

**"Google OAuth not configured" error:**
- Make sure `.env` file exists in `backend/` folder
- Check that `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set

## Keep It Running

Leave the terminal window open while developing. The server will auto-reload when you make code changes.

