import { ChatOpenAI } from '@langchain/openai';
import { getBedrockModel, getBedrockModelWithFallback } from './bedrock-adapter.mjs';

export function getModel(options = {}) {
  // Check if we should use Bedrock instead of Ollama
  if (process.env.USE_BEDROCK === 'true') {
    return getBedrockModel(options);
  }
  
  // Original Ollama configuration
  const primaryModel = options.modelName || process.env.AI_CHAT_MODEL_NAME || 'deepseek-r1:latest';
  const fallbackModel = process.env.AI_CHAT_FALLBACK_MODEL || 'llama3.1:latest';
  const temperature = options.temperature || Number(process.env.AI_CHAT_MODEL_TEMPERATURE) || 0.3;
  
  console.log(`🤖 AI Model Config: Primary=${primaryModel}, Fallback=${fallbackModel}, Temp=${temperature}`);
  
  return new ChatOpenAI({
    temperature: temperature,
    openAIApiKey: options.openAIApiKey || process.env.OPENAI_API_KEY || 'EMPTY',
    modelName: primaryModel,
    configuration: {
      baseURL: options.baseURL || process.env.AI_CHAT_BASE_URL || 'http://localhost:11434/v1'
    }
  });
}

// Enhanced model with fallback support
export async function getModelWithFallback(options = {}) {
  // Check if we should use Bedrock
  if (process.env.USE_BEDROCK === 'true') {
    return getBedrockModelWithFallback(options);
  }
  
  // Original Ollama fallback logic
  const primaryModel = options.modelName || process.env.AI_CHAT_MODEL_NAME || 'deepseek-r1:latest';
  const fallbackModel = process.env.AI_CHAT_FALLBACK_MODEL || 'llama3.1:latest';
  const baseURL = options.baseURL || process.env.AI_CHAT_BASE_URL || 'http://localhost:11434/v1';
  
  try {
    // Try primary model first (DeepSeek V3.1)
    console.log(`🚀 Attempting to use primary model: ${primaryModel}`);
    const model = getModel({ ...options, modelName: primaryModel });
    
    // Test the model with a simple query
    await testModel(model);
    console.log(`✅ Primary model ${primaryModel} is working`);
    return model;
  } catch (error) {
    console.log(`⚠️ Primary model ${primaryModel} failed, trying fallback: ${fallbackModel}`);
    console.log(`Error: ${error.message}`);
    
    try {
      // Fallback to secondary model (Llama 3.1)
      const fallbackModelInstance = getModel({ ...options, modelName: fallbackModel });
      await testModel(fallbackModelInstance);
      console.log(`✅ Fallback model ${fallbackModel} is working`);
      return fallbackModelInstance;
    } catch (fallbackError) {
      console.error(`❌ Both models failed. Primary: ${error.message}, Fallback: ${fallbackError.message}`);
      throw new Error(`No available AI models. Primary (${primaryModel}) and fallback (${fallbackModel}) both failed.`);
    }
  }
}

// Test function to verify model availability
async function testModel(model) {
  const testResponse = await model.invoke("Test connection. Reply with 'OK' only.");
  if (!testResponse || !testResponse.content) {
    throw new Error("Model test failed - no response");
  }
  return true;
}
