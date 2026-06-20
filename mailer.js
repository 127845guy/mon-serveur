// Charge les variables du fichier .env (EMAIL_USER, EMAIL_PASS)
require('dotenv').config();
const nodemailer = require('nodemailer');

// Le "transporteur" est l'objet qui sait comment se connecter à Gmail
// et envoyer des emails avec ton compte
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

/**
 * Envoie un email simple.
 * @param {string} to - adresse du destinataire
 * @param {string} subject - sujet de l'email
 * @param {string} text - contenu du message (texte brut)
 */
async function sendEmail(to, subject, text) {
  const info = await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject,
    text
  });

  console.log('Email envoyé :', info.messageId);
  return info;
}

module.exports = { sendEmail };
