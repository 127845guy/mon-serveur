// Charge les variables du fichier .env (RESEND_API_KEY, EMAIL_USER)
require('dotenv').config();

// On utilise l'API HTTP de Resend plutôt que SMTP, car Render (et la plupart
// des hébergeurs cloud) bloquent ou limitent les connexions SMTP sortantes
// vers Gmail. L'API HTTP passe par le port 443 (HTTPS), toujours ouvert.
const RESEND_API_KEY = process.env.RESEND_API_KEY;

// Adresse d'expéditeur : domaine de test fourni par Resend.
// ⚠️ Avec ce domaine non vérifié, on ne peut envoyer QUE vers l'adresse
// email associée à ton compte Resend (process.env.EMAIL_USER).
const FROM_ADDRESS = 'onboarding@resend.dev';

/**
 * Envoie un email simple via l'API HTTP de Resend.
 * @param {string} to - adresse du destinataire
 * @param {string} subject - sujet de l'email
 * @param {string} text - contenu du message (texte brut)
 */
async function sendEmail(to, subject, text) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: FROM_ADDRESS,
      to,
      subject,
      text
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Échec de l\'envoi via Resend');
  }

  console.log('Email envoyé :', data.id);
  return data;
}

module.exports = { sendEmail };
