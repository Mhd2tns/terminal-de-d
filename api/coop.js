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

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  const q = body(req), b = B.open(q.badge);
  if (!b) return send(res, 401, { ok: false });
  if (!b.fr.includes('III')) return send(res, 403, { ok: false });
  if (await limited(req, 'cp', 900, 60000)) return send(res, 429, { ok: false, slow: true });
  const st = await P4.charger(b), sid = b.sid, now = Date.now();
  if (!eligible(st)) return send(res, 403, { ok: false, raison: 'inéligible' });
  const ok = (x, vueTerm) => send(res, 200, { ok: true, ...(x || {}), ...(vueTerm ? E.view(b) : {}), badge: B.seal(b) });
  const non = (code, raison, x) => send(res, code, { ok: false, raison, ...(x || {}) });
  const dc = () => !!st.dc || b.fr.includes('IV');

  // vue de session pour ce joueur (avec présence du partenaire)
  const vueSession = async s => { await C.signaler(s.id, sid); const lui = s.j.find(x => x !== sid); return C.vue(s, sid, await C.present(s.id, lui), Date.now()); };
  // entretien temps réel (pause / fin du chronomètre), sous verrou seulement si quelque chose change
  const entretenir = async s => {
    const presents = await Promise.all(s.j.map(x => x === sid ? true : C.present(s.id, x)));
    const copie = JSON.parse(JSON.stringify(s));
    if (!C.entretien(copie, presents, Date.now())) return s;
    if (!(await C.verrou(s.id))) return s;
    try { const f = await C.lireS(s.id); if (f && C.entretien(f, presents, Date.now())) await C.ecrireS(f); return f || s; } finally { await C.liberer(s.id); }
  };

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
            store.setpx('csj:' + sid, s.id, 7 * 24 * 3600e3), store.setpx('csj:' + autre, s.id, 7 * 24 * 3600e3),
            store.setpx('lc:' + mien.code, JSON.stringify({ sid, etat: 'consomme' }), 60000), store.setpx('lc:' + code, JSON.stringify({ sid: autre, etat: 'consomme' }), 60000),
            store.del('lcp:' + sid), store.del('lcp:' + autre), store.del('lr:' + sid), store.del('lr:' + autre),
          ]);
          return ok({ session: await vueSession(s), etabli: true });
        } finally { await store.del('cspair:' + paire); }
      }
      await store.setpx('lr:' + sid, JSON.stringify({ to: autre, moi: mien.code, lui: code, t: now }), C.CFG.codeVie + 5000);
      return ok({ reconnu: true, attente: true });
    }

    case 'sync': {
      let s = await C.sessionDe(sid);
      if (!s) { const id = await store.get('csj:' + sid); const x = id && await C.lireS(id); return ok({ session: x && x.j.includes(sid) ? C.vue(x, sid, false) : null }); }
      s = await entretenir(s);
      return ok({ session: await vueSession(s) });
    }
    case 'act': {
      const s0 = await C.sessionDe(sid); if (!s0) return non(404, 'session');
      const f = C.ACTIONS[q.type]; if (!f) return non(400, 'action');
      if (q.type === 'msg' && await limited(req, 'cm:' + sid, 30, 60000)) return non(429, 'trop');
      if (!(await C.verrou(s0.id))) return non(503, 'occupe');
      let s;
      try {
        s = await C.lireS(s0.id);
        if (!s || s.etat !== 'active' || !s.j.includes(sid)) return non(404, 'session');
        const presents = await Promise.all(s.j.map(x => x === sid ? true : C.present(s.id, x)));
        C.entretien(s, presents, Date.now());
        const err = f(s, sid, q);
        await C.ecrireS(s);
        if (err) return send(res, 200, { ok: false, raison: err, session: await vueSession(s) });
      } finally { await C.liberer(s0.id); }
      return ok({ session: await vueSession(s) });
    }
    // quitter la session (partenaire absent) : aucune validation n'est transférée à une future liaison
    case 'quitter': {
      const id = await store.get('csj:' + sid);
      if (id && await C.verrou(id)) {
        try { const s = await C.lireS(id); if (s && s.j.includes(sid) && !s.fini) { s.etat = 'abandon'; s.msgs.push({ de: 'SYS', txt: 'Le partenaire a quitté la liaison.', t: Date.now() }); await C.ecrireS(s); } } finally { await C.liberer(id); }
      }
      await store.del('csj:' + sid);
      return ok({});
    }
    // récompense : fragment IV, attribué au joueur qui la réclame si sa session est terminée (idempotent)
    case 'recuperer': {
      const id = await store.get('csj:' + sid), s = id && await C.lireS(id);
      if (!s || !s.fini || !s.j.includes(sid)) return non(409, 'ordre');
      const r = E.debloquer(b, 'IV', null);
      if (!st.dc) { st.dc = 1; await P4.sauver(b, st); }
      await store.del('csj:' + sid);
      return ok({ ...r, deja: !r.gained.length }, true);
    }
  }
  return non(400, 'action');
};
