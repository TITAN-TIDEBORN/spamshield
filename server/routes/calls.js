const express = require('express');
const router = express.Router();
const { getRandomScenario, getScenarioByType, getDialogue } = require('../engine/scenarios');

// In-memory call history
let callHistory = [];
let nextId = 1;

// GET /api/calls - Get call history
router.get('/', (req, res) => {
  const { type, search, limit = 50 } = req.query;
  let results = [...callHistory].reverse();

  if (type && type !== 'all') {
    results = results.filter(c => c.classification === type);
  }
  if (search) {
    const q = search.toLowerCase();
    results = results.filter(c =>
      c.callerName.toLowerCase().includes(q) ||
      c.callerNumber.includes(q) ||
      (c.transcript || '').toLowerCase().includes(q)
    );
  }

  res.json({
    calls: results.slice(0, parseInt(limit)),
    total: results.length,
    stats: getStats(),
  });
});

// POST /api/calls - Log a completed call
router.post('/', (req, res) => {
  const call = {
    id: nextId++,
    timestamp: new Date().toISOString(),
    callerName: req.body.callerName || 'Unknown',
    callerNumber: req.body.callerNumber || 'Unknown',
    callerLabel: req.body.callerLabel || '',
    classification: req.body.classification || 'unknown',
    confidence: req.body.confidence || 0,
    riskScore: req.body.riskScore || 0,
    reasons: req.body.reasons || [],
    action: req.body.action || 'none',
    duration: req.body.duration || 0,
    transcript: req.body.transcript || '',
    messages: req.body.messages || [],
    language: req.body.language || 'en',
  };
  callHistory.push(call);
  res.status(201).json(call);
});

// POST /api/calls/simulate - Get a simulated call scenario
router.post('/simulate', (req, res) => {
  const { type } = req.body;
  const scenario = type ? getScenarioByType(type) : getRandomScenario();
  const dialogue = getDialogue(scenario.id);

  res.json({
    caller: scenario,
    dialogue,
  });
});

// GET /api/calls/stats - Get call statistics
router.get('/stats', (req, res) => {
  res.json(getStats());
});

function getStats() {
  const total = callHistory.length;
  const spam = callHistory.filter(c => c.classification === 'spam').length;
  const genuine = callHistory.filter(c => c.classification === 'genuine').length;
  const suspicious = callHistory.filter(c => c.classification === 'suspicious').length;
  const blocked = callHistory.filter(c => c.action === 'terminate').length;
  const forwarded = callHistory.filter(c => c.action === 'forward').length;
  const avgRisk = total > 0
    ? Math.round(callHistory.reduce((s, c) => s + (c.riskScore || 0), 0) / total)
    : 0;

  // Daily stats for charts (last 7 days)
  const dailyStats = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayCalls = callHistory.filter(c => c.timestamp.startsWith(dateStr));
    dailyStats.push({
      date: dateStr,
      total: dayCalls.length,
      spam: dayCalls.filter(c => c.classification === 'spam').length,
      genuine: dayCalls.filter(c => c.classification === 'genuine').length,
      suspicious: dayCalls.filter(c => c.classification === 'suspicious').length,
    });
  }

  return { total, spam, genuine, suspicious, blocked, forwarded, avgRisk, dailyStats };
}

module.exports = router;
