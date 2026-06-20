const express = require('express');
const router = express.Router();
const db = require('../database');

// GET /api/users — liste tous les contacts
router.get('/', (req, res) => {
  const users = db.prepare('SELECT * FROM users ORDER BY id').all();
  res.json({ success: true, count: users.length, data: users });
});

// GET /api/users/:id — un contact par son id
router.get('/:id', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
  }
  res.json({ success: true, data: user });
});

// POST /api/users — créer un contact
router.post('/', (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'name et email sont requis' });
  }
  try {
    const result = db.prepare('INSERT INTO users (name, email) VALUES (?, ?)').run(name, email);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ success: false, message: 'Cet email est déjà utilisé' });
    }
    throw err;
  }
});

// PUT /api/users/:id — modifier un contact
router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
  }
  const name = req.body.name ?? existing.name;
  const email = req.body.email ?? existing.email;
  try {
    db.prepare('UPDATE users SET name = ?, email = ? WHERE id = ?').run(name, email, req.params.id);
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    res.json({ success: true, data: updated });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ success: false, message: 'Cet email est déjà utilisé' });
    }
    throw err;
  }
});

// DELETE /api/users/:id — supprimer un contact
router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
  }
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ success: true, data: existing });
});

// Permet à d'autres fichiers (ex: scheduler.js) de lire la liste actuelle
function getAllUsers() {
  return db.prepare('SELECT * FROM users ORDER BY id').all();
}

module.exports = router;
module.exports.getAllUsers = getAllUsers;
