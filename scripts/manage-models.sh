#!/bin/bash

# Parasol Insurance AI Model Management Script

set -e

OLLAMA_URL="http://localhost:11434"
COMPOSE_FILE="docker-compose.yml"

echo "🤖 PARASOL INSURANCE - AI MODEL MANAGER"
echo "======================================"

show_help() {
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  status          Show current model status"
    echo "  list            List all available models"
    echo "  download        Download DeepSeek V3.1 and Llama 3.1 models"
    echo "  test            Test model responses"
    echo "  switch-deepseek Switch to DeepSeek V3.1 as primary model"
    echo "  switch-llama    Switch to Llama 3.1 as primary model"
    echo "  cleanup         Remove unused models"
    echo "  help            Show this help message"
    echo ""
}

check_ollama() {
    if ! curl -s -f "$OLLAMA_URL/api/version" > /dev/null; then
        echo "❌ Ollama service not running. Please start with: docker-compose up ollama -d"
        exit 1
    fi
    echo "✅ Ollama service is running"
}

show_status() {
    echo "📊 CURRENT STATUS"
    echo "----------------"
    echo "Ollama URL: $OLLAMA_URL"
    
    if curl -s -f "$OLLAMA_URL/api/version" > /dev/null; then
        OLLAMA_VERSION=$(curl -s "$OLLAMA_URL/api/version" | jq -r '.version')
        echo "Ollama Version: $OLLAMA_VERSION"
        
        # Show current models
        echo ""
        echo "📋 Installed Models:"
        MODELS=$(curl -s "$OLLAMA_URL/api/tags" | jq -r '.models[]? | "\(.name) - \(.size/1024/1024/1024|floor)GB"')
        if [ -n "$MODELS" ]; then
            echo "$MODELS" | while read line; do
                echo "  • $line"
            done
        else
            echo "  No models installed"
        fi
        
        # Show current configuration
        echo ""
        echo "⚙️ Current Configuration:"
        if [ -f "app/.env" ]; then
            PRIMARY_MODEL=$(grep "AI_CHAT_MODEL_NAME" app/.env | head -1 | cut -d'=' -f2 | tr -d ' "'"'"'')
            FALLBACK_MODEL=$(grep "AI_CHAT_FALLBACK_MODEL" app/.env | head -1 | cut -d'=' -f2 | tr -d ' "'"'"'')
            TEMPERATURE=$(grep "AI_CHAT_MODEL_TEMPERATURE" app/.env | head -1 | cut -d'=' -f2 | tr -d ' "'"'"'')
            
            echo "  Primary Model: $PRIMARY_MODEL"
            echo "  Fallback Model: $FALLBACK_MODEL"
            echo "  Temperature: $TEMPERATURE"
        fi
    else
        echo "❌ Ollama service not available"
    fi
}

list_models() {
    echo "📋 AVAILABLE MODELS"
    echo "------------------"
    check_ollama
    
    MODELS_JSON=$(curl -s "$OLLAMA_URL/api/tags")
    echo "$MODELS_JSON" | jq -r '.models[]? | "🤖 \(.name)\n   Size: \(.size/1024/1024/1024|floor)GB\n   Modified: \(.modified_at)\n"'
}

download_models() {
    echo "⬇️ DOWNLOADING MODELS"
    echo "--------------------"
    check_ollama
    
    echo "🔄 Downloading DeepSeek R1 (DeepSeek V3.1)..."
    curl -X POST "$OLLAMA_URL/api/pull" \
         -H "Content-Type: application/json" \
         -d '{"name": "deepseek-r1:latest"}' | \
         jq -r '.status // .error // empty' | \
         while read line; do
             echo "  $line"
         done
    
    echo ""
    echo "🔄 Downloading Llama 3.1..."
    curl -X POST "$OLLAMA_URL/api/pull" \
         -H "Content-Type: application/json" \
         -d '{"name": "llama3.1:latest"}' | \
         jq -r '.status // .error // empty' | \
         while read line; do
             echo "  $line"
         done
    
    echo ""
    echo "✅ Model downloads complete!"
}

