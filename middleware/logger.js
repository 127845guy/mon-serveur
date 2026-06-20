// Middleware : s'exécute à chaque requête, avant les routes
function logger(req, res, next) {
  const start = Date.now();

  // On "accroche" la fin de la réponse pour mesurer la durée
  res.on('finish', () => {
    const duration = Date.now() - start;
    const time = new Date().toISOString().slice(11, 19); // HH:MM:SS
    const status = res.statusCode;

    // Couleur selon le code HTTP (fonctionne dans la plupart des terminaux)
    const color = status >= 500 ? '\x1b[31m'   // rouge
                : status >= 400 ? '\x1b[33m'   // jaune
                : '\x1b[32m';                  // vert
    const reset = '\x1b[0m';

    console.log(`${color}[${time}] ${req.method} ${req.url} → ${status} (${duration}ms)${reset}`);
  });

  next(); // passe au prochain middleware ou à la route
}

module.exports = logger;
