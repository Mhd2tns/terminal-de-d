// Interface organisateur : indépendante du jeu. Mot de passe dans la variable Vercel GESTION_PASSWORD.
const crypto = require('crypto');
const S = require('./_lib/secret');
const E = require('./_lib/engine');
const store = require('./_lib/store');
const P3S = require('./_lib/phase3/etat');
const { limited, wait, body, send } = require('./_lib/guard');
const PASS = process.env.GESTION_PASSWORD || '';
const sig = s => crypto.createHmac('sha256', S.gestKey + PASS).update(s).digest('base64url');
const token = () => { const exp = String(Date.now() + 12 * 3600e3); return exp + '.' + sig(exp); };
const valid = t => { const [exp, s] = String(t || '').split('.'); if (!exp || !s || +exp < Date.now()) return false; const a = Buffer.from(sig(exp)), b = Buffer.from(s); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const same = (a, b) => { const x = crypto.createHash('sha256').update(a).digest(), y = crypto.createHash('sha256').update(b).digest(); return crypto.timingSafeEqual(x, y); };
// module de la Phase V : absent tant que la phase n'est pas déployée
const phase5 = () => { try { return require('./_lib/phase5'); } catch (_) { return null; } };
const rec = async (m, R = store) => { const r = await R.get('mat:' + m); return r ? (typeof r === 'string' ? JSON.parse(r) : r) : null; };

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
  // registre des matricules : celui du déploiement, ou celui du site de test depuis la production (jamais l'inverse)
  const enTest = store.test || q.registre === 'test';
  const R = !store.test && q.registre === 'test' ? store.espace('test:') : store;
  try {
    if (q.action === 'liste') {
      const ms = await R.list('mats');
      const all = (await Promise.all(ms.map(m => rec(m, R)))).filter(Boolean);
      const oeufs = (await store.list('eggs')).map(x => { try { return typeof x === 'string' ? JSON.parse(x) : x; } catch (_) { return null; } }).filter(Boolean);
      const P5 = phase5();
      return send(res, 200, { ok: true, persistent: store.persistent, registre: enTest ? 'test' : 'prod', choixRegistre: !store.test, liste: all, oeufs, p5: P5 ? { date: P5.OUVERTURE, ouverteDate: P5.ouvertDate(), force: (await store.get('p5:actif')) === '1' } : null });
    }
    // Phase V : activation manuelle avant l'heure prévue (ou retrait de l'activation manuelle)
    if (q.action === 'p5') {
      if (!phase5()) return send(res, 200, { ok: false, err: 'Phase V non déployée sur ce site.' });
      await store.set('p5:actif', q.on ? '1' : '0');
      return send(res, 200, { ok: true, force: !!q.on });
    }
    // Phase III : récupération d'un joueur bloqué, retrouvé par le code affiché sur son écran
    if (q.action === 'p3voir' || q.action === 'p3agir') {
      const c = String(q.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (c.length !== 8) return send(res, 200, { ok: false, err: 'Code attendu : 8 caractères (ex. ABCD-2345).' });
      const sid = await store.get('p3c:' + c.slice(0, 4) + '-' + c.slice(4));
      if (!sid) return send(res, 200, { ok: false, err: 'Code inconnu (aucune Phase III enregistrée avec ce code).' });
      const st = { ...P3S.vide(), ...((await P3S.lireBase(sid)) || {}) };
      if (q.action === 'p3agir') {
        const op = String(q.op || '');
        if (op === 'liberer') P3S.entrer(st, 'NOT_STARTED', { cm: false });                 // terminal rendu, checkpoints gardés
        else if (op === 'combat') P3S.entrer(st, st.cp >= P3S.NB ? 'VICTORY_SEQUENCE' : 'BOSS_PHASE', { cm: false });
        else if (op === 'terminer') P3S.entrer(st, 'COMPLETED', { cp: P3S.NB });               // fragment III rendu au prochain chargement
        else return send(res, 400, { ok: false });
        st.admin = new Date().toISOString();
        await store.set('p3:' + sid, JSON.stringify(st));
      }
      return send(res, 200, { ok: true, etat: P3S.nom(st), cp: st.cp, depuis: st.t ? new Date(st.t).toISOString() : '', admin: st.admin || '' });
    }
    const m = E.matFormat(q.m);
    if (!m) return send(res, 200, { ok: true, verdict: 'invalide', detail: 'Format incorrect (attendu : D-123456AB ou N-123456AB).' });
    const r = await rec(m, R);
    if (q.action === 'voir') {
      if (r) return send(res, 200, { ok: true, verdict: r.statut === 'valide' ? 'deja' : 'authentique', rec: r });
      return send(res, 200, { ok: true, verdict: E.matSigned(m) ? (store.persistent ? 'inconnu' : 'signe') : 'faux', m });
    }
    if (q.action === 'valider') {
      if (!r) return send(res, 200, { ok: false, err: 'Matricule absent du registre : impossible de le valider.' });
      if (r.statut === 'valide') { r.vu = (r.vu || 0) + 1; await R.set('mat:' + m, JSON.stringify(r)); return send(res, 200, { ok: true, verdict: 'deja', rec: r }); }
      r.statut = 'valide'; r.valide = new Date().toISOString(); r.pseudo = String(q.pseudo || '').slice(0, 64);
      await R.set('mat:' + m, JSON.stringify(r));
      return send(res, 200, { ok: true, verdict: 'valide', rec: r });
    }
  } catch (e) { return send(res, 500, { ok: false, err: 'Erreur de stockage : ' + e.message }); }
  send(res, 400, { ok: false });
};
