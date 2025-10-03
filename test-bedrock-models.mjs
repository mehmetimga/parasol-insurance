import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';

console.log('🧪 Testing AWS Bedrock Model Access\n');

const client = new BedrockRuntimeClient({
  region: 'us-east-1',
  credentials: fromNodeProviderChain()
});

const models = [
  'us.deepseek.r1-v1:0',
  'us.meta.llama3-2-3b-instruct-v1:0', 
  'us.meta.llama3-2-1b-instruct-v1:0',
  'meta.llama3-2-3b-instruct-v1:0',
  'meta.llama3-2-1b-instruct-v1:0'
];

async function testModel(modelId) {
  console.log(`Testing ${modelId}...`);
  
  try {
    const command = new InvokeModelCommand({
      modelId: modelId,
      body: JSON.stringify({
        prompt: "Hello! Reply with 'OK' only.",
        max_gen_len: 10,
        temperature: 0.1
      }),
      contentType: 'application/json',
      accept: 'application/json'
    });

    const response = await client.send(command);
    const result = JSON.parse(new TextDecoder().decode(response.body));
    
    console.log(`✅ ${modelId} works!`);
    console.log(`   Response: ${result.generation || result.response || JSON.stringify(result).substring(0, 100)}`);
    return true;
  } catch (error) {
    console.log(`❌ ${modelId} failed: ${error.message}`);
    return false;
  }
}

console.log('Testing models...\n');

let workingModel = null;
for (const model of models) {
  if (await testModel(model)) {
    workingModel = model;
    break;
  }
  console.log('');
}

if (workingModel) {
  console.log(`\n✅ Found working model: ${workingModel}`);
  console.log('\n📝 Update your app/.env file:');
  console.log(`BEDROCK_MODEL_ID = '${workingModel}'`);
} else {
  console.log('\n❌ No working models found');
  console.log('\nPlease check:');
  console.log('1. You have model access enabled in AWS Bedrock console');
  console.log('2. Your AWS credentials have the right permissions');
  console.log('3. Visit: https://console.aws.amazon.com/bedrock/');
}
