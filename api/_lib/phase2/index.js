// Phase II — dossiers confidentiels : assemblage des données, accès et validation des escouades.
const S = require('../secret');
const { norm } = require('../guard');
const cfg = require('./config');
const demo = cfg.demo ? require('./demo') : { personnages: {}, histoires: [], operations: [] };

const PERSOS = { ...demo.personnages, ...require('./personnages') };
const HISTOIRES = [...require('./histoires'), ...demo.histoires];
const OPS_DEF = require('./operations');
const OPS = OPS_DEF.length ? OPS_DEF : demo.operations;

const STATS = ['intelligence', 'force', 'vitesse', 'resistance', 'energie', 'combat', 'magie'];
const slug = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Le registre initial (liste_des_fideles.txt) reste la source des 32 sujets : rien n'y est modifié.
const REGISTRE = (S.files.find(f => f.n === 'liste_des_fideles.txt') || { list: [] }).list.map(x => ({ id: slug(x.n), pseudo: x.n, terre: x.e, statut: x.s }));
const NASS = 'nass';
const DOSSIER_NASS = { classifie: true, titre: 'TERRE-001 — DOSSIER CONFIDENTIEL', annotation: '« Je connais cet individu mieux que quiconque. Il n\'est pas nécessaire de poursuivre les investigations. »' };

const commande = q => {
  if (!cfg.commande.actif) return false;
  // comparaison stricte : majuscules, accents et espaces ignorés, ponctuation conservée (« / » obligatoire)
  const st = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s_\-]/g, '');
  const k = st(q);
  return !!k && cfg.commande.mots.some(w => st(w) === k);
};

const statut = b => ({ tx: !!b.tx && !b.dc, dc: !!b.dc, ...(b.tx || b.dc ? { src: cfg.transmission.src || '' } : {}) });

const compte = () => ({
  dossiers: REGISTRE.filter(p => p.id !== NASS && PERSOS[p.id]).length,
  sujets: REGISTRE.length,
  archives: HISTOIRES.length,
  operations: OPS.length,
});

// Données envoyées uniquement après déclassification. Aucune solution, aucune logique de critère.
// ---------- registres relationnels calculés depuis les archives ----------
// Chaque entrée : { id | avec[], type, sens: 'reciproque' | 'sortant' | 'entrant' | 'groupe', archive }
const REL = {};
const pousse = (x, e) => { if (x !== NASS) (REL[x] = REL[x] || []).push(e); };
HISTOIRES.forEach(h => (h.relations || []).forEach(r => {
  if (r.sens === 'groupe') r.groupe.forEach(x => pousse(x, { avec: r.groupe.filter(y => y !== x), type: r.type, sens: 'groupe', archive: h.id }));
  else if (r.sens === 'reciproque') { pousse(r.a, { id: r.b, type: r.type, sens: 'reciproque', archive: h.id }); pousse(r.b, { id: r.a, type: r.type, sens: 'reciproque', archive: h.id }); }
  else { pousse(r.a, { id: r.b, type: r.type, sens: 'sortant', archive: h.id }); pousse(r.b, { id: r.a, type: r.type, sens: 'entrant', archive: h.id }); }
}));
const ROLE = (h, id) => (h.roles && h.roles[id]) || 'participant';

// Après la Phase III (fragment III détenu) : certains sujets passent au statut COMPROMIS.
// Liste gardée côté serveur : elle n'est jamais envoyée aux joueurs qui n'ont pas le fragment III.
const COMPROMIS = ['bayek', 'wolf', 'zakenemaru', 'akumae', 'skull', 'bisaac', 'catlair', 'malcolm', 'mickysh', 'nirm', 'oka', 'leiman', 'sadek'];
const donnees = b => {
  const apresIII = b.fr.includes('III');
  const sujets = REGISTRE.map(p => {
    if (p.id === NASS) return { id: p.id, pseudo: p.pseudo, ...DOSSIER_NASS };
    const d = PERSOS[p.id];
    const rapports = HISTOIRES.filter(h => h.personnages.includes(p.id)).map(h => ({ id: h.id, role: ROLE(h, p.id) }));
    const comp = apresIII && COMPROMIS.includes(p.id) ? { statut: 'COMPROMIS', compromis: true } : {};
    if (!d) return { id: p.id, pseudo: p.pseudo, terre: p.terre, statut: p.statut, enAttente: true, rapports, ...comp };
    return {
      id: p.id, pseudo: p.pseudo, terre: p.terre, statut: d.statut || p.statut,
      nomCode: d.nomCode || '', nature: d.nature || '', classe: d.classe || '', origine: d.origine || '', specialisation: d.specialisation || '',
      stats: Object.fromEntries(STATS.map(k => [k, d.stats && d.stats[k] != null ? d.stats[k] : '?'])),
      capacites: { principaux: [], secondaires: [], techniques: [], equipements: [], limitations: [], ...(d.capacites || {}) },
      historique: d.historique || '', relations: REL[p.id] || [], annotation: d.annotation || '', rapports,
      ...(d.portrait ? { portrait: d.portrait } : {}),
      ...(d.theme ? { theme: d.theme } : {}),
      ...comp,
    };
  });
  const histoires = HISTOIRES.map(h => ({ id: h.id, titre: h.titre, personnages: h.personnages, roles: h.roles || {}, note: h.note || '', terre: h.terre || '', type: h.type || '', resume: h.resume || '', donnees: (h.donnees || []).map(x => Array.isArray(x) ? x : [x.cle, x.valeur]), relations: h.relations || [], rapport: h.rapport || '', annotation: h.annotation || '' }));
  const operations = OPS.map(o => ({ id: o.id, nom: o.nom, titre: o.titre || '', type: o.type || '', mission: o.mission || '', annotation: o.annotation || '', taille: o.taille, criteres: (o.criteres || []).map(c => c.texte) }));
  // Phase V : enregistrements résiduels sur quatre dossiers + archive AM-014 (uniquement une fois la phase accessible au joueur)
  const P5 = require('../phase5');
  if (P5.acces(b)) {
    sujets.forEach(x => { if (P5.INDICES[x.id] && !x.classifie && !x.enAttente) { x.addendum = P5.INDICES[x.id]; if (x.rapports) x.rapports = [...x.rapports, { id: P5.ARCHIVE_014.id, role: 'participant' }]; } });
    histoires.push({ ...P5.ARCHIVE_014 });
  }
  // après la révélation (protocole SUCCESSION terminé) : dossier de Nass déclassifié (même entrée) + archive AM-015
  if (P5.revele(b)) {
    const i = sujets.findIndex(x => x.id === NASS);
    if (i >= 0) sujets[i] = { id: NASS, pseudo: sujets[i].pseudo, ...P5.DOSSIER_NASS_DECLASSE };
    histoires.push({ ...P5.ARCHIVE_015 });
  }
  return { sujets, histoires, operations, interdits: [NASS], escouades: { actif: cfg.escouades.actif, faites: b.fr.includes(cfg.escouades.fragment) }, src: cfg.transmission.src || '', compte: compte() };
};

