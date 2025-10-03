#!/bin/bash

# DeepSeek V3.1 AWS Deployment Script

echo "🚀 DEEPSEEK V3.1 AWS DEPLOYMENT GUIDE"
echo "===================================="
echo ""

# Recommended AWS Instance Types
show_aws_requirements() {
    echo "📋 RECOMMENDED AWS INSTANCES:"
    echo ""
    echo "For DeepSeek V3.1 (685B parameters):"
    echo ""
    echo "1. **p4d.24xlarge** (Recommended)"
    echo "   - 8x NVIDIA A100 40GB GPUs (320GB total VRAM)"
    echo "   - 96 vCPUs, 1152 GB RAM"
    echo "   - NVLink for fast multi-GPU communication"
    echo "   - Cost: ~$32/hour"
    echo ""
    echo "2. **p4de.24xlarge** (Premium option)"
    echo "   - 8x NVIDIA A100 80GB GPUs (640GB total VRAM)"
    echo "   - 96 vCPUs, 1152 GB RAM"
    echo "   - Best performance for V3.1"
    echo "   - Cost: ~$40/hour"
    echo ""
    echo "3. **g5.48xlarge** (Budget option)"
    echo "   - 8x NVIDIA A10G GPUs (192GB total VRAM)"
    echo "   - May require aggressive quantization"
    echo "   - 192 vCPUs, 768 GB RAM"
    echo "   - Cost: ~$16/hour"
    echo ""
    echo "💾 STORAGE REQUIREMENTS:"
    echo "   - Minimum 1TB NVMe SSD"
    echo "   - Recommended: 2TB for model + cache"
}

# Setup script for AWS instance
generate_setup_script() {
    cat > aws-v3.1-setup.sh << 'EOF'
#!/bin/bash
# Run this on your AWS instance

# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install NVIDIA Docker support
distribution=$(. /etc/os-release;echo $ID$VERSION_ID)
curl -s -L https://nvidia.github.io/nvidia-docker/gpgkey | sudo apt-key add -
curl -s -L https://nvidia.github.io/nvidia-docker/$distribution/nvidia-docker.list | sudo tee /etc/apt/sources.list.d/nvidia-docker.list
sudo apt-get update && sudo apt-get install -y nvidia-docker2
sudo systemctl restart docker

# Install Python and vLLM
sudo apt install -y python3-pip python3-venv git-lfs
python3 -m venv vllm-env
source vllm-env/bin/activate
pip install vllm torch

# Clone DeepSeek V3.1
git lfs install
git clone https://huggingface.co/deepseek-ai/DeepSeek-V3.1

# Create systemd service for vLLM
sudo tee /etc/systemd/system/deepseek-v3.1.service << 'SERVICE'
[Unit]
Description=DeepSeek V3.1 vLLM Server
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu
Environment="PATH=/home/ubuntu/vllm-env/bin:/usr/local/bin:/usr/bin:/bin"
ExecStart=/home/ubuntu/vllm-env/bin/python -m vllm.entrypoints.openai.api_server \
    --model /home/ubuntu/DeepSeek-V3.1 \
    --tensor-parallel-size 8 \
    --trust-remote-code \
    --host 0.0.0.0 \
    --port 8000 \
    --max-model-len 32768 \
    --gpu-memory-utilization 0.95
Restart=always

[Install]
WantedBy=multi-user.target
SERVICE

# Enable and start service
sudo systemctl daemon-reload
sudo systemctl enable deepseek-v3.1
sudo systemctl start deepseek-v3.1

echo "✅ DeepSeek V3.1 setup complete!"
echo "🌐 API available at: http://$(curl -s ifconfig.me):8000/v1"
EOF

    chmod +x aws-v3.1-setup.sh
    echo "✅ Generated aws-v3.1-setup.sh"
}

# Security group configuration
show_security_config() {
    echo "🔒 AWS SECURITY GROUP SETTINGS:"
    echo ""
    echo "Inbound Rules:"
    echo "- SSH (22): Your IP only"
    echo "- Custom TCP (8000): Your IP only (vLLM API)"
    echo "- Custom TCP (8005): Your IP only (Parasol App)"
    echo ""
    echo "⚠️  IMPORTANT: Never expose model API to public internet!"
}

# Update Parasol configuration for AWS
update_parasol_config() {
    echo "📝 UPDATE PARASOL FOR AWS DEPLOYMENT:"
    echo ""
    echo "In your app/.env file:"
    echo "AI_CHAT_BASE_URL = 'http://YOUR_AWS_IP:8000/v1'"
    echo "AI_CHAT_MODEL_NAME = 'DeepSeek-V3.1'"
    echo ""
    echo "Or use SSH tunnel for security:"
    echo "ssh -L 8000:localhost:8000 ubuntu@YOUR_AWS_IP"
    echo "Then use: AI_CHAT_BASE_URL = 'http://localhost:8000/v1'"
}

# Main menu
case "${1:-info}" in
    info)
        show_aws_requirements
        ;;
    generate)
        generate_setup_script
        echo ""
        echo "📋 Next steps:"
        echo "1. Copy aws-v3.1-setup.sh to your AWS instance"
        echo "2. Run: chmod +x aws-v3.1-setup.sh && ./aws-v3.1-setup.sh"
        echo "3. Monitor: sudo journalctl -u deepseek-v3.1 -f"
        ;;
    security)
        show_security_config
        ;;
    config)
        update_parasol_config
        ;;
    all)
        show_aws_requirements
        echo ""
        generate_setup_script
        echo ""
        show_security_config
        echo ""
        update_parasol_config
        ;;
    *)
        echo "Usage: $0 [info|generate|security|config|all]"
        echo ""
        echo "  info     - Show AWS instance requirements"
        echo "  generate - Create AWS setup script"
        echo "  security - Show security group configuration"
        echo "  config   - Show Parasol configuration for AWS"
        echo "  all      - Show everything"
        ;;
esac


