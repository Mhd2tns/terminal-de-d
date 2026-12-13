// Phase IV : décryptage coopératif de l'appareil de Nass (liaison à deux, quatre modules).
// Le badge identifie le joueur ; la base (Upstash Redis) fait autorité pour les codes et les sessions.
const B = require('./_lib/badge');
const E = require('./_lib/engine');
const P4 = require('./_lib/phase4/etat');
const C = require('./_lib/phase4/coop');
const store = require('./_lib/store');
const { limited, body, send } = require('./_lib/guard');

const eligible = st => st.e === 'HACK_PENDING';                      // appareil officiellement récupéré
const etatBase = async sid => { try { return P4.norm(C.J(await store.get('p4:' + sid))); } catch (_) { return null; } };

// ---------- chemin rapide : synchronisation et actions en jeu ----------
// Mesure avant optimisation : 7 allers-retours Redis séquentiels par « sync », 11 par action (+ attente de verrou par pas de 50 ms).
// Ici : 2 allers-retours par « sync », 4 par action, grâce au pipeline Upstash. Aucune vérification de sécurité n'est retirée :
// le badge est authentifié, l'appartenance à la session vérifiée, chaque action validée par les règles du serveur.
const ipDe = req => String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '?').split(',')[0].trim();
const SEMAINE = 7 * 24 * 3600 * 1000;
const rapide = async (req, res, q, b) => {
  const sid = b.sid, rl = 'rl:cp:' + ipDe(req);
  const [, n, lk] = await store.pipe([['SET', rl, '0', 'PX', 60000, 'NX'], ['INCR', rl], ['GET', 'csj:' + sid]]);
  if (+n > 900) return send(res, 429, { ok: false, slow: true });
  const l = C.lien(lk);
  if (!l) return q.action === 'sync' ? send(res, 200, { ok: true, session: null }) : send(res, 404, { ok: false, raison: 'session' });
  const lire = async () => {
    const [raw, , pres] = await store.pipe([['GET', 'cs:' + l.id], ['SET', 'csp:' + l.id + ':' + sid, '1', 'PX', C.CFG.presence], ['GET', 'csp:' + l.id + ':' + (l.lui || '-')]]);
    const s = C.J(raw); if (!s || !s.j.includes(sid)) return {};
    const lui = s.j.find(x => x !== sid), presentLui = l.lui ? !!pres : await C.present(s.id, lui);
    return { s, presentLui, presents: s.j.map(x => x === sid ? true : presentLui) };
  };
  if (q.action === 'sync') {
    let { s, presentLui, presents } = await lire();
    if (!s) return send(res, 200, { ok: true, session: null });
    if (s.etat === 'active' && C.entretien(JSON.parse(JSON.stringify(s)), presents, Date.now()) && await C.verrou(s.id)) {   // pause / verrouillage : écriture sous verrou
      try { const f = await C.lireS(s.id); if (f && C.entretien(f, presents, Date.now())) await C.ecrireS(f); if (f) s = f; } finally { await C.liberer(s.id); }
    }
    return send(res, 200, { ok: true, session: C.vue(s, sid, s.etat === 'active' && presentLui) });
  }
  // action : sous verrou de session (attente courte plutôt qu'un refus)
  const f = C.ACTIONS[q.type]; if (!f) return send(res, 400, { ok: false, raison: 'action' });
  if (q.type === 'msg' && await limited(req, 'cm:' + sid, 30, 60000)) return send(res, 429, { ok: false, raison: 'trop' });
  if (!(await C.verrou(l.id))) return send(res, 503, { ok: false, raison: 'occupe' });
  let libere = false;
  try {
    const { s, presentLui, presents } = await lire();
    if (!s || s.etat !== 'active') return send(res, 404, { ok: false, raison: 'session' });
    const now = Date.now(); C.entretien(s, presents, now);
    const err = s.phase === 'verrou' && !C.APRES_VERROU.has(q.type) ? 'verrou' : f(s, sid, q);
    s.v = (s.v | 0) + 1;
    await store.pipe([['SET', 'cs:' + s.id, JSON.stringify(s), 'PX', SEMAINE], ['DEL', 'csl:' + s.id]]); libere = true;
    return send(res, 200, { ok: !err, ...(err ? { raison: err } : {}), session: C.vue(s, sid, presentLui) });
  } finally { if (!libere) await C.liberer(l.id); }
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  const q = body(req), b = B.open(q.badge);
  if (!b) return send(res, 401, { ok: false });
  if (!b.fr.includes('III')) return send(res, 403, { ok: false });
  if (q.action === 'sync' || q.action === 'act') return rapide(req, res, q, b);
  if (await limited(req, 'cp', 900, 60000)) return send(res, 429, { ok: false, slow: true });
  const st = await P4.charger(b), sid = b.sid, now = Date.now();
  if (!eligible(st)) return send(res, 403, { ok: false, raison: 'inéligible' });
  const ok = (x, vueTerm) => send(res, 200, { ok: true, ...(x || {}), ...(vueTerm ? E.view(b) : {}), badge: B.seal(b) });
  const non = (code, raison, x) => send(res, code, { ok: false, raison, ...(x || {}) });
  const dc = () => !!st.dc || b.fr.includes('IV');

  // vue de session pour ce joueur (avec présence du partenaire)
  const vueSession = async s => { await C.signaler(s.id, sid); const lui = s.j.find(x => x !== sid); return C.vue(s, sid, await C.present(s.id, lui), Date.now()); };
  switch (q.action) {
    case 'etat': {
      const s = await C.sessionDe(sid);
      return ok({ intro: !!st.iv, dc: dc(), session: s ? await vueSession(s) : null });
    }
    case 'intro':
      if (!st.iv) { st.iv = 1; await P4.sauver(b, st); }
      return ok({ intro: true });

    // code personnel courant (renouvelé côté serveur à l'expiration) + état de la demande en cours
    case 'code': {
      const s = await C.sessionDe(sid);
      if (s) return ok({ session: await vueSession(s) });
      let expire = false, attente = false;
      const lr = C.J(await store.get('lr:' + sid));
      if (lr) {
        if (await C.codeValide(lr.moi, sid) && await C.codeValide(lr.lui, lr.to)) attente = true;
        else { await store.del('lr:' + sid); expire = true; }
      }
      const m = await C.monCode(sid, true);
      return ok({ code: C.joli(m.code), reste: Math.max(0, m.exp - Date.now()), vie: C.CFG.codeVie, attente, expire, serveur: Date.now() });
    }
    case 'annuler':
      await store.del('lr:' + sid);
      return ok({});

    // saisie du code du partenaire : demande enregistrée ; la session n'existe que si les deux demandes se répondent
    case 'lier': {
      if (await limited(req, 'cl:' + sid, 15, 60000)) return non(429, 'trop');
      if (await C.sessionDe(sid)) return non(409, 'session');
      const code = C.norm(q.code);
      if (code.length !== 6) return non(400, 'format');
      const mien = await C.monCode(sid, false);
      if (!mien) return non(409, 'mien_expire');
      if (code === mien.code) return non(400, 'soi');
      const cible = await C.codeValide(code);
      if (!cible) return non(404, 'inconnu');                         // code inexistant, expiré ou consommé
      const autre = cible.sid;
      if (autre === sid) return non(400, 'soi');
      const ea = await etatBase(autre);
      if (!ea || !eligible(ea)) return non(403, 'partenaire_inéligible');
      if (await C.sessionDe(autre)) return non(409, 'partenaire_occupé');
      const sa = C.J(await store.get('lr:' + autre));
      // demande réciproque encore valide : création atomique de la session
      if (sa && sa.to === sid && sa.lui === mien.code && sa.moi === code && await C.codeValide(mien.code, sid) && await C.codeValide(code, autre)) {
        const paire = [sid, autre].sort().join(':');
        if (!(await store.setpx('cspair:' + paire, '1', 10000, true))) return non(409, 'en_cours');
        try {
          if (await C.sessionDe(sid) || await C.sessionDe(autre)) return non(409, 'session');
          const s = C.nouvelleSession(sid, autre);
          await C.ecrireS(s);
          await Promise.all([
            store.setpx('csj:' + sid, JSON.stringify({ id: s.id, lui: autre }), SEMAINE), store.setpx('csj:' + autre, JSON.stringify({ id: s.id, lui: sid }), SEMAINE),
            store.setpx('lc:' + mien.code, JSON.stringify({ sid, etat: 'consomme' }), 60000), store.setpx('lc:' + code, JSON.stringify({ sid: autre, etat: 'consomme' }), 60000),
            store.del('lcp:' + sid), store.del('lcp:' + autre), store.del('lr:' + sid), store.del('lr:' + autre),
          ]);
          return ok({ session: await vueSession(s), etabli: true });
        } finally { await store.del('cspair:' + paire); }
      }
      await store.setpx('lr:' + sid, JSON.stringify({ to: autre, moi: mien.code, lui: code, t: now }), C.CFG.codeVie + 5000);
      return ok({ reconnu: true, attente: true });
    }

    // quitter la session (partenaire absent) : aucune validation n'est transférée à une future liaison
    case 'quitter': {
      const l = C.lien(await store.get('csj:' + sid)), id = l && l.id;
      if (id && await C.verrou(id)) {
        try { const s = await C.lireS(id); if (s && s.j.includes(sid) && !s.fini) { s.etat = 'abandon'; s.msgs.push({ de: 'SYS', txt: 'Le partenaire a quitté la liaison.', t: Date.now() }); await C.ecrireS(s); } } finally { await C.liberer(id); }
      }
      await store.del('csj:' + sid);
      return ok({});
    }
    // récompense : fragment IV, attribué au joueur qui la réclame si sa session est terminée (idempotent)
    case 'recuperer': {
      const l = C.lien(await store.get('csj:' + sid)), s = l && await C.lireS(l.id);
      if (!s || !s.fini || !s.j.includes(sid)) return non(409, 'ordre');
      const r = E.debloquer(b, 'IV', null);
      if (!b.ar.includes('tfinale')) b.ar.push('tfinale');   // décret « TRANSMISSION FINALE » (signalé comme nouveau, non ouvert automatiquement)
      if (!st.dc) { st.dc = 1; await P4.sauver(b, st); }
      await store.del('csj:' + sid);
      return ok({ ...r, deja: !r.gained.length }, true);
    }
  }
  return non(400, 'action');
};
