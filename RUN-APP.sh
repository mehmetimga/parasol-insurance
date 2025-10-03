#!/bin/bash

# Quick script to run Parasol Insurance with AWS Bedrock (No Local LLM needed!)

echo "🚀 Parasol Insurance with AWS Bedrock"
echo "======================================"
echo "✅ No local LLM required - using AWS Bedrock!"
echo ""

# Navigate to app directory
cd app

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if webui/dist exists (frontend build)
if [ ! -d "webui/dist" ]; then
    echo "🏗️ Building WebUI (this may take a few minutes)..."
    npm run buildui
else
    echo "✅ WebUI already built"
fi

# Start the application
echo ""
echo "🚀 Starting server..."
echo "----------------------------------------"
echo "🤖 AI Model: DeepSeek R1 (via AWS Bedrock)"
echo "☁️  Region: us-east-1"
echo "🔄 Fallback: Llama 3.2 3B"
echo "🌐 App URL: http://localhost:8005"
echo "----------------------------------------"
echo ""
npm start
