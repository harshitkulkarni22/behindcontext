# Deployment Guide: BehindContext to GCP

This guide will help you deploy your Angular frontend and FastAPI backend to Google Cloud Platform with a custom domain.

## Prerequisites

1. **GCP Account** with billing enabled
2. **Domain name** (e.g., behindcontext.com)
3. **gcloud CLI** installed and configured
4. **Node.js** and **npm** installed
5. **Python 3.9+** installed

## Step 1: Install and Configure gcloud CLI

```bash
# Install gcloud CLI (if not installed)
# macOS:
brew install google-cloud-sdk

# Or download from: https://cloud.google.com/sdk/docs/install

# Login and set project
gcloud auth login
gcloud config set project multipurpose-chatbot
gcloud config set region us-central1
```

## Step 2: Build Angular Frontend for Production

```bash
cd /Users/harshitkulkarni/Documents/flow/behindcontext

# Install dependencies (if not done)
npm install

# Build for production
npm run build

# This creates optimized files in dist/ directory
```

## Step 3: Prepare Backend for Production

### 3.1 Create Production Requirements File

```bash
cd backend
cat > requirements.txt << EOF
fastapi==0.104.1
uvicorn[standard]==0.24.0
python-multipart==0.0.6
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
sqlalchemy==2.0.23
pydantic==2.5.0
pydantic-settings==2.1.0
httpx==0.25.2
google-cloud-bigquery==3.13.0
google-cloud-aiplatform==1.38.0
pypdf==3.17.0
python-dotenv==1.0.0
EOF
```

### 3.2 Create Production Environment File

```bash
cd backend
cat > .env.production << EOF
# Database
DATABASE_URL=sqlite:///./app.db

# JWT
SECRET_KEY=your-super-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=https://yourdomain.com/auth/callback

# GCP Credentials
GOOGLE_APPLICATION_CREDENTIALS=/app/hirex-key.json
GCP_PROJECT_ID=multipurpose-chatbot

# Resend Email
RESEND_API_KEY=re_jDLi6zdT_DywiVZEP7NsfoNaTtEt18EVd
RESEND_SENDER_EMAIL=harshitkulkarni22@gmail.com

# CORS
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
EOF
```

## Step 4: Deploy Backend to Cloud Run

### 4.1 Create Dockerfile for Backend

```bash
cd backend
cat > Dockerfile << 'EOF'
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Copy service account key (you'll need to add this to your repo or use Secret Manager)
COPY hirex-key.json /app/hirex-key.json

# Expose port
EXPOSE 8080

# Run the application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]
EOF
```

### 4.2 Build and Deploy Backend

```bash
cd backend

# Build container image
gcloud builds submit --tag gcr.io/multipurpose-chatbot/behindcontext-backend

# Deploy to Cloud Run
gcloud run deploy behindcontext-backend \
  --image gcr.io/multipurpose-chatbot/behindcontext-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars "GOOGLE_APPLICATION_CREDENTIALS=/app/hirex-key.json" \
  --memory 2Gi \
  --cpu 2 \
  --timeout 300 \
  --max-instances 10

# Note the service URL (e.g., https://behindcontext-backend-xxxxx-uc.a.run.app)
```

## Step 5: Deploy Frontend to Cloud Run or App Engine

### Option A: Deploy Frontend to Cloud Run (Recommended)

#### 5.1 Create Dockerfile for Frontend

```bash
cd /Users/harshitkulkarni/Documents/flow/behindcontext
cat > Dockerfile << 'EOF'
# Stage 1: Build
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve
FROM nginx:alpine
COPY --from=builder /app/dist/behindcontext/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
EOF
```

#### 5.2 Create nginx.conf

```bash
cat > nginx.conf << 'EOF'
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

    # Angular routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
EOF
```

#### 5.3 Build and Deploy Frontend

```bash
# Build container image
gcloud builds submit --tag gcr.io/multipurpose-chatbot/behindcontext-frontend

# Deploy to Cloud Run
gcloud run deploy behindcontext-frontend \
  --image gcr.io/multipurpose-chatbot/behindcontext-frontend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 512Mi \
  --cpu 1 \
  --timeout 60 \
  --max-instances 10

# Note the service URL (e.g., https://behindcontext-frontend-xxxxx-uc.a.run.app)
```

### Option B: Deploy Frontend to App Engine

#### 5.1 Create app.yaml

```bash
cat > app.yaml << 'EOF'
runtime: python39

handlers:
- url: /
  static_files: dist/behindcontext/browser/index.html
  upload: dist/behindcontext/browser/index.html

- url: /(.*)
  static_files: dist/behindcontext/browser/\1
  upload: dist/behindcontext/browser/(.*)
EOF
```

#### 5.2 Deploy to App Engine

```bash
gcloud app deploy app.yaml
```

## Step 6: Update Frontend API URLs

Update your Angular environment files to point to the production backend:

```bash
# Create production environment file
cat > src/environments/environment.prod.ts << EOF
export const environment = {
  production: true,
  apiUrl: 'https://behindcontext-backend-xxxxx-uc.a.run.app'
};
EOF
```

Update `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8000'
};
```

