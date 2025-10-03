#!/usr/bin/env node

import { config } from 'dotenv';
import { join } from 'path';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';

// Load environment variables
config({ path: join(process.cwd(), 'app', '.env.bedrock') });

console.log('🧪 Testing AWS Bedrock Connection with DeepSeek R1\n');
console.log(`Region: ${process.env.AWS_REGION || 'us-east-1'}`);
console.log(`Model: ${process.env.BEDROCK_MODEL_ID || 'us.deepseek.r1-v1:0'}`);
console.log('=' .repeat(60));

const client = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || 'us-east-1',
});

async function testDeepSeekR1() {
  const modelId = process.env.BEDROCK_MODEL_ID || 'us.deepseek.r1-v1:0';
  
  const prompts = [
    "Hello! Confirm you are DeepSeek R1 in 5 words.",
    "What is 25 + 17?",
    "Explain insurance claims in one sentence."
  ];

  for (const prompt of prompts) {
    console.log(`\n📝 Prompt: "${prompt}"`);
    console.log('-'.repeat(60));
    
    try {
      const payload = {
        prompt: prompt,
        max_tokens: 100,
        temperature: 0.3
      };

      const command = new InvokeModelCommand({
        modelId: modelId,
        body: JSON.stringify(payload),
        contentType: 'application/json',
        accept: 'application/json'
      });

      const response = await client.send(command);
      const result = JSON.parse(new TextDecoder().decode(response.body));
      
      // Handle different response formats
      let output;
      if (result.generation) {
        output = result.generation;
      } else if (result.choices && result.choices[0]) {
        output = result.choices[0].text || result.choices[0].message?.content;
      } else if (result.response) {
        output = result.response;
      } else {
        output = JSON.stringify(result, null, 2);
      }
      
      console.log(`🤖 Response: ${output}`);
      
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
      if (error.name === 'AccessDeniedException') {
        console.log('\n⚠️  Make sure you have access to DeepSeek R1 in AWS Bedrock');
        console.log('   Visit: https://console.aws.amazon.com/bedrock/');
      } else if (error.name === 'CredentialsProviderError') {
        console.log('\n⚠️  AWS credentials not found. Run: aws configure');
      }
    }
  }
}

// Test the connection
testDeepSeekR1().then(() => {
  console.log('\n✅ Bedrock test complete!');
  console.log('\nTo use Bedrock in the app:');
  console.log('1. Copy app/.env.bedrock to app/.env');
  console.log('2. Run: cd app && npm install');
  console.log('3. Run: npm start');
}).catch(error => {
  console.error('\n❌ Test failed:', error);
  process.exit(1);
});