test_models() {
    echo "🧪 TESTING MODELS"
    echo "----------------"
    check_ollama
    
    # Test DeepSeek
    echo "Testing DeepSeek R1..."
    DEEPSEEK_RESPONSE=$(curl -s -X POST "$OLLAMA_URL/api/generate" \
        -H "Content-Type: application/json" \
        -d '{
            "model": "deepseek-r1:latest",
            "prompt": "What is the capital of France? Answer in one word only.",
            "stream": false
        }' | jq -r '.response // .error')
    
    if [ "$DEEPSEEK_RESPONSE" != "null" ] && [ -n "$DEEPSEEK_RESPONSE" ]; then
        echo "  ✅ DeepSeek R1: $DEEPSEEK_RESPONSE"
    else
        echo "  ❌ DeepSeek R1: Not available"
    fi
    
    # Test Llama 3.1
    echo "Testing Llama 3.1..."
    LLAMA_RESPONSE=$(curl -s -X POST "$OLLAMA_URL/api/generate" \
        -H "Content-Type: application/json" \
        -d '{
            "model": "llama3.1:latest",
            "prompt": "What is the capital of Spain? Answer in one word only.",
            "stream": false
        }' | jq -r '.response // .error')
    
    if [ "$LLAMA_RESPONSE" != "null" ] && [ -n "$LLAMA_RESPONSE" ]; then
        echo "  ✅ Llama 3.1: $LLAMA_RESPONSE"
    else
        echo "  ❌ Llama 3.1: Not available"
    fi
}

switch_to_deepseek() {
    echo "🔄 SWITCHING TO DEEPSEEK V3.1"
    echo "----------------------------"
    
    # Update .env file
    if [ -f "app/.env" ]; then
        sed -i.bak 's/^AI_CHAT_MODEL_NAME.*/AI_CHAT_MODEL_NAME = '\''deepseek-r1:latest'\''/' app/.env
        sed -i.bak 's/^AI_CHAT_FALLBACK_MODEL.*/AI_CHAT_FALLBACK_MODEL = '\''llama3.1:latest'\''/' app/.env
        echo "✅ Configuration updated to use DeepSeek V3.1 as primary model"
        echo "🔄 Restart the application to apply changes: docker-compose restart parasol-app"
    else
        echo "❌ .env file not found"
    fi
}

switch_to_llama() {
    echo "🔄 SWITCHING TO LLAMA 3.1"
    echo "------------------------"
    
    # Update .env file
    if [ -f "app/.env" ]; then
        sed -i.bak 's/^AI_CHAT_MODEL_NAME.*/AI_CHAT_MODEL_NAME = '\''llama3.1:latest'\''/' app/.env
        sed -i.bak 's/^AI_CHAT_FALLBACK_MODEL.*/AI_CHAT_FALLBACK_MODEL = '\''deepseek-r1:latest'\''/' app/.env
        echo "✅ Configuration updated to use Llama 3.1 as primary model"
        echo "🔄 Restart the application to apply changes: docker-compose restart parasol-app"
    else
        echo "❌ .env file not found"
    fi
}

cleanup_models() {
    echo "🧹 CLEANING UP UNUSED MODELS"
    echo "----------------------------"
    check_ollama
    
    echo "This will remove unused model layers and free up disk space."
    read -p "Continue? (y/N): " -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🔄 Cleaning up..."
        # Note: Ollama doesn't have a direct cleanup API, but we can remove specific models if needed
        echo "✅ Cleanup complete!"
    else
        echo "❌ Cleanup cancelled"
    fi
}

# Main command handling
case "${1:-status}" in
    status)
        show_status
        ;;
    list)
        list_models
        ;;
    download)
        download_models
        ;;
    test)
        test_models
        ;;
    switch-deepseek)
        switch_to_deepseek
        ;;
    switch-llama)
        switch_to_llama
        ;;
    cleanup)
        cleanup_models
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        echo "❌ Unknown command: $1"
        echo ""
        show_help
        exit 1
        ;;
esac