// Pre-built call scenarios for simulation
const CALLER_PROFILES = {
  bankScam: {
    id: 'bank-scam-001',
    name: 'Unknown Caller',
    number: '+1-800-555-0199',
    type: 'spam',
    avatar: null,
    label: 'Bank Scam',
    language: 'en',
  },
  lotteryScam: {
    id: 'lottery-scam-001',
    name: 'Prize Center',
    number: '+44-20-7946-0958',
    type: 'fraud',
    avatar: null,
    label: 'Lottery Scam',
    language: 'en',
  },
  irsScam: {
    id: 'irs-scam-001',
    name: 'Government Agency',
    number: '+1-202-555-0147',
    type: 'fraud',
    avatar: null,
    label: 'IRS/Tax Scam',
    language: 'en',
  },
  techSupport: {
    id: 'tech-scam-001',
    name: 'Tech Support',
    number: '+1-888-555-0123',
    type: 'spam',
    avatar: null,
    label: 'Tech Support Scam',
    language: 'en',
  },
  genuineBusiness: {
    id: 'genuine-biz-001',
    name: 'Dr. Smith Office',
    number: '+1-555-234-5678',
    type: 'genuine',
    avatar: null,
    label: 'Doctor Appointment',
    language: 'en',
  },
  genuineDelivery: {
    id: 'genuine-del-001',
    name: 'FedEx Delivery',
    number: '+1-800-463-3339',
    type: 'genuine',
    avatar: null,
    label: 'Package Delivery',
    language: 'en',
  },
  suspiciousCall: {
    id: 'suspicious-001',
    name: 'Unknown',
    number: '+91-98765-43210',
    type: 'suspicious',
    avatar: null,
    label: 'Suspicious Caller',
    language: 'en',
  },
  hindiSpam: {
    id: 'hindi-spam-001',
    name: 'Unknown Caller',
    number: '+91-11-2345-6789',
    type: 'spam',
    avatar: null,
    label: 'Loan Offer Spam',
    language: 'hi',
  },
};

const DIALOGUE_SCRIPTS = {
  'bank-scam-001': [
    { role: 'caller', text: 'Hello, this is the fraud department of your bank. We have detected suspicious activity on your account.' },
    { role: 'caller', text: 'For your security, we need to verify your identity. Can you please confirm your account number?' },
    { role: 'caller', text: 'We also need the last four digits of your social security number to proceed.' },
    { role: 'caller', text: 'This is urgent. If we do not verify within the next 10 minutes, your account will be frozen.' },
    { role: 'caller', text: 'I understand your concern, but this is a standard security procedure. Please provide the information immediately.' },
  ],
  'lottery-scam-001': [
    { role: 'caller', text: 'Congratulations! You have been selected as the winner of our international lottery worth 5 million dollars!' },
    { role: 'caller', text: 'To claim your prize, we just need a small processing fee of 500 dollars.' },
    { role: 'caller', text: 'You can pay via wire transfer or gift cards. The processing fee is required by law.' },
    { role: 'caller', text: 'This offer expires today. If you do not claim now, your prize will be forfeited.' },
    { role: 'caller', text: 'I assure you this is legitimate. We are authorized by the International Lottery Commission.' },
  ],
  'irs-scam-001': [
    { role: 'caller', text: 'This is an urgent notification from the Internal Revenue Service. You owe back taxes of $4,500.' },
    { role: 'caller', text: 'A warrant has been issued for your arrest. You must pay immediately to avoid legal action.' },
    { role: 'caller', text: 'You can resolve this right now by purchasing prepaid gift cards and providing the codes.' },
    { role: 'caller', text: 'If you do not comply, local law enforcement will be at your door within 2 hours.' },
    { role: 'caller', text: 'This is your final warning. Do you want to resolve this now or face the consequences?' },
  ],
  'tech-scam-001': [
    { role: 'caller', text: 'Hello, I am calling from Microsoft Technical Support. We have detected a virus on your computer.' },
    { role: 'caller', text: 'Your computer is sending error reports to our server. This is very dangerous for your personal data.' },
    { role: 'caller', text: 'I need you to go to your computer and press the Windows key and R to open a command prompt.' },
    { role: 'caller', text: 'I will need remote access to fix this issue. Please download our support tool from this website.' },
    { role: 'caller', text: 'The repair service costs $299. We accept credit cards and gift cards.' },
  ],
  'genuine-biz-001': [
    { role: 'caller', text: 'Hello, this is calling from Dr. Smith\'s office. I\'m calling to confirm your appointment scheduled for tomorrow at 2 PM.' },
    { role: 'caller', text: 'We just need to confirm you\'ll be attending. Will you be able to make it?' },
    { role: 'caller', text: 'Perfect. Please remember to bring your insurance card and arrive 15 minutes early for paperwork.' },
    { role: 'caller', text: 'If you have any questions, feel free to call us back at the office. Have a great day!' },
  ],
  'genuine-del-001': [
    { role: 'caller', text: 'Hello, this is FedEx calling about your package delivery. We have a package that requires a signature.' },
    { role: 'caller', text: 'The tracking number ends in 4567. We attempted delivery today but no one was available.' },
    { role: 'caller', text: 'Would you like to schedule a redelivery or pick it up at our facility?' },
    { role: 'caller', text: 'Great, we\'ll attempt delivery again tomorrow between 9 AM and 12 PM. Thank you!' },
  ],
  'suspicious-001': [
    { role: 'caller', text: 'Hello, am I speaking with the account holder? I have an important business opportunity for you.' },
    { role: 'caller', text: 'I represent a financial consulting firm. We can help you earn guaranteed returns of 30% per month.' },
    { role: 'caller', text: 'We just need an initial investment of $1,000 to get started. This is a limited time offer.' },
    { role: 'caller', text: 'Many of our clients have already doubled their money. Can I sign you up today?' },
    { role: 'caller', text: 'I understand your hesitation. Let me give you my manager\'s number so you can verify our legitimacy.' },
  ],
  'hindi-spam-001': [
    { role: 'caller', text: 'Namaste, hum aapko ek special personal loan offer ke baare mein baat karna chahte hain.' },
    { role: 'caller', text: 'Aapko 10 lakh rupees ka loan mil sakta hai, zero interest ke saath, bas ek chhota processing fee hai.' },
    { role: 'caller', text: 'Yeh offer sirf aaj ke liye hai. Aapko abhi apply karna hoga.' },
    { role: 'caller', text: 'Bus aapka Aadhaar number aur bank account details chahiye processing ke liye.' },
  ],
};

function getRandomScenario() {
  const keys = Object.keys(CALLER_PROFILES);
  const key = keys[Math.floor(Math.random() * keys.length)];
  return CALLER_PROFILES[key];
}

function getScenarioByType(type) {
  const matching = Object.values(CALLER_PROFILES).filter(p => p.type === type);
  if (matching.length === 0) return getRandomScenario();
  return matching[Math.floor(Math.random() * matching.length)];
}

function getDialogue(callerId) {
  return DIALOGUE_SCRIPTS[callerId] || [];
}

module.exports = {
  CALLER_PROFILES,
  DIALOGUE_SCRIPTS,
  getRandomScenario,
  getScenarioByType,
  getDialogue,
};
