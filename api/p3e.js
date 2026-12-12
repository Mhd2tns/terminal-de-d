// Sert au navigateur le moteur de combat de la Phase III (le même que celui du serveur) et ses textes.
const fs = require('fs');
const path = require('path');
const SRC = fs.readFileSync(path.join(__dirname, '_lib', 'phase3', 'engine.js'), 'utf8');
const DLG = require('./_lib/phase3/dialogues');
const OUT = SRC + '\n;window.P3D=' + JSON.stringify(DLG) + ';\n';
module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.status(200).send(OUT);
};
