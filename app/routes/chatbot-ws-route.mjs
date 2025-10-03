import { getModel, getModelWithFallback } from '../ai/ai.mjs';
import {  createChain, chat, resetSessions } from '../ai/chatbot.mjs';

async function chatbotWSRoute (fastify, options) {
  fastify.get('/ws/query', { websocket: true }, async (ws, req) => {
    const controller = new AbortController();

    ws.on('close', () => {
      resetSessions(ws);
      controller.abort();
      console.log('🔌 WebSocket connection closed');
    });

    ws.on('error', (err) => {
      console.error('🚨 WebSocket error:', err);
    });

    ws.on('message', async (data) => {
      const stringData = data.toString();

      // This should be JSON
      let JSONmessage;
      try {
        JSONmessage = JSON.parse(stringData);
      } catch(err) {
        console.log('❌ JSON parse error:', err);
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Invalid JSON message format'
        }));
        return;
      }

      console.log('💬 Query from Client:', JSONmessage);
      console.log('🚀 Starting AI processing...', new Date());

      try {
        const answerStream = await chat(JSONmessage, ws);

        for await (const chunk of answerStream) {
          const content = chunk.content || chunk.answer || '';
          console.log(`🤖 AI Response chunk: ${content.substring(0, 100)}...`);

          const formattedAnswer = {
            type: 'token',
            token: content,
            source: 'DeepSeek-V3.1 / Llama-3.1'
          };

          ws.send(JSON.stringify(formattedAnswer));
        }
      } catch (err) {
        console.error('🚨 Chat processing error:', err);
        ws.send(JSON.stringify({
          type: 'error',
          message: 'AI processing failed. Please try again.',
          details: err.message
        }));
      }

      console.log('✅ AI processing complete', new Date());
    });

    // AI Related Setup with enhanced fallback support
    try {
      console.log('🤖 Initializing AI models...');
      const model = await getModelWithFallback();
      const boundModel = model.bind({ signal: controller.signal });
      createChain(boundModel);
      console.log('✅ AI chain created successfully');
    } catch (err) {
      console.error('🚨 Failed to initialize AI models:', err);
      ws.send(JSON.stringify({
        type: 'error',
        message: 'AI service unavailable. Please try again later.',
        details: err.message
      }));
    }
  });
}

export default chatbotWSRoute;