// ---------- validation des escouades (serveur uniquement) ----------
const valeur = (d, stat) => { const v = d && d.stats ? d.stats[stat] : null; return typeof v === 'number' ? v : norm(v) === 'incommensurable' ? 99 : null; };
const relie = (a, b, type) => {
  const t = norm(type);
  const r = (x, y) => (REL[x] || []).some(l => (l.id === y || (l.avec || []).includes(y)) && norm(l.type).includes(t));
  return r(a, b) || r(b, a);
};
const critere = (c, ids) => {
  const ds = ids.map(id => PERSOS[id]);
  const n = c.auMoins || 1;
  switch (c.type) {
    case 'stat': return ds.filter(d => { const v = valeur(d, c.stat); return v != null && v >= (c.min ?? 0) && (c.max == null || v <= c.max); }).length >= n;
    case 'champ': return ds.filter(d => d && norm(d[c.champ]) === norm(c.valeur)).length >= n;
    case 'tag': return ds.filter(d => d && (d.tags || []).some(t => norm(t) === norm(c.valeur))).length >= n;
    case 'histoire': { const h = HISTOIRES.find(x => x.id === c.id); return !!h && ids.filter(id => h.personnages.includes(id) && ROLE(h, id) === 'participant').length >= n; }
    case 'relationInterdite': return !ids.some((a, i) => ids.slice(i + 1).some(b => relie(a, b, c.relation)));
    case 'relationRequise': { let k = 0; ids.forEach((a, i) => ids.slice(i + 1).forEach(b => { if (relie(a, b, c.relation)) k++; })); return k >= n; }
    case 'inclut': return (c.ids || []).every(id => ids.includes(id));
    case 'exclut': return !(c.ids || []).some(id => ids.includes(id));
    default: return false;
  }
};

const valider = esc => {
  const valid = new Set(REGISTRE.map(p => p.id).filter(id => id !== NASS));
  const vus = new Set();
  const resultats = OPS.map(o => {
    const ids = Array.isArray(esc && esc[o.id]) ? esc[o.id].map(String) : [];
    let erreur = '';
    if (ids.length !== o.taille) erreur = 'incomplete';
    else if (ids.some(id => !valid.has(id))) erreur = 'invalide';
    else if (new Set(ids).size !== ids.length || ids.some(id => vus.has(id))) erreur = 'doublon';
    ids.forEach(id => vus.add(id));
    const crit = (o.criteres || []).map(c => !erreur && critere(c, ids));
    const okSolution = !o.solution || (o.solution.length === ids.length && o.solution.every(id => ids.includes(id)));
    const ok = !erreur && crit.every(Boolean) && okSolution;
    return { id: o.id, ok, erreur, satisfaits: crit.filter(Boolean).length, total: crit.length };
  });
  const r = cfg.escouades.retour;
  return {
    tous: OPS.length > 0 && resultats.every(x => x.ok),
    operations: resultats.map(x => ({ id: x.id, ...(r.accepte ? { ok: x.ok } : {}), ...(x.erreur ? { erreur: x.erreur } : {}), ...(r.conditions ? { satisfaits: x.satisfaits, total: x.total } : {}) })),
    ...(r.progression ? { validees: resultats.filter(x => x.ok).length, sur: resultats.length } : {}),
  };
};

module.exports = { cfg, commande, statut, compte, donnees, valider, slug };
