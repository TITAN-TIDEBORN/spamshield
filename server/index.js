const express = require('express');
const cors = require('cors');
const callsRouter = require('./routes/calls');
const classifyRouter = require('./routes/classify');
const contactsRouter = require('./routes/contacts');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/calls', callsRouter);
app.use('/api/classify', classifyRouter);
app.use('/api/contacts', contactsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Export the app for Vercel
module.exports = app;

// Only listen if not running as a serverless function
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`SpamShield API server running on port ${PORT}`);
  });
}
