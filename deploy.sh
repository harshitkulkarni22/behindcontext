#!/bin/bash

# BehindContext Deployment Script to GCP
# Usage: ./deploy.sh [frontend|backend|all]

set -e

PROJECT_ID="multipurpose-chatbot"
REGION="us-central1"
BACKEND_SERVICE="behindcontext-backend"
FRONTEND_SERVICE="behindcontext-frontend"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 BehindContext Deployment Script${NC}\n"

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo -e "${YELLOW}❌ gcloud CLI not found. Please install it first.${NC}"
    exit 1
fi

# Check if docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${YELLOW}❌ Docker not found. Please install it first.${NC}"
    exit 1
fi

# Function to deploy backend
deploy_backend() {
    echo -e "${BLUE}📦 Deploying Backend...${NC}"
    
    cd backend
    
    # Check if Dockerfile exists
    if [ ! -f "Dockerfile" ]; then
        echo -e "${YELLOW}⚠️  Dockerfile not found. Creating one...${NC}"
        cat > Dockerfile << 'EOF'
FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y gcc && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8080

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]
EOF
    fi
    
    # Build and deploy
    echo -e "${BLUE}🔨 Building container image...${NC}"
    gcloud builds submit --tag gcr.io/${PROJECT_ID}/${BACKEND_SERVICE}
    
    echo -e "${BLUE}🚀 Deploying to Cloud Run...${NC}"
    gcloud run deploy ${BACKEND_SERVICE} \
        --image gcr.io/${PROJECT_ID}/${BACKEND_SERVICE} \
        --platform managed \
        --region ${REGION} \
        --allow-unauthenticated \
        --memory 2Gi \
        --cpu 2 \
        --timeout 300 \
        --max-instances 10
    
    BACKEND_URL=$(gcloud run services describe ${BACKEND_SERVICE} --region ${REGION} --format 'value(status.url)')
    echo -e "${GREEN}✅ Backend deployed: ${BACKEND_URL}${NC}"
    
    cd ..
}

# Function to deploy frontend
deploy_frontend() {
    echo -e "${BLUE}📦 Deploying Frontend...${NC}"
    
    # Build Angular app
    echo -e "${BLUE}🔨 Building Angular application...${NC}"
    npm run build
    
    # Check if Dockerfile exists
    if [ ! -f "Dockerfile" ]; then
        echo -e "${YELLOW}⚠️  Dockerfile not found. Creating one...${NC}"
        cat > Dockerfile << 'EOF'
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist/behindcontext/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
EOF
    fi
    
    # Check if nginx.conf exists
    if [ ! -f "nginx.conf" ]; then
        echo -e "${YELLOW}⚠️  nginx.conf not found. Creating one...${NC}"
        cat > nginx.conf << 'EOF'
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF
    fi
    
    # Build and deploy
    echo -e "${BLUE}🔨 Building container image...${NC}"
    gcloud builds submit --tag gcr.io/${PROJECT_ID}/${FRONTEND_SERVICE}
    
    echo -e "${BLUE}🚀 Deploying to Cloud Run...${NC}"
    gcloud run deploy ${FRONTEND_SERVICE} \
        --image gcr.io/${PROJECT_ID}/${FRONTEND_SERVICE} \
        --platform managed \
        --region ${REGION} \
        --allow-unauthenticated \
        --memory 512Mi \
        --cpu 1 \
        --timeout 60 \
        --max-instances 10
    
    FRONTEND_URL=$(gcloud run services describe ${FRONTEND_SERVICE} --region ${REGION} --format 'value(status.url)')
    echo -e "${GREEN}✅ Frontend deployed: ${FRONTEND_URL}${NC}"
}

# Main deployment logic
case "$1" in
    backend)
        deploy_backend
        ;;
    frontend)
        deploy_frontend
        ;;
    all|"")
        deploy_backend
        echo ""
        deploy_frontend
        ;;
    *)
        echo "Usage: $0 [frontend|backend|all]"
        exit 1
        ;;
esac

echo -e "\n${GREEN}🎉 Deployment complete!${NC}"
echo -e "${YELLOW}📝 Next steps:${NC}"
echo -e "   1. Map your custom domain using: gcloud run domain-mappings create"
echo -e "   2. Update DNS records at your domain registrar"
echo -e "   3. Update OAuth redirect URIs in Google Cloud Console"
echo -e "   4. Update environment variables in Cloud Run"


