#!/bin/bash
set -e

# =====================================================
# Manual Deploy Script for AI Chat Bot
# =====================================================
# This script deploys the application to Cloud Run manually
# Prerequisites:
#   - gcloud CLI installed and authenticated
#   - Docker installed
#   - GCP project setup completed (run setup-gcp.sh first)
# =====================================================

# Find gcloud command
if command -v gcloud &> /dev/null; then
  GCLOUD="gcloud"
elif [ -f "/opt/homebrew/share/google-cloud-sdk/bin/gcloud" ]; then
  GCLOUD="/opt/homebrew/share/google-cloud-sdk/bin/gcloud"
elif [ -f "/usr/local/google-cloud-sdk/bin/gcloud" ]; then
  GCLOUD="/usr/local/google-cloud-sdk/bin/gcloud"
elif [ -f "$HOME/google-cloud-sdk/bin/gcloud" ]; then
  GCLOUD="$HOME/google-cloud-sdk/bin/gcloud"
else
  echo "Error: gcloud CLI not found. Please install it first."
  exit 1
fi

echo "Using gcloud: $GCLOUD"

# Configuration
PROJECT_ID="${GCP_PROJECT_ID:-your-project-id}"
REGION="${GCP_REGION:-asia-northeast1}"
API_SERVICE_NAME="ai-chat-api"
WEB_SERVICE_NAME="ai-chat-web"
REPO_NAME="ai-chat"
TAG="${TAG:-latest}"

REGISTRY="$REGION-docker.pkg.dev/$PROJECT_ID/$REPO_NAME"

echo "Deploying AI Chat Bot to Cloud Run"
echo "Project: $PROJECT_ID"
echo "Region: $REGION"
echo "Tag: $TAG"
echo ""

# Configure Docker for GCP using access token
echo "Configuring Docker for GCP..."
$GCLOUD auth print-access-token | docker login -u oauth2accesstoken --password-stdin $REGION-docker.pkg.dev

# Build and push API image
echo "Building API image..."
docker build \
  --platform linux/amd64 \
  -f apps/api/Dockerfile \
  -t $REGISTRY/$API_SERVICE_NAME:$TAG \
  .

echo "Pushing API image..."
docker push $REGISTRY/$API_SERVICE_NAME:$TAG

# Deploy API to Cloud Run
echo "Deploying API to Cloud Run..."
$GCLOUD run deploy $API_SERVICE_NAME \
  --image $REGISTRY/$API_SERVICE_NAME:$TAG \
  --region $REGION \
  --platform managed \
  --allow-unauthenticated \
  --port 3001 \
  --memory 512Mi \
  --min-instances 0 \
  --max-instances 10 \
  --set-secrets ANTHROPIC_API_KEY=ANTHROPIC_API_KEY:latest

# Get API URL
API_URL=$($GCLOUD run services describe $API_SERVICE_NAME \
  --region $REGION \
  --format 'value(status.url)')

echo "API deployed at: $API_URL"

# Build and push Web image
echo "Building Web image..."
docker build \
  --platform linux/amd64 \
  -f apps/web/Dockerfile \
  --build-arg NEXT_PUBLIC_API_URL=$API_URL \
  -t $REGISTRY/$WEB_SERVICE_NAME:$TAG \
  .

echo "Pushing Web image..."
docker push $REGISTRY/$WEB_SERVICE_NAME:$TAG

# Deploy Web to Cloud Run
echo "Deploying Web to Cloud Run..."
$GCLOUD run deploy $WEB_SERVICE_NAME \
  --image $REGISTRY/$WEB_SERVICE_NAME:$TAG \
  --region $REGION \
  --platform managed \
  --allow-unauthenticated \
  --port 3000 \
  --memory 512Mi \
  --min-instances 0 \
  --max-instances 10

# Get Web URL
WEB_URL=$($GCLOUD run services describe $WEB_SERVICE_NAME \
  --region $REGION \
  --format 'value(status.url)')

echo ""
echo "=========================================="
echo "Deployment complete!"
echo "=========================================="
echo ""
echo "API URL: $API_URL"
echo "Web URL: $WEB_URL"
