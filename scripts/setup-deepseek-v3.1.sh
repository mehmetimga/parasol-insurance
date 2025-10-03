#!/bin/bash

# DeepSeek V3.1 Setup Options Script

echo "🤖 DEEPSEEK V3.1 SETUP OPTIONS"
echo "=============================="
echo ""

show_options() {
    echo "Available options for using DeepSeek V3.1:"
    echo ""
    echo "1. 🌐 DeepSeek API (Recommended)"
    echo "   - Easiest setup, no GPU required"
    echo "   - Supports both thinking and non-thinking modes"
    echo "   - Get API key from: https://platform.deepseek.com/"
    echo ""
    echo "2. 🖥️ Local Deployment (Advanced)"
    echo "   - Requires ~685GB storage + significant GPU resources"
    echo "   - Download from: https://huggingface.co/deepseek-ai/DeepSeek-V3.1"
    echo "   - Deployment options:"
    echo "     • vLLM: FP8/BF16 with tensor parallelism"
    echo "     • SGLang: BF16/FP8 on NVIDIA/AMD GPUs"
    echo "     • LMDeploy: Efficient FP8/BF16 inference"
    echo "     • TensorRT-LLM: INT4/8 quantization support"
    echo ""
    echo "3. 🌍 Cloud Services"
    echo "   - Hugging Face Inference Endpoints"
    echo "   - Replicate.com (if available)"
    echo "   - RunPod or similar GPU cloud services"
    echo ""
    echo "4. 💬 Web Interface"
    echo "   - Direct access: https://chat.deepseek.com/"
    echo "   - No integration needed, manual testing only"
    echo ""
}

setup_api() {
    echo "Setting up DeepSeek V3.1 API..."
    echo ""
    echo "1. Sign up at: https://platform.deepseek.com/"
    echo "2. Get your API key from the dashboard"
    echo "3. Update your app/.env file:"
    echo ""
    cat deepseek-api-example.env
    echo ""
    echo "4. Restart your application:"
    echo "   docker-compose restart parasol-app"
    echo ""
    echo "API Endpoints:"
    echo "- deepseek-chat: Non-thinking mode (faster)"
    echo "- deepseek-reasoner: Thinking mode (more accurate)"
}

setup_local_vllm() {
    echo "Setting up DeepSeek V3.1 with vLLM..."
    echo ""
    echo "Requirements:"
    echo "- Multiple GPUs with ~685GB total VRAM"
    echo "- Python 3.8+"
    echo "- CUDA 11.8+"
    echo ""
    echo "Installation steps:"
    echo "1. pip install vllm"
    echo "2. Download model:"
    echo "   git lfs install"
    echo "   git clone https://huggingface.co/deepseek-ai/DeepSeek-V3.1"
    echo ""
    echo "3. Start vLLM server:"
    echo "   python -m vllm.entrypoints.openai.api_server \\"
    echo "     --model deepseek-ai/DeepSeek-V3.1 \\"
    echo "     --tensor-parallel-size 8 \\"
    echo "     --trust-remote-code \\"
    echo "     --port 8000"
    echo ""
    echo "4. Update app/.env:"
    echo "   AI_CHAT_BASE_URL = 'http://localhost:8000/v1'"
    echo "   AI_CHAT_MODEL_NAME = 'deepseek-ai/DeepSeek-V3.1'"
}

setup_cloud() {
    echo "Cloud Deployment Options:"
    echo ""
    echo "1. Hugging Face Inference Endpoints:"
    echo "   - Visit: https://huggingface.co/inference-endpoints"
    echo "   - Deploy deepseek-ai/DeepSeek-V3.1"
    echo "   - Use the endpoint URL in AI_CHAT_BASE_URL"
    echo ""
    echo "2. RunPod or Vast.ai:"
    echo "   - Rent GPUs with sufficient VRAM"
    echo "   - Deploy using vLLM or SGLang"
    echo "   - Expose API endpoint"
    echo ""
    echo "3. Alternative: Use smaller quantized versions"
    echo "   - Check Hugging Face for GGUF/AWQ versions"
    echo "   - May work with Ollama if available"
}

# Check if Ollama is running
check_ollama() {
    if curl -s -f "http://localhost:11434/api/version" > /dev/null; then
        echo "✅ Ollama is running"
        echo "Currently using: deepseek-r1:latest"
        echo ""
        echo "Note: DeepSeek V3.1 is not available in Ollama yet."
        echo "DeepSeek-R1 is a different, smaller model."
    else
        echo "❌ Ollama is not running"
    fi
}

# Main menu
case "${1:-help}" in
    api)
        setup_api
        ;;
    local)
        setup_local_vllm
        ;;
    cloud)
        setup_cloud
        ;;
    check)
        check_ollama
        ;;
    *)
        show_options
        echo "Usage: $0 [api|local|cloud|check]"
        echo ""
        echo "Examples:"
        echo "  $0 api    - Show API setup instructions"
        echo "  $0 local  - Show local deployment instructions"
        echo "  $0 cloud  - Show cloud deployment options"
        echo "  $0 check  - Check current model status"
        ;;
esac
