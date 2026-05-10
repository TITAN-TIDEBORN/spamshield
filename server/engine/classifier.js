// AI Classification Engine - Keyword + Context + Pattern Analysis

const SPAM_KEYWORDS = [
  'account number', 'social security', 'ssn', 'credit card', 'wire transfer',
  'gift card', 'prepaid card', 'bank details', 'pin number', 'password',
  'aadhaar', 'pan card', 'otp', 'verification code',
];

const URGENCY_PHRASES = [
  'urgent', 'immediately', 'right now', 'expires today', 'final warning',
  'last chance', 'within 2 hours', 'act now', 'limited time', 'don\'t delay',
  'your account will be frozen', 'warrant', 'arrest', 'legal action',
  'law enforcement', 'consequences',
];

const SCAM_PATTERNS = [
  'you have won', 'congratulations', 'selected as winner', 'lottery',
  'prize', 'million dollars', 'processing fee', 'claim your',
  'guaranteed returns', 'double your money', 'zero interest',
  'virus on your computer', 'detected suspicious activity',
  'remote access', 'download our', 'fraud department',
  'owe back taxes', 'irs', 'internal revenue',
];

const GENUINE_PATTERNS = [
  'appointment', 'confirm your', 'scheduled for', 'reminder',
  'delivery', 'package', 'tracking number', 'redelivery',
  'insurance card', 'have a great day', 'call us back',
  'follow up', 'results are ready',
];

const FINANCIAL_REQUEST_PATTERNS = [
  'pay', 'send money', 'transfer', 'fee', 'cost', 'charge',
  'investment', 'deposit', 'payment',
];

function classifyTranscript(messages) {
  const fullText = messages
    .filter(m => m.role === 'caller')
    .map(m => m.text.toLowerCase())
    .join(' ');

  let spamScore = 0;
  let genuineScore = 0;
  let reasons = [];

  // Check spam keywords (personal info requests)
  SPAM_KEYWORDS.forEach(kw => {
    if (fullText.includes(kw)) {
      spamScore += 15;
      reasons.push(`Requests sensitive information: "${kw}"`);
    }
  });

  // Check urgency phrases
  let urgencyCount = 0;
  URGENCY_PHRASES.forEach(phrase => {
    if (fullText.includes(phrase)) {
      urgencyCount++;
      spamScore += 10;
    }
  });
  if (urgencyCount > 0) {
    reasons.push(`Uses ${urgencyCount} urgency/pressure tactic(s)`);
  }

  // Check scam patterns
  SCAM_PATTERNS.forEach(pattern => {
    if (fullText.includes(pattern)) {
      spamScore += 20;
      reasons.push(`Matches known scam pattern: "${pattern}"`);
    }
  });

  // Check genuine patterns
  GENUINE_PATTERNS.forEach(pattern => {
    if (fullText.includes(pattern)) {
      genuineScore += 15;
      reasons.push(`Contains legitimate indicator: "${pattern}"`);
    }
  });

  // Check for financial requests
  let financialCount = 0;
  FINANCIAL_REQUEST_PATTERNS.forEach(pattern => {
    if (fullText.includes(pattern)) {
      financialCount++;
    }
  });
  if (financialCount >= 2) {
    spamScore += 15;
    reasons.push('Multiple financial requests detected');
  }

  // Message count analysis - too many pushy messages = suspicious
  const callerMessages = messages.filter(m => m.role === 'caller');
  if (callerMessages.length >= 4 && spamScore > 20) {
    spamScore += 10;
    reasons.push('Persistent caller with extended conversation');
  }

  // Calculate final scores
  const totalScore = Math.max(spamScore - genuineScore, 0);
  let classification, confidence;

  if (totalScore >= 50) {
    classification = 'spam';
    confidence = Math.min(95, 60 + totalScore * 0.5);
  } else if (totalScore >= 25) {
    classification = 'suspicious';
    confidence = Math.min(85, 40 + totalScore);
  } else {
    classification = 'genuine';
    confidence = Math.max(50, 90 - totalScore * 2);
  }

  // Deduplicate reasons
  reasons = [...new Set(reasons)];

  return {
    classification,
    confidence: Math.round(confidence),
    riskScore: Math.min(100, totalScore),
    reasons: reasons.slice(0, 5),
    analyzedMessages: callerMessages.length,
  };
}

module.exports = { classifyTranscript };
