// Phase III : protocole ANCRAGE et combat « Protocole de reprise ».
// Toute la progression passe par la machine à états persistante (api/_lib/phase3/etat.js).
// Le serveur ne croit jamais un « j'ai gagné » : il re-simule le journal d'actions avec le
// même moteur que la page (api/_lib/phase3/engine.js) avant d'enregistrer un checkpoint.
const crypto = require('crypto');
const B = require('./_lib/badge');
const E = require('./_lib/engine');
const P3 = require('./_lib/phase3/engine');
const P3S = require('./_lib/phase3/etat');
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
const NB = P3S.NB, TPS = P3.CFG.tps;
const MAX_JOURNAL = 30000;          // entrées max (changements d'entrées)
const VALIDITE = 60 * 60 * 1000;    // une tentative reste valable 1 h

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  const q = body(req), b = B.open(q.badge);
  if (!b) return send(res, 401, { ok: false });
  if (!b.fr.includes('II')) return send(res, 403, { ok: false });          // fragment II obligatoire
  if (await limited(req, 'p3', 90, 60000)) return send(res, 429, { ok: false, slow: true });
  const st = await P3S.charger(b);
  const pub = () => P3S.publique(b, st);
  const ok = (extra, vue) => send(res, 200, { ok: true, p3: pub(), ...(extra || {}), ...(vue ? E.view(b) : {}), badge: B.seal(b) });
  const non = (code, extra) => send(res, code, { ok: false, p3: pub(), ...(extra || {}) });

  // TEMPORAIRE — site de test uniquement : passer toute la Phase III (désactivé en production, à retirer après les tests)
  if (q.action === 'testSauter') {
    if (process.env.VERCEL_ENV === 'production') return non(404);
    if (st.e !== 'COMPLETED') { st.lu = true; st.cp = NB; P3S.entrer(st, 'COMPLETED', { i: 0 }); }
    const r = P3S.finaliser(b, st) || { gained: [] };
    await P3S.sauver(b, st);
    return ok(r, true);
  }

  if (q.action === 'etat') { const r = P3S.finaliser(b, st); return ok(r ? { ...r, rendu: true } : {}, true); }

  // bouton INITIALISER ANCRAGE (fin de transmission_03.txt) : l'étape est enregistrée AVANT toute animation
  if (q.action === 'lancer') {
    if (!b.ar.includes('phase3')) return non(403);
    if (st.e === 'NOT_STARTED') { st.lu = true; P3S.entrer(st, 'ANCHOR_INITIALIZATION'); await P3S.sauver(b, st); }
    else P3S.finaliser(b, st);                                            // déjà en cours : reprise ; déjà terminé : rien
    return ok({}, true);
  }

  // transmission_03.txt ouverte par le joueur (enregistré dans la progression)
  if (q.action === 'lu') {
    if (!b.ar.includes('phase3')) return non(403);
    if (!st.lu) { st.lu = true; await P3S.sauver(b, st); }
    return ok();
  }

  // progression de la séquence narrative : uniquement vers l'avant, étape par étape
  if (q.action === 'etape') {
    const e = String(q.e || ''), i = q.i | 0, maintenant = Date.now();
    const ecoule = (maintenant - (st.t || 0)) / 1000;
    if (e === st.e) {                                                      // avancement dans un dialogue (ou PASSER LE DIALOGUE : saut jusqu'à la fin)
      if (e === 'COMMUNICATION' || (e === 'VICTORY_SEQUENCE' && st.cm)) {
        const max = e === 'COMMUNICATION' ? P3S.NB_CANAL : P3S.NB_FINAL;
        if (i > st.i && i <= max) { st.i = i; await P3S.sauver(b, st); }
      }
      return ok();
    }
    if (P3S.rang(e) < P3S.rang(st.e)) return ok();                       // onglet en retard : rien à faire
    const suivant = { ANCHOR_INITIALIZATION: 'NASS_INTRUSION', NASS_INTRUSION: 'COMMUNICATION', COMMUNICATION: 'AUXILIARY_CHANNEL', AUXILIARY_CHANNEL: 'BOSS_PHASE' }[st.e];
    if (e !== suivant) return non(409, { raison: 'ordre' });
    if (st.e === 'COMMUNICATION' && st.i < P3S.NB_CANAL) return non(409, { raison: 'ordre' });
    const min = P3S.MIN[st.e] || 0;
    if (ecoule < min) return non(409, { raison: 'tot', attente: Math.ceil((min - ecoule) * 1000) });
    P3S.entrer(st, e);
    await P3S.sauver(b, st);
    return ok();
  }

  if (q.action === 'debut') {                                              // nouvelle tentative de la phase suivante
    if (st.e === 'COMPLETED') return non(200, { fini: true });
    if (st.e !== 'BOSS_PHASE' || st.cp >= NB) return non(409, { raison: 'ordre' });
    const ph = st.cp + 1;
    const seed = crypto.randomBytes(4).readUInt32BE(0);
    const jeton = signer({ s: b.sid, p: ph, g: seed, t: Date.now(), n: crypto.randomBytes(6).toString('base64url') });
    return ok({ phase: ph, seed, jeton });
  }

  if (q.action === 'fin') {                                                // phase gagnée côté page : on vérifie
    const t = lire(q.jeton);
    if (!t || t.s !== b.sid) return non(400, { raison: 'jeton' });
    if (st.e !== 'BOSS_PHASE' || t.p !== st.cp + 1) return non(200, { raison: 'progression' });
    if (Date.now() - t.t > VALIDITE) return non(200, { raison: 'expire' });
    const fin = q.ticks | 0, j = q.journal;
    if (!Array.isArray(j) || j.length > MAX_JOURNAL || fin <= 0 || fin > P3.CFG.maxSecondes * TPS) return non(400, { raison: 'journal' });
    let prec = -1;
    for (const e of j) { if (!Array.isArray(e) || e.length !== 2 || !Number.isInteger(e[0]) || !Number.isInteger(e[1]) || e[0] < prec || e[0] > fin) return non(400, { raison: 'journal' }); prec = e[0]; }
    // la partie ne peut pas avoir été jouée plus vite que le temps réel (marge de 10 %)
    const testLocal = process.env.P3_SANS_DUREE === '1' && !process.env.VERCEL_ENV;   // tests automatisés en local uniquement
    if (!testLocal && Date.now() - t.t < fin / TPS * 900) return non(200, { raison: 'duree' });
    const s = P3.rejouer(t.p, t.g, j, fin);
    if (s.etat !== 'gagne' || s.t !== fin) return non(200, { raison: 'rejeu' });
    st.cp = t.p;
    if (st.cp >= NB) P3S.entrer(st, 'VICTORY_SEQUENCE', { cm: false });
    await P3S.sauver(b, st);
    return ok({ phase: t.p, pv: s.j.pv });
  }

  if (q.action === 'contremesure') {                                       // noyau « RESTAURER L'AUTORITÉ »
    if (st.e !== 'VICTORY_SEQUENCE' || st.cp < NB) return non(409, { raison: 'ordre' });
    if (!st.cm) { st.cm = true; st.i = 0; await P3S.sauver(b, st); }
    return ok();
  }

  if (q.action === 'terminer') {                                           // fin de la séquence de victoire
    if (st.e === 'COMPLETED') { const r = P3S.finaliser(b, st); return ok({ deja: !r, gained: [], ...(r || {}) }, true); }
    if (st.e !== 'VICTORY_SEQUENCE' || st.cp < NB || !st.cm || st.i < P3S.NB_FINAL) return non(409, { raison: 'ordre' });
    P3S.entrer(st, 'COMPLETED', { i: 0 });
    const r = P3S.finaliser(b, st) || { gained: [] };
    await P3S.sauver(b, st);
    return ok(r, true);
  }
  return non(400);
};
