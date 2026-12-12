// Phase II : fin de transmission, accès aux dossiers confidentiels, validation des escouades.
// Chaque action vérifie le badge du joueur : masquer un bouton côté page ne suffit pas.
const B = require('./_lib/badge');
const E = require('./_lib/engine');
const P2 = require('./_lib/phase2');
const { limited, wait, body, send } = require('./_lib/guard');
const store = require('./_lib/store');
const P3S = require('./_lib/phase3/etat');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  const q = body(req), b = B.open(q.badge);
  if (!b) return send(res, 401, { ok: false });
  if (!P2.cfg.actif) return send(res, 404, { ok: false });
  if (await limited(req, 'p2', 40, 60000)) return send(res, 429, { ok: false, slow: true });
  if (P3S.verrouille(await P3S.charger(b))) return send(res, 423, { ok: false, verrou: true });   // Phase III en cours

  if (q.action === 'fin') {                       // la vidéo s'est terminée côté page
    if (b.dc) return send(res, 200, { ok: true, deja: true, ...E.view(b), badge: B.seal(b) });
    if (!b.tx) return send(res, 403, { ok: false });
    const reste = P2.cfg.transmission.dureeMin * 1000 - (Date.now() - b.tx);
    if (reste > 0) return send(res, 409, { ok: false, tropTot: true });
    b.dc = 1; b.dct = Date.now();
    return send(res, 200, { ok: true, compte: P2.compte(), ...E.view(b), badge: B.seal(b) });
  }

  if (!b.dc) return send(res, 403, { ok: false });  // tout le reste exige la déclassification

  if (q.action === 'donnees') return send(res, 200, { ok: true, ...P2.donnees(b) });

  if (q.action === 'valider') {
    if (!P2.cfg.escouades.actif) return send(res, 200, { ok: false, inactif: true });
    if (!b.fr.includes('I')) return send(res, 403, { ok: false });            // fragment I requis
    if (b.fr.includes(P2.cfg.escouades.fragment)) {                            // déjà obtenu : rien à regagner
      return send(res, 200, { ok: true, deja: true, resultat: P2.valider(q.escouades), gained: [], ...E.view(b), badge: B.seal(b) });
    }
    const d5 = P2.cfg.escouades.delaiEssai || 5;
    if (await store.hit('rl:esc-cd:' + b.sid, d5).then(n => n > 1).catch(() => false)) return send(res, 429, { ok: false, slow: true, attente: d5 });
    if (await limited(req, 'esc', P2.cfg.escouades.essaisParMinute, 60000)) { await wait(800); return send(res, 429, { ok: false, slow: true, attente: d5 }); }
    const v = P2.valider(q.escouades);
    let gained = [], ouvrir;
    if (v.tous) { const d = E.debloquer(b, P2.cfg.escouades.fragment, P2.cfg.escouades.archive); gained = d.gained; ouvrir = d.ouvrir; }
    else await wait(500);
    return send(res, 200, { ok: true, resultat: v, gained, ...(ouvrir ? { ouvrir } : {}), ...E.view(b), badge: B.seal(b) });
  }
  send(res, 400, { ok: false });
};
