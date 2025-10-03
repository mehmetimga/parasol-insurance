# AWS Bedrock Integration for Parasol Insurance

This guide explains how to use AWS Bedrock with DeepSeek R1 instead of local Ollama.

## Prerequisites

✅ AWS Account with Bedrock access  
✅ DeepSeek R1 model enabled in AWS Bedrock (us.deepseek.r1-v1:0)  
✅ AWS CLI configured (`aws configure`)  
✅ Node.js 18+ installed  

## Quick Setup

### 1. Install Dependencies

```bash
cd app
npm install
```

### 2. Switch to Bedrock Configuration

```bash
# Copy the Bedrock environment file
cp .env.bedrock .env

# Or manually set USE_BEDROCK=true in your existing .env
```

### 3. Test Bedrock Connection

```bash
# From project root
node scripts/test-bedrock.mjs
```

You should see responses from DeepSeek R1 via AWS Bedrock.

### 4. Start the Application

```bash
cd app
npm start
```

The application will now use AWS Bedrock instead of local Ollama.

## Configuration Options

### Environment Variables

```bash
# Enable Bedrock (required)
USE_BEDROCK=true

# AWS Configuration
AWS_REGION=us-east-1

# Model Selection
BEDROCK_MODEL_ID=us.deepseek.r1-v1:0
BEDROCK_FALLBACK_MODEL=us.meta.llama3-2-3b-instruct-v1:0

# Model Parameters
AI_CHAT_MODEL_TEMPERATURE=0.3
```

### Switching Between Ollama and Bedrock

**Use Bedrock (AWS):**
```bash
export USE_BEDROCK=true
```

**Use Ollama (Local):**
```bash
export USE_BEDROCK=false
# or just remove/comment the USE_BEDROCK line
```

## Cost Considerations

AWS Bedrock charges per token:
- **DeepSeek R1**: Check current pricing in AWS console
- **Llama 3.2 3B**: Lower cost fallback option

Monitor usage in AWS Cost Explorer.

## Troubleshooting

### 1. Access Denied Error
```
Error: AccessDeniedException
```
**Solution**: Enable model access in AWS Bedrock console:
- Go to https://console.aws.amazon.com/bedrock/
- Navigate to Model access
- Request access to DeepSeek R1

### 2. Credentials Error
```
Error: CredentialsProviderError
```
**Solution**: Configure AWS CLI:
```bash
aws configure
```

### 3. Region Error
```
Error: Model not available in region
```
**Solution**: Use us-east-1 or check model availability in your region.

## Architecture

```
┌─────────────────┐     ┌─────────────────┐
│  Parasol App    │     │   AWS Bedrock   │
│                 │     │                 │
│  ┌───────────┐  │     │  ┌───────────┐  │
│  │ LangChain │──┼─────┼─▶│DeepSeek R1│  │
│  └───────────┘  │     │  └───────────┘  │
│                 │     │  ┌───────────┐  │
│                 │     │  │ Llama 3.2 │  │
│                 │     │  └───────────┘  │
└─────────────────┘     └─────────────────┘
```

## Benefits of Using Bedrock

1. **No Local GPU Required**: Run powerful models without hardware
2. **Managed Service**: AWS handles scaling and availability
3. **Pay-per-use**: Only pay for what you use
4. **Enterprise Ready**: Built-in security and compliance
5. **Model Variety**: Access to multiple foundation models

## Monitoring

View logs:
```bash
# Application logs
cd app && npm start

# AWS CloudWatch logs (if configured)
aws logs tail /aws/bedrock/modelinvocations
```

## Support

- AWS Bedrock Documentation: https://docs.aws.amazon.com/bedrock/
- DeepSeek Documentation: https://api-docs.deepseek.com/
- Project Issues: Create an issue in the repository
