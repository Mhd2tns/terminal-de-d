// Contenu de communication_interceptee_03.txt : la confrontation complète, sans explication.
const D = require('./dialogues');
const nom = q => ({ N: 'NASS', D: 'D.' })[q];
const ligne = l => nom(l.q) ? `${nom(l.q)} :\n${l.t}` : l.t;
module.exports = [
  'COMMUNICATION INTERCEPTÉE N°03',
  'CANAL : NON AUTORISÉ',
  '',
  '— EXTRAIT DES JOURNAUX SYSTÈME —',
  '',
  D.journal.join('\n'),
  '',
  '— CANAL DE COMMUNICATION —',
  '',
  D.canal.map(ligne).join('\n\n'),
  '',
  '— DERNIER ÉCHANGE —',
  '',
  D.final.map(ligne).join('\n\n'),
].join('\n');
