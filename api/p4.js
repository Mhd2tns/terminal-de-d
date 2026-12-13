// Phase IV : « La guerre des souverains ».
// Toutes les décisions (ordre, disponibilité, récupération, réussite) sont prises ici, jamais par la page.
// La page ne reçoit que le brief de l'intervention en cours ; les solutions restent dans scenario.js.
// La victoire militaire mène à l'état HACK_PENDING : elle ne donne PAS le fragment IV.
const B = require('./_lib/badge');
const E = require('./_lib/engine');
const P4 = require('./_lib/phase4/etat');
const { limited, body, send } = require('./_lib/guard');
const { SC, R } = P4;

// durée minimale (s) entre la fin du 7e front et la fin de l'incident UK0 (transmission + évacuation + duel)
const UK0_MIN = 30;
const local = () => process.env.P3_SANS_DUREE === '1' && !process.env.VERCEL_ENV;   // tests automatisés en local uniquement

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  const q = body(req), b = B.open(q.badge);
  if (!b) return send(res, 401, { ok: false });
  if (!b.fr.includes('III') || !P4.ouverte()) return send(res, 403, { ok: false });
  if (await limited(req, 'p4', 90, 60000)) return send(res, 429, { ok: false, slow: true });
  const st = await P4.charger(b), now = Date.now();
  const pub = () => R.publique(SC, st, Date.now());
  const ok = (extra, vue) => send(res, 200, { ok: true, p4: pub(), ...(extra || {}), ...(vue ? E.view(b) : {}), badge: B.seal(b) });
  const non = (code, extra) => send(res, code, { ok: false, p4: pub(), ...(extra || {}) });
  const id = String(q.id || '').slice(0, 8), who = String(q.who || '').slice(0, 20);

  switch (q.action) {
    case 'etat': return ok();
    case 'ouvrir':                                         // bouton OUVRIR LA SURVEILLANCE TACTIQUE
      if (st.e === 'NOT_STARTED') { st.e = 'WAR'; st.t = now; await P4.sauver(b, st); }
      return ok();
    case 'deployer': {
      const r = R.deployer(SC, st, now, id, who);
      if (r.erreur) return non(409, { raison: r.erreur });
      await P4.sauver(b, st);
      return ok({ resultat: r });
    }
    case 'replier': {
      const r = R.replier(SC, st, now, id);
      if (r.erreur) return non(409, { raison: r.erreur });
      await P4.sauver(b, st);
      return ok({ resultat: r });
    }
    case 'ignorer': {
      const r = R.ignorer(SC, st, now, id);
      if (r.erreur) return non(409, { raison: r.erreur });
      await P4.sauver(b, st);
      return ok();
    }
    case 'uk0': {
      if (st.uk0) return ok();
      const r = R.finUk0(SC, st, now, local() ? 0 : UK0_MIN);
      if (r.erreur) return non(409, { raison: r.erreur, attente: r.attente });
      await P4.sauver(b, st);
      return ok();
    }
    case 'terminer': {                                     // fin de la séquence de retraite
      if (st.e === 'HACK_PENDING') { ajouterTerminal(b); return ok({ deja: true }, true); }
      const r = R.terminer(SC, st);
      if (r.erreur) return non(409, { raison: r.erreur });
      ajouterTerminal(b);
      await P4.sauver(b, st);
      return ok({}, true);
    }
    case 'scenario':                                       // mode rejeu : seulement après la fin officielle
      if (st.e !== 'HACK_PENDING') return non(403);
      return ok({ scenario: { SECTEURS: SC.SECTEURS, RESERVE: SC.RESERVE, RECUPERATION: SC.RECUPERATION, REPLIS_MAX: SC.REPLIS_MAX, VICTOIRES_MIN: SC.VICTOIRES_MIN, CAPACITE: SC.CAPACITE, EVENEMENTS: SC.EVENEMENTS, UK0_APRES: SC.UK0_APRES, IMPREVUS: SC.IMPREVUS, TEXTES: SC.TEXTES } });
    // POINT D'INTÉGRATION — piratage du terminal abandonné de Nass (état HACK_PENDING).
    // La mécanique n'est pas encore définie : aucune action ici ne valide quoi que ce soit
    // ni ne délivre le fragment IV. Elle sera ajoutée (et vérifiée côté serveur) plus tard.
  }
  return non(400);
};

// nouvelle entrée du terminal : terminal abandonné (verrouillé, en attente du piratage)
function ajouterTerminal(b) { if (!b.ar.includes('tnass')) b.ar.push('tnass'); }
