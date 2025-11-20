# Quick Email Setup (2 minutes)

The contact form is ready! Just add your Resend API key:

## Step 1: Get Free Resend API Key

1. Go to https://resend.com
2. Sign up (free, no credit card)
3. Go to https://resend.com/api-keys
4. Click "Create API Key"
5. Copy the key (starts with `re_`)

## Step 2: Add to .env

Open `backend/.env` and add:
```
RESEND_API_KEY=re_your_key_here
RESEND_SENDER_EMAIL=harshitkulkarni22@gmail.com
```

That's it! The contact form will now send emails to harshitkulkarni22@gmail.com.

**Free tier:** 100 emails/day, 3,000/month - perfect for a contact form!


