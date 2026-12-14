// Reprise de session : à partir du badge, renvoie ce que le joueur a débloqué
// (et l'étape de la Phase III en cours, pour rétablir le verrouillage avant tout affichage).
const S = require('./_lib/secret');
const B = require('./_lib/badge');
const E = require('./_lib/engine');
const P3S = require('./_lib/phase3/etat');
const P4S = require('./_lib/phase4/etat');
const { limited, body, send } = require('./_lib/guard');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  if (await limited(req, 'st', 30, 60000)) return send(res, 429, { ok: false, slow: true });
  const b = B.open(body(req).badge);
  if (!b) return send(res, 401, { ok: false });
  await E.finish(b);
  const st = await P3S.charger(b);
  P3S.finaliser(b, st);
  if (b.fr.includes('III')) { const s4 = await P4S.charger(b); if (s4.dc && !b.fr.includes('IV')) E.debloquer(b, 'IV', null); if (b.fr.includes('IV') && !b.ar.includes('tfinale')) b.ar.push('tfinale'); }   // décryptage coopératif terminé : fragment IV et transmission finale rétablis
  { const P5 = require('./_lib/phase5'); if (!b.p5v && P5.eligible(b) && await P5.ouvert()) b.p5v = 1; }   // Phase V : ouverture (date ou activation manuelle)
  send(res, 200, { ok: true, parts: S.parts, decoys: S.decoys, ...E.view(b), badge: B.seal(b) });
};
