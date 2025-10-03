import WebSocket from 'ws';

console.log('🧪 Testing Parasol Insurance Chat with AWS Bedrock...\n');

// Wait for server to start
await new Promise(resolve => setTimeout(resolve, 3000));

const ws = new WebSocket('ws://localhost:8005/ws/query');

ws.on('open', () => {
  console.log('✅ WebSocket connected');
  
  // Send a test message similar to what the UI would send
  const testMessage = {
    claimId: '1',
    query: 'What happened in this accident? Give me a brief summary.',
    claim: `
      On January 2nd, 1955, at around 3:30 PM, a car accident occurred at the intersection of Colima Road and Azusa Avenue in Hill Valley. The involved parties were Marty McFly, driving a silver Delorean DMC-12 (OUTA-TIME), and Biff Tanner in a blue Type 2 Volkswagen Bus (BIF-RULZ).
      
      Marty was heading south on Colima Road when Biff failed to stop at the red traffic signal on Azusa Avenue, causing a collision with Marty's vehicle. Both drivers exchanged information and took photos of the accident scene, which included damages to the front driver and passenger side of Marty's Delorean DMC-12 and the front driver's side of Biff's Volkswagen Bus. No injuries were reported.
    `,
    inceptionDate: '1954-09-30'
  };
  
  console.log('📤 Sending test query to AI...');
  ws.send(JSON.stringify(testMessage));
});

ws.on('message', (data) => {
  const message = data.toString();
  
  if (message === 'PING') {
    console.log('🏓 Received PING');
  } else {
    console.log('🤖 AI Response:', message.substring(0, 200) + '...');
  }
});

ws.on('error', (error) => {
  console.error('❌ WebSocket error:', error.message);
});

ws.on('close', () => {
  console.log('🔌 WebSocket closed');
  process.exit(0);
});

// Timeout after 30 seconds
setTimeout(() => {
  console.log('\n⏱️ Test timed out after 30 seconds');
  ws.close();
  process.exit(0);
}, 30000);
