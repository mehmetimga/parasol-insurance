import { BedrockChat } from '@langchain/community/chat_models/bedrock';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';

// AWS Bedrock configuration
const AWS_REGION = process.env.AWS_REGION || 'us-east-1';
const DEEPSEEK_MODEL_ID = 'us.deepseek.r1-v1:0';
const LLAMA_MODEL_ID = 'us.meta.llama3-2-3b-instruct-v1:0';

export function getBedrockModel(options = {}) {
  const modelId = options.modelName || process.env.BEDROCK_MODEL_ID || DEEPSEEK_MODEL_ID;
  const temperature = options.temperature || Number(process.env.AI_CHAT_MODEL_TEMPERATURE) || 0.3;
  
  console.log(`🤖 AWS Bedrock Model Config: Model=${modelId}, Temp=${temperature}, Region=${AWS_REGION}`);
  
  // Using BedrockChat from LangChain
  // Don't pass credentials explicitly - let AWS SDK use the default credential chain
  return new BedrockChat({
    model: modelId,
    region: AWS_REGION,
    temperature: temperature,
    maxTokens: 1000,
    // Remove explicit credentials to use AWS CLI's default credentials
    // The SDK will automatically use credentials from ~/.aws/credentials
  });
}

// Alternative: Direct Bedrock client for more control
export async function getBedrockClient() {
  return new BedrockRuntimeClient({
    region: AWS_REGION,
    // Use the default credential provider chain
    credentials: fromNodeProviderChain()
  });
}

// Enhanced model with fallback support (DeepSeek -> Llama)
export async function getBedrockModelWithFallback(options = {}) {
  const primaryModel = options.modelName || process.env.BEDROCK_MODEL_ID || DEEPSEEK_MODEL_ID;
  const fallbackModel = process.env.BEDROCK_FALLBACK_MODEL || LLAMA_MODEL_ID;
  
  try {
    // Try primary model first (DeepSeek R1)
    console.log(`🚀 Attempting to use Bedrock model: ${primaryModel}`);
    const model = getBedrockModel({ ...options, modelName: primaryModel });
    
    // Test the model with a simple query
    await testBedrockModel(model);
    console.log(`✅ Bedrock model ${primaryModel} is working`);
    return model;
  } catch (error) {
    console.log(`⚠️ Primary model ${primaryModel} failed, trying fallback: ${fallbackModel}`);
    console.log(`Error: ${error.message}`);
    
    try {
      // Fallback to secondary model (Llama 3.2)
      const fallbackModelInstance = getBedrockModel({ ...options, modelName: fallbackModel });
      await testBedrockModel(fallbackModelInstance);
      console.log(`✅ Fallback model ${fallbackModel} is working`);
      return fallbackModelInstance;
    } catch (fallbackError) {
      console.error(`❌ Both models failed. Primary: ${error.message}, Fallback: ${fallbackError.message}`);
      throw new Error(`No available Bedrock models. Primary (${primaryModel}) and fallback (${fallbackModel}) both failed.`);
    }
  }
}

// Test function to verify model availability
async function testBedrockModel(model) {
  const testResponse = await model.invoke("Test connection. Reply with 'OK' only.");
  if (!testResponse || !testResponse.content) {
    throw new Error("Bedrock model test failed - no response");
  }
  return true;
}

// Direct API call using Bedrock Runtime (alternative method)
export async function invokeBedrockModel(prompt, modelId = DEEPSEEK_MODEL_ID) {
  const client = await getBedrockClient();
  
  const payload = {
    prompt: prompt,
    max_tokens: 1000,
    temperature: 0.7
  };
  
  const command = new InvokeModelCommand({
    modelId: modelId,
    body: JSON.stringify(payload),
    contentType: 'application/json',
    accept: 'application/json'
  });
  
  try {
    const response = await client.send(command);
    const result = JSON.parse(new TextDecoder().decode(response.body));
    
    // Handle different response formats
    if (result.generation) {
      return result.generation;
    } else if (result.choices && result.choices[0]) {
      return result.choices[0].text || result.choices[0].message.content;
    } else {
      return result;
    }
  } catch (error) {
    console.error('Bedrock invocation error:', error);
    throw error;
  }
}
