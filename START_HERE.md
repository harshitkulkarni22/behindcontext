# 🚀 Quick Start Guide

## The Backend Server is NOT Running

You need to start the backend server before the login will work.

## Step 1: Start the Backend Server

**Open a terminal and run:**

```bash
cd backend
python3 run_backend.py
```

**OR use uvicorn directly:**

```bash
cd backend
python3 -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**OR use the shell script:**

```bash
cd backend
bash start_server.sh
```

## Step 2: Verify It's Running

You should see output like:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

**Test it:**
- Open: http://localhost:8000/docs
- Or: http://localhost:8000/api/health

## Step 3: Start the Frontend (in a NEW terminal)

```bash
npm start
```

## Step 4: Try Login

1. Go to: http://localhost:4200
2. Click "Sign In"
3. It should work now! ✅

## Important Notes

- **Keep the backend terminal open** - the server runs there
- The backend must be running for login to work
- If you see "Unknown Error", the backend isn't running

## Troubleshooting

**"Module not found" error:**
```bash
cd backend
pip3 install -r requirements.txt
```

**"Port already in use" error:**
```bash
lsof -ti:8000 | xargs kill
```

**Still not working?**
- Check that .env file exists in `backend/` folder
- Make sure Google OAuth credentials are set in .env
- Check the backend terminal for error messages

