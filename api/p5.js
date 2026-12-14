// Phase V — Protocole SUCCESSION : état de l'énigme, commande souveraine, séquence finale, fragment V.
// Tout est vérifié côté serveur à partir du badge ; aucune solution n'est envoyée avant validation.
const B = require('./_lib/badge');
const E = require('./_lib/engine');
const P5 = require('./_lib/phase5');
const store = require('./_lib/store');
const { limited, wait, body, send } = require('./_lib/guard');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  const q = body(req), b = B.open(q.badge);
  if (!b) return send(res, 401, { ok: false });
  if (await limited(req, 'p5', 60, 60000)) return send(res, 429, { ok: false, slow: true });
  if (!P5.eligible(b)) return send(res, 403, { ok: false });
  if (!b.p5v) { if (!(await P5.ouvert())) return send(res, 200, { ok: true, acces: false }); b.p5v = 1; }   // ouverture acquise pour ce joueur
  const fini = b.fr.includes('V');

  // TEMPORAIRE — site de test uniquement : revenir au début de la Phase V (fragment V, commande et matricule retirés)
  if (q.action === 'testReset') {
    if (process.env.VERCEL_ENV === 'production') return send(res, 404, { ok: false });
    b.fr = b.fr.filter(f => f !== 'V'); delete b.p5ok; delete b.p5n; delete b.m; delete b.mt; delete b.phr; delete b.alg; delete b.p5d;
    try { await store.del('alg:' + b.sid); await store.del('sid:' + b.sid); } catch (_) {}   // test : nouveau choix et nouveau matricule possibles
    return send(res, 200, { ok: true, ...E.view(b), badge: B.seal(b) });
  }

  if (q.action === 'dcl') { if (b.fr.includes('V')) b.p5d = 1; return send(res, 200, { ok: true, badge: B.seal(b) }); }   // fenêtre « déclassification exceptionnelle » consultée
  if (q.action === 'notif') { b.p5n = 1; return send(res, 200, { ok: true, badge: B.seal(b) }); }   // notification « nouvelles données » consultée

  if (q.action === 'etat') {
    return send(res, 200, { ok: true, acces: true, valide: !!b.p5ok, fini, notif: !!b.p5n, enigme: P5.ENIGME, ...(b.p5ok ? { sequence: P5.SEQUENCE } : {}), badge: B.seal(b) });
  }

  if (q.action === 'commande') {
    if (b.p5ok) return send(res, 200, { ok: true, deja: true, sequence: P5.SEQUENCE, badge: B.seal(b) });
    // limite anti-automatisation : 8 essais par minute et par joueur (une réflexion humaine n'en approche pas), 40 par adresse
    const n = await store.hit('rl:p5c:' + b.sid, 60).catch(() => 0);
    if (n > 8 || await limited(req, 'p5c', 40, 60000)) { await wait(600); return send(res, 429, { ok: false, slow: true }); }
    if (!P5.valide(q.cmd)) { await wait(450); return send(res, 200, { ok: false, out: 'COMMANDE REJETÉE' }); }   // aucune indication partielle
    b.p5ok = Date.now();
    return send(res, 200, { ok: true, sequence: P5.SEQUENCE, badge: B.seal(b) });
  }

  if (q.action === 'recuperer') {                 // fin de la séquence : fragment V (idempotent)
    if (!b.p5ok) return send(res, 409, { ok: false });
    const r = fini ? { gained: [] } : E.debloquer(b, 'V', null);
    return send(res, 200, { ok: true, deja: fini, ...r, ...E.view(b), badge: B.seal(b) });
  }

  send(res, 400, { ok: false });
};
