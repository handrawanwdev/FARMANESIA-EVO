#!/bin/bash

# Set the backend URL (default to production API if not specified)
BACKEND_URL=${1:-"https://api.farmanesia.id"}

echo "======================================================="
echo "🚀 Starting FARMANESIA-EVO frontend with backend at:"
echo "🌐 $BACKEND_URL"
echo "======================================================="

# Export the backend URL as an environment variable
export BACKEND_URL=$BACKEND_URL

# Start the Next.js development server on port 7073 to avoid conflicts
npx next dev --port=7073
