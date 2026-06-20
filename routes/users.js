const express = require('express');
const router = express.Router();

// Base de données simulée (tableau en mémoire)
let users = [
  { id: 1, name: 'Alice', email: 'alice@example.com' },
  { id: 2, name: 'Bob',   email: 'bob@example.com'   },
];
let nextId = 3;

// GET /api/users — liste tous les utilisateurs
router.get('/', (req, res) => {
  res.json({ success: true, count: users.length, data: users });
});

// GET /api/users/:id — un utilisateur par son id
router.get('/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) {
    return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
  }
  res.json({ success: true, data: user });
});

// POST /api/users — créer un utilisateur
router.post('/', (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'name et email sont requis' });
  }
  const user = { id: nextId++, name, email };
  users.push(user);
  res.status(201).json({ success: true, data: user });
});

// PUT /api/users/:id — modifier un utilisateur
router.put('/:id', (req, res) => {
  const index = users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
  }
  users[index] = { ...users[index], ...req.body, id: users[index].id };
  res.json({ success: true, data: users[index] });
});

// DELETE /api/users/:id — supprimer un utilisateur
router.delete('/:id', (req, res) => {
  const index = users.findIndex(u => u.id === parseInt(req.params.id));
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
  }
  const deleted = users.splice(index, 1)[0];
  res.json({ success: true, data: deleted });
});
// Permet à d'autres fichiers (ex: scheduler.js) de lire la liste actuelle
function getAllUsers() {
  return users;
}

module.exports = router;
module.exports.getAllUsers = getAllUsers;