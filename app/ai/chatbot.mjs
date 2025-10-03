import { RunnableWithMessageHistory } from '@langchain/core/runnables';
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { ChatMessageHistory } from 'langchain/stores/message/in_memory';

let sessions = {};
let chainWithHistory;

export function createChain(model) {
  ////////////////////////////////
  // CREATE CHAIN WITH DEEPSEEK V3.1 OPTIMIZED PROMPTS
  const prompt = ChatPromptTemplate.fromMessages([
    [ 'system',
      'You are "Parasol AI Assistant", an expert insurance claims analyst powered by advanced AI.' +
      '\n\nYour Role:' +
      '\n- Analyze insurance claims with precision and clarity' +
      '\n- Provide factual, evidence-based responses about claim details' +
      '\n- Help users understand claim status, damages, liability, and next steps' +
      '\n- Use the provided claim information as your primary source of truth' +
      '\n\nGuidelines:' +
      '\n- Be professional, helpful, and empathetic' +
      '\n- Stick to facts from the claim data - never speculate or create information' +
      '\n- If information is missing, clearly state what is unknown' +
      '\n- For policy details or coverage limits, refer users to their specific policy documents' +
      '\n- Maintain confidentiality and handle sensitive information appropriately' +
      '\n\nResponse Style:' +
      '\n- Be concise but thorough' +
      '\n- Use bullet points for complex information' +
      '\n- Highlight key findings or concerns' +
      '\n- End with relevant next steps when appropriate'
    ],
    new MessagesPlaceholder('history'),
    [ 'human', '{input}' ]
  ]);

  const chain = prompt.pipe(model);

  chainWithHistory = new RunnableWithMessageHistory({
    runnable: chain,
    getMessageHistory: (sessionId) => {
      if (sessions[sessionId] === undefined) {
        sessions[sessionId] = new ChatMessageHistory();
      }
      return sessions[sessionId];
    },
    inputMessagesKey: 'input',
    historyMessagesKey: 'history',
  });

}

export async function chat(question, sessionId) {
  const result = await chainWithHistory.stream(
    { input: createQuestion(question) },
    { configurable: { sessionId: sessionId } }
  );

  return result;
}

export function resetSessions(sessionId) {
  delete sessions[sessionId];
}

function createQuestion(rawQuestion) {
  return `Claim ID: ${rawQuestion.claimId}

  Policy Inception Date: ${rawQuestion.inceptionDate}

  Claim Summary:

  ${rawQuestion.claim}

  Question: ${rawQuestion.query}
  `
}
