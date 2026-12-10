// Interface organisateur : indépendante du jeu. Mot de passe dans la variable Vercel GESTION_PASSWORD.
const crypto = require('crypto');
const S = require('./_lib/secret');
const E = require('./_lib/engine');
const store = require('./_lib/store');
const { limited, wait, body, send } = require('./_lib/guard');
const PASS = process.env.GESTION_PASSWORD || '';
const sig = s => crypto.createHmac('sha256', S.gestKey + PASS).update(s).digest('base64url');
const token = () => { const exp = String(Date.now() + 12 * 3600e3); return exp + '.' + sig(exp); };
const valid = t => { const [exp, s] = String(t || '').split('.'); if (!exp || !s || +exp < Date.now()) return false; const a = Buffer.from(sig(exp)), b = Buffer.from(s); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const same = (a, b) => { const x = crypto.createHash('sha256').update(a).digest(), y = crypto.createHash('sha256').update(b).digest(); return crypto.timingSafeEqual(x, y); };
const rec = async m => { const r = await store.get('mat:' + m); return r ? (typeof r === 'string' ? JSON.parse(r) : r) : null; };

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  if (!PASS) return send(res, 503, { ok: false, err: 'GESTION_PASSWORD n\'est pas configuré dans Vercel.' });
  const q = body(req);
  if (q.action === 'login') {
    if (await limited(req, 'gl', 5, 15 * 60000)) return send(res, 429, { ok: false, err: 'Trop d\'essais. Attends 15 minutes.' });
    if (!same(String(q.pass || ''), PASS)) { await wait(1000); return send(res, 401, { ok: false, err: 'Mot de passe incorrect.' }); }
    return send(res, 200, { ok: true, token: token(), persistent: store.persistent });
  }
  if (!valid(q.token)) return send(res, 401, { ok: false, err: 'Session expirée. Reconnecte-toi.' });
  try {
    if (q.action === 'liste') {
      const ms = await store.list('mats');
      const all = (await Promise.all(ms.map(rec))).filter(Boolean);
      return send(res, 200, { ok: true, persistent: store.persistent, liste: all });
    }
    const m = E.matFormat(q.m);
    if (!m) return send(res, 200, { ok: true, verdict: 'invalide', detail: 'Format incorrect (attendu : D-123456AB).' });
    const r = await rec(m);
    if (q.action === 'voir') {
      if (r) return send(res, 200, { ok: true, verdict: r.statut === 'valide' ? 'deja' : 'authentique', rec: r });
      return send(res, 200, { ok: true, verdict: E.matSigned(m) ? (store.persistent ? 'inconnu' : 'signe') : 'faux', m });
    }
    if (q.action === 'valider') {
      if (!r) return send(res, 200, { ok: false, err: 'Matricule absent du registre : impossible de le valider.' });
      if (r.statut === 'valide') { r.vu = (r.vu || 0) + 1; await store.set('mat:' + m, JSON.stringify(r)); return send(res, 200, { ok: true, verdict: 'deja', rec: r }); }
      r.statut = 'valide'; r.valide = new Date().toISOString(); r.pseudo = String(q.pseudo || '').slice(0, 64);
      await store.set('mat:' + m, JSON.stringify(r));
      return send(res, 200, { ok: true, verdict: 'valide', rec: r });
    }
  } catch (e) { return send(res, 500, { ok: false, err: 'Erreur de stockage : ' + e.message }); }
  send(res, 400, { ok: false });
};
