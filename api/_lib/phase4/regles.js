// Phase IV : règles de la guerre (disponibilité des renforts, ordre, récupération, dénouements).
// Module PUR, sans aucun texte ni solution : le scénario est passé en paramètre.
// Le même fichier sert au serveur (partie officielle) et à la page (mode rejeu, via /api/p4e).
(function (racine, fabrique) {
  const R = fabrique();
  if (typeof module !== 'undefined' && module.exports) module.exports = R; else racine.P4R = R;
})(typeof self !== 'undefined' ? self : this, function () {
  const vide = () => ({ e: 'NOT_STARTED', step: 0, res: {}, fails: {}, spent: [], ou: {}, cd: {}, inc: {}, uk0: 0, tu: 0, t: 0 });
  const secteur = (sc, n) => sc.SECTEURS.find(s => s.n === n);
  const nbRes = (st, v) => Object.values(st.res).filter(x => x === v).length;

  // unités de D. qui ne sont plus retenues sur leur front initial
  const liberes = (sc, st) => {
    const l = [...sc.RESERVE];
    for (const ev of sc.EVENEMENTS) if (st.res[ev.id]) l.push(...secteur(sc, ev.secteur).d);
    return l;
  };
  const nettoyer = (st, now) => { for (const n of Object.keys(st.cd)) if (st.cd[n] <= now) delete st.cd[n]; };
  const dispo = (sc, st, now) => liberes(sc, st).filter(n => !st.spent.includes(n) && !(st.cd[n] > now));
  const uk0Requis = (sc, st) => st.step >= sc.UK0_APRES && !st.uk0;
  const enCours = st => st.e === 'WAR';

  // intervention principale en attente (une seule à la fois, ordre strict) ; différée si son renfort revient de récupération
  const actif = (sc, st, now) => {
    if (!enCours(st) || st.step >= sc.EVENEMENTS.length || uk0Requis(sc, st)) return null;
    const ev = sc.EVENEMENTS[st.step];
    return st.cd[ev.solution] > now ? null : ev;
  };
  const attente = (sc, st, now) => enCours(st) && st.step < sc.EVENEMENTS.length && !uk0Requis(sc, st) && !actif(sc, st, now);
  // imprévus ouverts : après le dénouement associé, quand leur renfort dédié est réellement disponible
  const imprevus = (sc, st, now) => !enCours(st) ? [] : sc.IMPREVUS.filter(i => st.res[i.apres] && !st.inc[i.id] && !(st.cd[i.solution] > now) && !st.spent.includes(i.solution));
  const repliPossible = (sc, st, ev) => !!ev && (st.fails[ev.id] | 0) >= 1 && nbRes(st, 'neutre') < sc.REPLIS_MAX;
  const fin = (sc, st) => st.step >= sc.EVENEMENTS.length && !!st.uk0;
  const score = st => nbRes(st, 'ok');

  const reaction = (sc, cible, who) => (cible.echecs && cible.echecs[who]) || `${who} ${sc.CAPACITE[who] || 'intervient'}, mais ${cible.contrainte}.`;

  // affectation d'un renfort ; renvoie { erreur } ou le résultat (l'état est modifié sur place)
  const deployer = (sc, st, now, id, who) => {
    nettoyer(st, now);
    if (!enCours(st)) return { erreur: 'etat' };
    const ev = actif(sc, st, now), inc = imprevus(sc, st, now).find(i => i.id === id);
    const cible = ev && ev.id === id ? ev : inc;
    if (!cible) return { erreur: 'cible' };
    if (!dispo(sc, st, now).includes(who)) return { erreur: 'renfort' };
    const ok = who === cible.solution;
    if (ok) {
      st.spent.push(who); st.ou[who] = cible === ev ? 's' + ev.secteur : inc.id;
      if (cible === ev) { st.res[ev.id] = 'ok'; st.step++; if (st.step === sc.UK0_APRES) st.tu = now; }
      else st.inc[inc.id] = 'ok';
    } else {
      st.cd[who] = now + sc.RECUPERATION * 1000;
      if (cible === ev) st.fails[ev.id] = (st.fails[ev.id] | 0) + 1;
    }
    return { ok, who, id, principal: cible === ev, secteur: cible === ev ? ev.secteur : 0, effet: ok ? cible.effet : 'echec', texte: ok ? cible.succes : reaction(sc, cible, who), recup: ok ? 0 : sc.RECUPERATION };
  };
  // dénouement tactique sans point (après au moins un échec, deux au maximum)
  const replier = (sc, st, now, id) => {
    const ev = actif(sc, st, now);
    if (!ev || ev.id !== id) return { erreur: 'cible' };
    if (!repliPossible(sc, st, ev)) return { erreur: 'repli' };
    st.res[ev.id] = 'neutre'; st.step++; if (st.step === sc.UK0_APRES) st.tu = now;
    return { ok: false, neutre: true, id, principal: true, secteur: ev.secteur, effet: 'repli', texte: sc.TEXTES.repli };
  };
  const ignorer = (sc, st, now, id) => {
    const inc = imprevus(sc, st, now).find(i => i.id === id);
    if (!inc) return { erreur: 'cible' };
    st.inc[id] = 'ignore';
    return { id };
  };
  const finUk0 = (sc, st, now, min) => {
    if (!enCours(st) || !uk0Requis(sc, st)) return { erreur: 'ordre' };
    if (now - (st.tu || 0) < min * 1000) return { erreur: 'tot', attente: Math.ceil(min * 1000 - (now - st.tu)) };
    st.uk0 = 1; return {};
  };
  const terminer = (sc, st) => {
    if (!enCours(st) || !fin(sc, st) || score(st) < sc.VICTOIRES_MIN) return { erreur: 'ordre' };
    for (const i of sc.IMPREVUS) if (!st.inc[i.id]) st.inc[i.id] = 'ignore';
    st.e = 'HACK_PENDING'; st.cd = {};
    return {};
  };

  // ce que la page a le droit de voir (aucune solution, seulement le brief de l'intervention en cours)
  const publique = (sc, st, now) => {
    nettoyer(st, now);
    const ev = actif(sc, st, now), recup = {};
    for (const n of Object.keys(st.cd)) recup[n] = st.cd[n] - now;
    return {
      e: st.e, step: st.step, total: sc.EVENEMENTS.length, score: score(st), neutres: nbRes(st, 'neutre'), replisMax: sc.REPLIS_MAX, min: sc.VICTOIRES_MIN,
      fronts: sc.SECTEURS.map(s => { const x = sc.EVENEMENTS.find(v => v.secteur === s.n); return st.res[x.id] || 'actif'; }),
      dispo: enCours(st) ? dispo(sc, st, now) : [], recup, recupTotal: sc.RECUPERATION, liberes: liberes(sc, st), epuises: [...st.spent], ou: { ...st.ou },
      actif: ev ? { id: ev.id, secteur: ev.secteur, titre: sc.SECTEURS.find(s => s.n === ev.secteur).titre, contexte: ev.contexte, objectif: ev.objectif, dialogue: ev.dialogue, echecs: st.fails[ev.id] | 0, repli: repliPossible(sc, st, ev) } : null,
      attente: attente(sc, st, now),
      imprevus: imprevus(sc, st, now).map(i => ({ id: i.id, x: i.x, y: i.y, titre: i.titre, contexte: i.contexte, objectif: i.objectif })),
      incs: { ...st.inc },
      uk0: st.step >= sc.UK0_APRES ? (st.uk0 ? 'fait' : 'a_jouer') : 'non',
      fin: enCours(st) && fin(sc, st),
      textes: {
        ouverture: sc.TEXTES.ouverture,
        ...(st.step >= sc.UK0_APRES && !st.uk0 && enCours(st) ? { uk0: sc.TEXTES.uk0Avant } : {}),
        ...(enCours(st) && fin(sc, st) ? { retraite: sc.TEXTES.retraite, victoire: sc.TEXTES.victoire, terminal: sc.TEXTES.terminal } : {}),
      },
    };
  };

  return { vide, liberes, dispo, actif, imprevus, deployer, replier, ignorer, finUk0, terminer, publique, fin, score, nettoyer };
});
