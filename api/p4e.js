// Sert au navigateur les règles de la Phase IV (le même module que celui du serveur, sans scénario).
const fs = require('fs');
const path = require('path');
const OUT = fs.readFileSync(path.join(__dirname, '_lib', 'phase4', 'regles.js'), 'utf8');
module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.status(200).send(OUT);
};
