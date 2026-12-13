// Easter egg du sceau : superposition des quatre symboles → transmission secrète (vidéo),
// puis, après le visionnage complet, code de confirmation à transmettre à MHD.
// Le code n'est jamais envoyé avant la confirmation de visionnage ; aucune incidence sur les fragments.
const S = require('./_lib/secret');
const B = require('./_lib/badge');
const store = require('./_lib/store');
const { limited, wait, body, send } = require('./_lib/guard');
const { good } = require('./seq');

const EGG = S.egg || { code: '', duree: 30 };
const J = x => { try { return typeof x === 'string' ? JSON.parse(x) : x; } catch (_) { return null; } };

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  const b = body(req), joueur = b.badge ? B.open(b.badge) : null, sid = joueur && joueur.sid;

  // confirmation de visionnage : uniquement après un temps au moins égal à la durée de la vidéo depuis la découverte
  if (b.action === 'vu') {
    if (await limited(req, 'gv', 12, 60000)) return send(res, 429, { ok: false });
    if (!sid) return send(res, 401, { ok: false });
    const e = J(await store.get('egg:' + sid));
    if (!e || !e.depart || Date.now() - e.depart < EGG.duree * 1000) return send(res, 409, { ok: false, raison: 'incomplet' });
    const premier = !e.vu;
    e.vu = e.vu || Date.now(); e.vus = (e.vus | 0) + 1; e.depart = 0;
    await store.set('egg:' + sid, JSON.stringify(e));
    // registre consulté par MHD dans /gestion (récompense attribuée manuellement)
    if (premier) await store.push('eggs', JSON.stringify({ sid, m: joueur.m || null, decouvert: e.decouvert, vu: e.vu }));
    return send(res, 200, { ok: true, code: EGG.code });
  }

  if (await limited(req, 'g', 6, 60000)) return send(res, 429, { ok: false });
  const p = Array.isArray(b.pts) ? b.pts.filter(x => Array.isArray(x) && x.length === 2 && x.every(Number.isFinite)) : [];
  let m = Infinity;
  if (p.length === 4) { m = 0; for (const a of p) for (const c of p) m = Math.max(m, Math.hypot(a[0] - c[0], a[1] - c[1])); }
  if (!good(b) || m >= 32) { await wait(900); return send(res, 401, { ok: false }); }
  // découverte du sceau enregistrée pour ce joueur (chaque visionnage repart de zéro)
  if (sid) {
    const e = J(await store.get('egg:' + sid)) || {};
    e.decouvert = e.decouvert || Date.now(); e.depart = Date.now();
    await store.set('egg:' + sid, JSON.stringify(e));
  }
  send(res, 200, { ok: true, video: S.video });
};
