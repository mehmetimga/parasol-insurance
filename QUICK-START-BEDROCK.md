# Quick Start: Using AWS Bedrock with DeepSeek R1

## 🚀 3-Step Setup

### 1. Copy Bedrock Configuration
```bash
cp app/.env.bedrock app/.env
```

### 2. Install Dependencies (if needed)
```bash
cd app
npm install @aws-sdk/client-bedrock-runtime @langchain/community
```

### 3. Start the Application
```bash
npm start
```

## ✅ That's it!

Your Parasol Insurance app is now using:
- **DeepSeek R1** via AWS Bedrock (primary)
- **Llama 3.2 3B** via AWS Bedrock (fallback)

## 🔄 Switch Back to Local Ollama

Just edit `app/.env` and set:
```bash
USE_BEDROCK=false
# or remove the USE_BEDROCK line
```

## 📊 Monitor Usage

Check AWS Console:
- https://console.aws.amazon.com/bedrock/
- View model invocation metrics
- Monitor costs in Cost Explorer

## 🧪 Test the Setup

Open http://localhost:8005 and:
1. Click on any insurance claim
2. Open the AI chat
3. Ask questions about the claim
4. Watch the console logs for Bedrock confirmations

## ⚠️ Troubleshooting

**If you see "Access Denied":**
- Enable DeepSeek R1 model access in AWS Bedrock console

**If you see "Credentials Error":**
- Run: `aws configure`
- Ensure your AWS CLI is set up correctly

**If npm install fails:**
- You might have a Node.js version issue
- The app should still work if you have existing node_modules