Update your HTTP calls to use `environment.apiUrl`.

## Step 7: Set Up Custom Domain

### 7.1 Map Domain to Cloud Run Service

```bash
# Map custom domain to frontend
gcloud run domain-mappings create \
  --service behindcontext-frontend \
  --domain yourdomain.com \
  --region us-central1

# Map www subdomain
gcloud run domain-mappings create \
  --service behindcontext-frontend \
  --domain www.yourdomain.com \
  --region us-central1
```

### 7.2 Update DNS Records

Add the following DNS records at your domain registrar:

**For yourdomain.com:**
- Type: `A` or `CNAME`
- Name: `@` or leave blank
- Value: (provided by gcloud command output)

**For www.yourdomain.com:**
- Type: `CNAME`
- Name: `www`
- Value: (provided by gcloud command output)

### 7.3 Verify Domain

```bash
# Check domain mapping status
gcloud run domain-mappings describe --domain yourdomain.com --region us-central1
```

## Step 8: Update OAuth Redirect URIs

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** > **Credentials**
3. Edit your OAuth 2.0 Client ID
4. Add authorized redirect URIs:
   - `https://yourdomain.com/auth/callback`
   - `https://www.yourdomain.com/auth/callback`
5. Update `GOOGLE_REDIRECT_URI` in backend environment variables

## Step 9: Update Backend CORS Settings

Update your backend to allow your production domain:

```python
# In app/main.py or app/core/config.py
CORS_ORIGINS = [
    "https://yourdomain.com",
    "https://www.yourdomain.com",
    "https://behindcontext-frontend-xxxxx-uc.a.run.app"
]
```

## Step 10: Set Up SSL/HTTPS

Cloud Run automatically provides SSL certificates for custom domains. Once DNS is configured, SSL will be provisioned automatically (may take a few minutes to hours).

## Step 11: Environment Variables in Cloud Run

Update backend environment variables:

```bash
gcloud run services update behindcontext-backend \
  --region us-central1 \
  --update-env-vars "GOOGLE_REDIRECT_URI=https://yourdomain.com/auth/callback,CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com"
```

## Step 12: Use Secret Manager for Sensitive Data (Recommended)

### 12.1 Store Secrets

```bash
# Store API keys in Secret Manager
echo -n "re_jDLi6zdT_DywiVZEP7NsfoNaTtEt18EVd" | gcloud secrets create resend-api-key --data-file=-
echo -n "your-jwt-secret-key" | gcloud secrets create jwt-secret --data-file=-
```

### 12.2 Grant Access

```bash
# Grant Cloud Run service account access
gcloud secrets add-iam-policy-binding resend-api-key \
  --member="serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

### 12.3 Update Deployment

```bash
gcloud run services update behindcontext-backend \
  --region us-central1 \
  --update-secrets="RESEND_API_KEY=resend-api-key:latest,JWT_SECRET=jwt-secret:latest"
```

## Step 13: Monitoring and Logging

```bash
# View logs
gcloud run services logs read behindcontext-backend --region us-central1

# View frontend logs
gcloud run services logs read behindcontext-frontend --region us-central1
```

## Step 14: Continuous Deployment (Optional)

### 14.1 Create Cloud Build Trigger

```bash
# Create cloudbuild.yaml for backend
cat > backend/cloudbuild.yaml << 'EOF'
steps:
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/behindcontext-backend', '.']
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/behindcontext-backend']
  - name: 'gcr.io/google.com/cloudsdktool/cloud-sdk'
    entrypoint: gcloud
    args:
      - 'run'
      - 'deploy'
      - 'behindcontext-backend'
      - '--image'
      - 'gcr.io/$PROJECT_ID/behindcontext-backend'
      - '--region'
      - 'us-central1'
EOF
```

## Quick Deployment Checklist

- [ ] Build Angular frontend (`npm run build`)
- [ ] Create Dockerfiles for frontend and backend
- [ ] Build and push container images to GCR
- [ ] Deploy backend to Cloud Run
- [ ] Deploy frontend to Cloud Run
- [ ] Map custom domain to Cloud Run services
- [ ] Update DNS records at domain registrar
- [ ] Update OAuth redirect URIs in Google Console
- [ ] Update CORS settings in backend
- [ ] Update environment variables for production
- [ ] Test the deployed application
- [ ] Set up monitoring and alerts

## Troubleshooting

### Common Issues:

1. **CORS errors**: Make sure CORS_ORIGINS includes your domain
2. **OAuth redirect errors**: Verify redirect URI matches exactly
3. **Environment variables**: Check they're set correctly in Cloud Run
4. **DNS propagation**: Can take up to 48 hours, usually much faster
5. **SSL certificate**: Automatically provisioned, may take time

## Cost Estimation

- **Cloud Run**: Pay per request (~$0.40 per million requests)
- **Cloud Build**: ~$0.003 per build minute
- **Container Registry**: ~$0.026 per GB/month
- **Domain**: Varies by registrar

Estimated monthly cost for low-medium traffic: **$10-50/month**

## Support

For issues, check:
- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [App Engine Documentation](https://cloud.google.com/appengine/docs)
- [GCP Status Dashboard](https://status.cloud.google.com/)


