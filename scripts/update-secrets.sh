#!/bin/bash
set -e

# =====================================================
# Update Secret Manager Secrets
# =====================================================
# Run this script to update the secrets with actual values
# =====================================================

PROJECT_ID="ai-chat-483614"

echo "Update Secret Manager secrets for project: $PROJECT_ID"
echo ""

# Update DATABASE_URL
echo "Enter your MongoDB Atlas connection string (or press Enter to skip):"
read -s DATABASE_URL
if [ -n "$DATABASE_URL" ]; then
  echo -n "$DATABASE_URL" | gcloud secrets versions add DATABASE_URL --data-file=- --project="$PROJECT_ID"
  echo "DATABASE_URL updated"
fi

# Update ANTHROPIC_API_KEY
echo ""
echo "Enter your Anthropic API key (or press Enter to skip):"
read -s ANTHROPIC_API_KEY
if [ -n "$ANTHROPIC_API_KEY" ]; then
  echo -n "$ANTHROPIC_API_KEY" | gcloud secrets versions add ANTHROPIC_API_KEY --data-file=- --project="$PROJECT_ID"
  echo "ANTHROPIC_API_KEY updated"
fi

echo ""
echo "Secrets updated successfully!"
