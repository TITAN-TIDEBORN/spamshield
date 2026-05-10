// AI Conversation Response Generator
const { classifyTranscript } = require('./classifier');

const VERIFICATION_QUESTIONS = [
  'Can you please tell me the name of the organization you are calling from?',
  'Could you provide a callback number so I can verify your identity?',
  'What is the reference number for this call?',
  'Can you spell out the full name of the company you represent?',
  'I would like to verify this call. Can you hold while I contact your organization directly?',
];

const SPAM_RESPONSES = [
  'I appreciate your call, but I am not interested. Please remove this number from your list.',
  'Thank you for calling, but I do not share personal information over the phone. Goodbye.',
  'I am aware this is a scam attempt. This call has been recorded. Do not call again.',
  'I will not be providing any financial information. This call is being monitored.',
  'I have reported this number to the authorities. Please do not call again.',
];

const GENUINE_RESPONSES = [
  'Thank you for calling. Let me connect you with the person you are trying to reach.',
  'I appreciate the call. One moment while I transfer you.',
  'Thank you, I will make sure this message is passed along.',
];

const NEUTRAL_RESPONSES = [
  'I see. Could you tell me more about the purpose of your call?',
  'Thank you for that information. How can I help you further?',
  'I understand. Let me note that down.',
  'Could you please repeat that? I want to make sure I have it right.',
];

function generateResponse(messages, sensitivity = 50) {
  const classification = classifyTranscript(messages);
  const callerMsgCount = messages.filter(m => m.role === 'caller').length;

  // Adjust thresholds based on sensitivity (0-100, higher = more aggressive detection)
  const sensitivityFactor = sensitivity / 50;

  let response;
  let action = 'continue';

  if (classification.classification === 'spam' || 
      (classification.riskScore * sensitivityFactor >= 50)) {
    // High risk - respond and terminate
    response = SPAM_RESPONSES[Math.min(callerMsgCount - 1, SPAM_RESPONSES.length - 1)] 
      || SPAM_RESPONSES[SPAM_RESPONSES.length - 1];
    
    if (callerMsgCount >= 2 || classification.riskScore >= 60) {
      action = 'terminate';
    }
  } else if (classification.classification === 'suspicious' || 
             (classification.riskScore * sensitivityFactor >= 25)) {
    // Medium risk - ask verification questions
    const qIdx = Math.min(callerMsgCount - 1, VERIFICATION_QUESTIONS.length - 1);
    response = VERIFICATION_QUESTIONS[qIdx] || VERIFICATION_QUESTIONS[0];
    
    if (callerMsgCount >= 4) {
      action = 'terminate';
      response = 'I was unable to verify your identity. For security purposes, I am ending this call.';
    }
  } else if (classification.classification === 'genuine') {
    // Low risk - forward to user
    response = GENUINE_RESPONSES[Math.min(callerMsgCount - 1, GENUINE_RESPONSES.length - 1)]
      || GENUINE_RESPONSES[0];
    
    if (callerMsgCount >= 2) {
      action = 'forward';
    }
  } else {
    // Unknown - gather more info
    response = NEUTRAL_RESPONSES[Math.min(callerMsgCount - 1, NEUTRAL_RESPONSES.length - 1)]
      || NEUTRAL_RESPONSES[0];
  }

  return {
    response,
    action,
    classification,
  };
}

module.exports = { generateResponse };
