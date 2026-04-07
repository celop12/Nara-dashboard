#!/bin/bash
# NARA Dashboard Deploy Script for Vercel
# Usage: ./deploy.sh [vercel-token]

set -e

VERCEL_TOKEN=${1:-$VERCEL_TOKEN}

if [ -z "$VERCEL_TOKEN" ]; then
  echo "❌ Error: Vercel token required"
  echo "Usage: ./deploy.sh <your-vercel-token>"
  echo "Or set VERCEL_TOKEN environment variable"
  echo "Get token from: https://vercel.com/account/tokens"
  exit 1
fi

echo "🚀 Starting NARA Dashboard deployment..."

# Install Vercel CLI if not exists
if ! command -v vercel &> /dev/null; then
  echo "📦 Installing Vercel CLI..."
  npm i -g vercel
fi

# Build the project
echo "🔨 Building project..."
npm run build

# Deploy to Vercel
echo "🌐 Deploying to Vercel..."
vercel --token "$VERCEL_TOKEN" --yes --prod

echo "✅ Deployment complete!"
echo "🌐 Your dashboard is now live!"
