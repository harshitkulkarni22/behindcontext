# 🚀 Start the Backend - Simple Instructions

## The Problem
The error `ImportError: attempted relative import with no known parent package` happens when running uvicorn from the wrong directory.

## ✅ Solution: Run from Project Root

**Open a terminal and run this command from the PROJECT ROOT (not the backend folder):**

```bash
cd /Users/harshitkulkarni/Documents/flow/behindcontext
python3 -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

**Important:** 
- Run from `behindcontext/` directory (the root)
- NOT from `behindcontext/backend/` directory
- Use `backend.main:app` not `main:app`

## What You Should See

```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

## Quick Test

Once running, test it:
- Open: http://localhost:8000/docs
- Or: http://localhost:8000/api/health

## Then Start Frontend (in a NEW terminal)

```bash
npm start
```

Now login should work! 🎉

