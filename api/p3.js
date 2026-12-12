// Phase III : Protocole de reprise (combat contre l'intrusion).
// Le serveur ne croit jamais un « j'ai gagné » : il re-simule le journal d'actions
// avec le même moteur que la page (api/_lib/phase3/engine.js) avant d'enregistrer un checkpoint.
const crypto = require('crypto');
const B = require('./_lib/badge');
const E = require('./_lib/engine');
const P3 = require('./_lib/phase3/engine');
const S = require('./_lib/secret');
const { limited, body, send } = require('./_lib/guard');

const CLE = crypto.createHash('sha256').update('p3|' + (process.env.BADGE_SECRET || S.badgeKey)).digest();
const signer = o => { const p = Buffer.from(JSON.stringify(o)).toString('base64url'); return p + '.' + crypto.createHmac('sha256', CLE).update(p).digest('base64url'); };
const lire = t => {
  const [p, h] = String(t || '').split('.');
  if (!p || !h) return null;
  const att = crypto.createHmac('sha256', CLE).update(p).digest('base64url');
  if (h.length !== att.length || !crypto.timingSafeEqual(Buffer.from(h), Buffer.from(att))) return null;
  try { return JSON.parse(Buffer.from(p, 'base64url').toString('utf8')); } catch { return null; }
};
const NB = P3.CFG.phases.length, TPS = P3.CFG.tps;
const MAX_JOURNAL = 30000;          // entrées max (changements d'entrées)
const VALIDITE = 60 * 60 * 1000;    // une tentative reste valable 1 h
const etat = b => ({ cp: b.p3 || 0, total: NB, fini: b.fr.includes('III') });

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  const q = body(req), b = B.open(q.badge);
  if (!b) return send(res, 401, { ok: false });
  if (!b.fr.includes('II')) return send(res, 403, { ok: false });          // fragment II obligatoire
  if (await limited(req, 'p3', 60, 60000)) return send(res, 429, { ok: false, slow: true });

  if (q.action === 'etat') return send(res, 200, { ok: true, ...etat(b) });

  if (q.action === 'debut') {                                              // nouvelle tentative de la phase suivante
    if (b.fr.includes('III')) return send(res, 200, { ok: false, fini: true, ...etat(b) });
    const ph = (b.p3 || 0) + 1;
    if (ph > NB) return send(res, 200, { ok: false, ...etat(b) });
    const seed = crypto.randomBytes(4).readUInt32BE(0);
    const jeton = signer({ s: b.sid, p: ph, g: seed, t: Date.now(), n: crypto.randomBytes(6).toString('base64url') });
    return send(res, 200, { ok: true, phase: ph, seed, jeton, ...etat(b) });
  }

  if (q.action === 'fin') {                                                // phase gagnée côté page : on vérifie
    const t = lire(q.jeton);
    if (!t || t.s !== b.sid) return send(res, 400, { ok: false, raison: 'jeton' });
    if (t.p !== (b.p3 || 0) + 1) return send(res, 200, { ok: false, raison: 'progression', ...etat(b) });
    if (Date.now() - t.t > VALIDITE) return send(res, 200, { ok: false, raison: 'expire' });
    const fin = q.ticks | 0, j = q.journal;
    if (!Array.isArray(j) || j.length > MAX_JOURNAL || fin <= 0 || fin > P3.CFG.maxSecondes * TPS) return send(res, 400, { ok: false, raison: 'journal' });
    let prec = -1;
    for (const e of j) { if (!Array.isArray(e) || e.length !== 2 || !Number.isInteger(e[0]) || !Number.isInteger(e[1]) || e[0] < prec || e[0] > fin) return send(res, 400, { ok: false, raison: 'journal' }); prec = e[0]; }
    // la partie ne peut pas avoir été jouée plus vite que le temps réel (marge de 10 %)
    const testLocal = process.env.P3_SANS_DUREE === '1' && !process.env.VERCEL_ENV;   // tests automatisés en local uniquement
    if (!testLocal && Date.now() - t.t < fin / TPS * 900) return send(res, 200, { ok: false, raison: 'duree' });
    const s = P3.rejouer(t.p, t.g, j, fin);
    if (s.etat !== 'gagne' || s.t !== fin) return send(res, 200, { ok: false, raison: 'rejeu' });
    b.p3 = t.p;
    return send(res, 200, { ok: true, phase: t.p, pv: s.j.pv, ...etat(b), badge: B.seal(b) });
  }

  if (q.action === 'restaurer') {                                          // contre-mesure finale
    if (b.fr.includes('III')) return send(res, 200, { ok: true, deja: true, gained: [], ...E.view(b), badge: B.seal(b) });
    if ((b.p3 || 0) < NB) return send(res, 403, { ok: false });
    const r = E.debloquer(b, 'III', 'comm03');
    if (!b.ar.includes('trans04')) b.ar.push('trans04');
    return send(res, 200, { ok: true, ...r, ...E.view(b), badge: B.seal(b) });
  }
  return send(res, 400, { ok: false });
};
