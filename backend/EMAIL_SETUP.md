# Email Setup for Contact Form (Resend - Free)

This guide will help you set up Resend email service for the contact form (100 emails/day free).

## Quick Setup (2 minutes)

1. **Sign up for Resend (free):**
   - Go to https://resend.com
   - Sign up with your email (free account)
   - Verify your email address

2. **Get your API key:**
   - Go to https://resend.com/api-keys
   - Click "Create API Key"
   - Name it "Contact Form" or similar
   - Copy the API key (starts with `re_`)

3. **Verify your email address (no domain needed!):**
   - Go to https://resend.com/emails
   - Click "Add Email Address"
   - Enter your email: `harshitkulkarni22@gmail.com`
   - Check your inbox and click the verification link
   - ✅ That's it! No domain required - you can verify any email address

4. **Add to .env file:**
   ```bash
   RESEND_API_KEY=re_your_api_key_here
   RESEND_SENDER_EMAIL=harshitkulkarni22@gmail.com
   ```
   
   **Note:** You can use any email address as the sender, but verified emails have better deliverability.
   For testing, you can even use the recipient email as the sender.

5. **Test the contact form:**
   - Fill out the form on the website
   - Check your email (harshitkulkarni22@gmail.com) for the contact form submission

## Notes

- Resend free tier: 100 emails/day, 3,000 emails/month
- No credit card required
- The contact form sends emails to: `harshitkulkarni22@gmail.com`
- Very simple setup - just need an API key!

