const express = require('express');
const logger  = require('./middleware/logger');
const users   = require('./routes/users');
const messages = require('./routes/messages');
const { sendEmail } = require('./mailer');
const { startScheduledTasks, buildSummaryText } = require('./scheduler');

const app  = express();
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;

// ── Middleware globaux ────────────────────────────────────────────
app.use(express.json());       // parse le body JSON des requêtes POST/PUT
app.use(logger);               // log chaque requête dans le terminal

// ── Routes ───────────────────────────────────────────────────────
app.post('/api/envoyer-email', async (req, res) => {
  try {
    const { to, subject, message } = req.body;
    await sendEmail(to, subject, message);
    res.json({ success: true, message: 'Email envoyé !' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Échec de l\'envoi', error: err.message });
  }
});

app.post('/api/test-recap', async (req, res) => {
  try {
    const texte = buildSummaryText();
    await sendEmail(process.env.EMAIL_USER, 'Test récapitulatif', texte);
    res.json({ success: true, message: 'Récapitulatif envoyé !' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Échec de l\'envoi', error: err.message });
  }
});

app.use('/api/users', users);
app.use('/api/messages', messages);

// ── Route inconnue (404) ──────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route "${req.url}" introuvable` });
});

// ── Gestion d'erreurs (500) ───────────────────────────────────────
// Ce middleware a 4 paramètres — Express le détecte automatiquement
app.use((err, req, res, next) => {
  console.error('\x1b[31m[ERREUR]\x1b[0m', err.stack);
  res.status(500).json({ success: false, message: 'Erreur interne du serveur' });
});

// ── Démarrage ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\x1b[32m✓ Serveur démarré sur http://localhost:${PORT}\x1b[0m`);
  console.log('  Appuie sur Ctrl+C pour arrêter\n');
});

startScheduledTasks();
