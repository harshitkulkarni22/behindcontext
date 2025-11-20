# Enable Billing for Vertex AI

## The Error
```
403 This API method requires billing to be enabled
```

Vertex AI (Gemini) requires billing to be enabled on your Google Cloud project.

## Quick Fix

### Step 1: Enable Billing

1. **Go directly to billing setup:**
   - https://console.developers.google.com/billing/enable?project=multipurpose-chatbot

2. **Or manually:**
   - Go to: https://console.cloud.google.com/billing?project=multipurpose-chatbot
   - Click **"Link a billing account"** or **"Create billing account"**
   - Follow the prompts to set up billing

### Step 2: Link Billing to Project

1. Go to: https://console.cloud.google.com/billing?project=multipurpose-chatbot
2. Select your project: **multipurpose-chatbot**
3. Click **"Link a billing account"**
4. Choose an existing billing account or create a new one

### Step 3: Wait a Few Minutes

After enabling billing, wait 2-5 minutes for it to propagate to Google's systems.

### Step 4: Test Again

```bash
cd backend
python3 test_auth.py
```

## Free Tier & Credits

**Good news!** Google Cloud offers:
- **$300 free credits** for new accounts (valid for 90 days)
- **Free tier** for many services
- **Gemini API** has generous free tier limits

You likely won't be charged immediately, and you can set up billing alerts.

## Cost Estimates

For resume screening with Gemini 2.0 Flash:
- **Input tokens**: ~$0.075 per 1M tokens
- **Output tokens**: ~$0.30 per 1M tokens
- **Typical resume analysis**: ~$0.001-0.01 per analysis

Very affordable! Most users stay well within free tier limits.

## Set Up Billing Alerts (Recommended)

1. Go to: https://console.cloud.google.com/billing
2. Click on your billing account
3. Go to **"Budgets & alerts"**
4. Create a budget alert (e.g., $10/month)
5. Get notified if you approach your limit

## After Enabling Billing

Once billing is enabled:

1. **Wait 2-5 minutes** for propagation
2. **Restart your backend server:**
   ```bash
   cd backend
   uvicorn main:app --reload
   ```
3. **Test resume screening** in the dashboard

## Verify Billing is Enabled

```bash
# Check if billing is enabled
gcloud billing projects describe multipurpose-chatbot
```

Or check in console:
- https://console.cloud.google.com/billing?project=multipurpose-chatbot

## Troubleshooting

**"Billing account not found"**
- Create a billing account first
- You'll need a credit card (but won't be charged immediately due to free credits)

**"Permission denied"**
- Make sure you're the project owner or have billing admin permissions

**Still getting 403 after enabling**
- Wait 5-10 minutes for propagation
- Restart your backend server
- Check that billing account is linked to the project

---

**Once billing is enabled, your resume screening will work!** 🎉


