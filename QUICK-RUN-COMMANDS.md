# Quick Run Commands - AWS Bedrock Version

## ⚡ Copy & Paste Commands

Just run these commands in your terminal:

```bash
# Go to app directory
cd /Users/mehmetimga/ai-campions/parasol-insurance-nodejs/app

# Build the frontend (only needed once)
npm run buildui

# Start the application
npm start
```

That's it! No Docker, no Ollama, no local LLM needed!

## 🎯 What You'll See

1. **Building WebUI**: First time takes 2-3 minutes
2. **Server starts**: Should see "Server listening at http://0.0.0.0:8005"
3. **Open browser**: Go to http://localhost:8005

## ✅ You're Using

- **AI Model**: DeepSeek R1 (AWS Bedrock)
- **Fallback**: Llama 3.2 3B (AWS Bedrock)  
- **No local GPU/LLM required!**

## 🔍 Troubleshooting

**White page?**
- You forgot to run `npm run buildui`

**Can't find module?**
- Make sure you're in the `app` directory, not the project root

**AWS errors?**
- Check your AWS credentials: `aws configure`
- Verify Bedrock access in AWS Console
