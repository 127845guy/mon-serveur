const cron = require('node-cron');
const { sendEmail } = require('./mailer');
const { getAllUsers } = require('./routes/users');

/**
 * Format de la syntaxe cron : 'minute heure jour-du-mois mois jour-de-semaine'
 * Chaque * veut dire "à chaque fois" pour ce champ.
 *
 * Exemples utiles pour plus tard :
 *   '0 8 * * *'   -> tous les jours à 8h00
 *   '0 * * * *'   -> toutes les heures, à la minute 0
 *   '*\/5 * * * *' -> toutes les 5 minutes
 */

// Construit le texte du récapitulatif à partir de la liste actuelle des contacts
function buildSummaryText() {
  const contacts = getAllUsers();

  if (contacts.length === 0) {
    return 'Aucun contact enregistré pour le moment.';
  }

  const lignes = contacts.map(c => `- ${c.name} (${c.email})`).join('\n');
  return `Récapitulatif des contacts (${contacts.length} au total) :\n\n${lignes}`;
}

function startScheduledTasks() {
  // Tâche de test : s'exécute toutes les heures
  cron.schedule('0 * * * *', () => {
    const heure = new Date().toLocaleTimeString('fr-FR');
    console.log(`⏰ Tâche planifiée exécutée à ${heure}`);
  });

  // Récapitulatif toutes les 5 minutes
  cron.schedule('0 * * * *', async () => {
    try {
      const texte = buildSummaryText();
      await sendEmail(
        process.env.EMAIL_USER,        // on s'envoie le récap à soi-même
        'Récapitulatif quotidien des contacts',
        texte
      );
      console.log('📧 Récapitulatif quotidien envoyé');
    } catch (err) {
      console.error('Échec de l\'envoi du récapitulatif :', err.message);
    }
  });

  console.log('✓ Tâches planifiées initialisées');
}

module.exports = { startScheduledTasks, buildSummaryText };
