const express = require('express');
const router = express.Router();
const { generateResponse } = require('../engine/conversationAI');
const { classifyTranscript } = require('../engine/classifier');

// POST /api/classify - Classify transcript
router.post('/', (req, res) => {
  const { messages, sensitivity = 50 } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array is required' });
  }

  const classification = classifyTranscript(messages);
  res.json(classification);
});

// POST /api/classify/respond - Generate AI response
router.post('/respond', (req, res) => {
  const { messages, sensitivity = 50 } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array is required' });
  }

  const result = generateResponse(messages, sensitivity);
  res.json(result);
});

module.exports = router;
