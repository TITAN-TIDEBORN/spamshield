const express = require('express');
const router = express.Router();

// In-memory contacts storage
let contacts = {
  trusted: [
    { id: 1, name: 'Dr. Smith Office', number: '+1-555-234-5678' },
    { id: 2, name: 'Mom', number: '+1-555-111-2222' },
  ],
  blocked: [
    { id: 3, name: 'Spam Caller', number: '+1-800-555-0199' },
  ],
};
let nextContactId = 4;

// GET /api/contacts
router.get('/', (req, res) => {
  res.json(contacts);
});

// POST /api/contacts/trusted
router.post('/trusted', (req, res) => {
  const { name, number } = req.body;
  if (!name || !number) return res.status(400).json({ error: 'name and number required' });
  const contact = { id: nextContactId++, name, number };
  contacts.trusted.push(contact);
  res.status(201).json(contact);
});

// POST /api/contacts/blocked
router.post('/blocked', (req, res) => {
  const { name, number } = req.body;
  if (!name || !number) return res.status(400).json({ error: 'name and number required' });
  const contact = { id: nextContactId++, name, number };
  contacts.blocked.push(contact);
  res.status(201).json(contact);
});

// DELETE /api/contacts/:type/:id
router.delete('/:type/:id', (req, res) => {
  const { type, id } = req.params;
  if (type !== 'trusted' && type !== 'blocked') {
    return res.status(400).json({ error: 'type must be trusted or blocked' });
  }
  contacts[type] = contacts[type].filter(c => c.id !== parseInt(id));
  res.json({ success: true });
});

module.exports = router;
