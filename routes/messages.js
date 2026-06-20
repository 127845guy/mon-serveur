const express = require('express');
const router = express.Router();
const db = require('../database');

// GET /api/messages — liste tous les messages, avec le nom/email du contact lié
router.get('/', (req, res) => {
  const messages = db.prepare(`
    SELECT messages.id, messages.message, messages.created_at,
           users.id AS user_id, users.name, users.email
    FROM messages
    JOIN users ON users.id = messages.user_id
    ORDER BY messages.created_at DESC
  `).all();
  res.json({ success: true, count: messages.length, data: messages });
});

// GET /api/messages/:id — un message précis
router.get('/:id', (req, res) => {
  const message = db.prepare(`
    SELECT messages.id, messages.message, messages.created_at,
           users.id AS user_id, users.name, users.email
    FROM messages
    JOIN users ON users.id = messages.user_id
    WHERE messages.id = ?
  `).get(req.params.id);
  if (!message) {
    return res.status(404).json({ success: false, message: 'Message introuvable' });
  }
  res.json({ success: true, data: message });
});

// POST /api/messages — créer un message lié à un contact existant
router.post('/', (req, res) => {
  const { user_id, message } = req.body;
  if (!user_id || !message) {
    return res.status(400).json({ success: false, message: 'user_id et message sont requis' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(user_id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'Contact introuvable pour ce user_id' });
  }

  const result = db.prepare('INSERT INTO messages (user_id, message) VALUES (?, ?)').run(user_id, message);
  const created = db.prepare(`
    SELECT messages.id, messages.message, messages.created_at,
           users.id AS user_id, users.name, users.email
    FROM messages
    JOIN users ON users.id = messages.user_id
    WHERE messages.id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json({ success: true, data: created });
});

// DELETE /api/messages/:id — supprimer un message
router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM messages WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Message introuvable' });
  }
  db.prepare('DELETE FROM messages WHERE id = ?').run(req.params.id);
  res.json({ success: true, data: existing });
});

module.exports = router;
