// =====================================================================
//  PHASE IV — DÉCRYPTAGE COOPÉRATIF DE L'APPAREIL DE NASS (serveur uniquement)
//  Codes de liaison temporaires, authentification réciproque, session à deux rôles,
//  quatre modules asymétriques. Toutes les solutions restent ici ; chaque joueur ne
//  reçoit que ce que son rôle a le droit de voir. Stockage : Upstash Redis (store.js).
// =====================================================================
const crypto = require('crypto');
const store = require('../store');

// ---------- paramètres réglables ----------
const CFG = {
  codeVie: 30000,          // ms : durée de validité d'un code de liaison
  presence: 7000,          // ms sans nouvelles avant « PARTENAIRE DÉCONNECTÉ »
  m1: { tolerance: 14, sync: 90 },                                   // ° de tolérance par axe, synchronisation minimale (%)
  duree: (process.env.VERCEL_ENV !== 'production' && +process.env.COOP_DUREE_S) || 120,   // s : chronomètre GLOBAL (surchargeable en local pour les tests) des quatre modules (démarre quand les deux joueurs sont prêts)
  m4: { vague: 6, objectif: 12, penalite: 4, paquets: 5, pieges: 4 },  // s par vague, paquets, s retirées au chronomètre global par piège, par vague
  chatMax: 40, chatLong: 160,
};
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';           // sans O/0, I/1, L
const RUNES = ['ᛟ', 'ᛉ', 'ᛞ', 'ᚦ', 'ᚱ', 'ᚨ', 'ᛇ', 'ᛈ', 'ᛊ', 'ᛏ', 'ᛒ', 'ᛗ'];
const ROMAIN = ['I', 'II', 'III', 'IV', 'V'];
const MOTS_D = ['VESPER', 'HALCYON', 'ORPHEE', 'CERBERE', 'ASTREE', 'MERIDIEN', 'ZENITH', 'NADIR'];
const MOTS_R = ['ECHO', 'SIGMA', 'TALOS', 'HYDRE', 'NOCTURNE', 'PRISME', 'VECTEUR', 'BALISE'];
const COORDS = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C1', 'C2', 'C3', 'C4', 'D1', 'D2', 'D3', 'D4'];

const ri = n => crypto.randomInt(n);
const J = x => (x == null ? null : typeof x === 'string' ? JSON.parse(x) : x);
const norm = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const joli = c => c.slice(0, 3) + '-' + c.slice(3);
const SEMAINE = 7 * 24 * 3600 * 1000;

// ---------- codes de liaison ----------
const nouveauCode = async sid => {
  for (let k = 0; k < 12; k++) {
    let c = ''; for (let i = 0; i < 6; i++) c += ALPHA[ri(ALPHA.length)];
    const exp = Date.now() + CFG.codeVie;
    // unicité garantie par SET NX tant que le code existe en base (actif ou consommé)
    if (await store.setpx('lc:' + c, JSON.stringify({ sid, exp, etat: 'actif', cree: Date.now() }), CFG.codeVie + 60000, true)) {
      await store.setpx('lcp:' + sid, JSON.stringify({ code: c, exp }), CFG.codeVie + 60000);
      return { code: c, exp };
    }
  }
  throw new Error('code');
};
const codeValide = async (c, sid) => { const x = J(await store.get('lc:' + c)); return !!x && x.etat === 'actif' && x.exp > Date.now() && (!sid || x.sid === sid) ? x : null; };
const monCode = async (sid, renouveler) => {
  const x = J(await store.get('lcp:' + sid));
  if (x && x.exp > Date.now() && await codeValide(x.code, sid)) return x;
  if (x) await store.setpx('lc:' + x.code, JSON.stringify({ sid, exp: x.exp, etat: 'expire' }), 60000);
  return renouveler ? nouveauCode(sid) : null;
};

// ---------- session ----------
const genere = () => {
  const ordre = [1, 2, 3, 4, 5]; for (let i = 4; i > 0; i--) { const j = ri(i + 1); [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; }
  const glyphes = [...RUNES]; for (let i = glyphes.length - 1; i > 0; i--) { const j = ri(i + 1); [glyphes[i], glyphes[j]] = [glyphes[j], glyphes[i]]; }
  const cases = [0, 1, 2, 3, 4, 5, 6, 7, 8]; for (let i = 8; i > 0; i--) { const j = ri(i + 1); [cases[i], cases[j]] = [cases[j], cases[i]]; }
  const cle = 3 + ri(21);
  const dest = MOTS_D[ri(MOTS_D.length)] + '-' + (10 + ri(90)), relais = MOTS_R[ri(MOTS_R.length)] + '-' + (10 + ri(90));
  const clair = `DESTINATION : ${dest} // RELAIS : ${relais} // TRANSMISSION SCELLEE`;
  return {
    m1: { x: 30 + 10 * ri(31), y: 30 + 10 * ri(31), z: 30 + 10 * ri(31), f: 25 + ri(48), a: 30 + ri(53), cle },
    m2: { runes: cases.slice(0, 5).map((c, i) => ({ g: glyphes[i], x: 16 + (c % 3) * 34 + ri(9) - 4, y: 20 + Math.floor(c / 3) * 30 + ri(9) - 4, o: ordre[i] })) },
    m3: { dest, relais, chiffre: cesar(clair, cle) },
    m4: { graine: crypto.randomBytes(8).toString('hex') },
  };
};
const cesar = (t, d) => t.replace(/[A-Z]/g, ch => String.fromCharCode((ch.charCodeAt(0) - 65 + d + 26) % 26 + 65));
const nouvelleSession = (a, b) => {
  const op = ri(2) ? a : b;
  return {
    id: crypto.randomBytes(9).toString('base64url'), j: [a, b], roles: { [a]: a === op ? 'OP' : 'AN', [b]: b === op ? 'OP' : 'AN' },
    v: 0, essai: 1, ch: null, t: Date.now(), mod: 0, phase: 'roles', valid: [], conf: {}, pret: {}, p: genere(), etat: 'active',
    m1: { x: 20, y: 35, z: 15, f: 20, a: 35 }, m2: { lies: [], err: 0 }, m3: { cleOk: false, err: 0, cleErr: 0 },
    m4: null, ev: [], msgs: [{ de: 'SYS', txt: 'Liaison établie. Canal de communication ouvert.', t: Date.now() }], fini: false,
  };
};
const lireS = async id => J(await store.get('cs:' + id));
const ecrireS = async s => { s.v = (s.v | 0) + 1; return store.setpx('cs:' + s.id, JSON.stringify(s), SEMAINE); };   // version croissante : le client ignore les réponses plus anciennes
// pointeur joueur → session ; contient aussi l'identifiant du partenaire (lecture de présence dans le même aller-retour)
const lien = x => { if (!x) return null; if (typeof x === 'string' && x[0] !== '{') return { id: x, lui: null }; const o = J(x); return o && o.id ? o : null; };
const verrou = async id => { for (let k = 0; k < 120; k++) { if (await store.setpx('csl:' + id, '1', 3000, true)) return true; await new Promise(r => setTimeout(r, 15 + (k % 3) * 5)); } return false; };
const liberer = id => store.del('csl:' + id);
const sessionDe = async sid => { const l = lien(await store.get('csj:' + sid)), id = l && l.id; if (!id) return null; const s = await lireS(id); return s && s.etat === 'active' && s.j.includes(sid) ? s : null; };
const present = async (id, sid) => !!(await store.get('csp:' + id + ':' + sid));
const signaler = (id, sid) => store.setpx('csp:' + id + ':' + sid, '1', CFG.presence);

// ---------- module 01 ----------
const ecartAngle = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const syncM1 = (v, c) => Math.max(0, Math.min(100, Math.round((1 - (Math.abs(v.f - c.f) / 70 * .55 + Math.abs(v.a - c.a) / 75 * .45)) * 100)));
const m1Etat = s => { const v = s.m1, c = s.p.m1, t = CFG.m1.tolerance; const ok = { x: ecartAngle(v.x, c.x) <= t, y: ecartAngle(v.y, c.y) <= t, z: ecartAngle(v.z, c.z) <= t }; const sync = syncM1(v, c); return { ok, sync, stable: ok.x && ok.y && ok.z && sync >= CFG.m1.sync }; };

// ---------- chronomètre global (référence : horloge du serveur) ----------
const chPause = (ch, now) => ch.pauseTotal + (ch.pauseDepuis ? now - ch.pauseDepuis : 0);
const chReste = (s, now) => { const ch = s.ch; if (!ch) return CFG.duree * 1000; return CFG.duree * 1000 - Math.max(0, (s.chFin || now) - ch.debut - chPause(ch, now)) - ch.penalite; };
const chNouveau = now => ({ debut: now, pauseTotal: 0, pauseDepuis: 0, penalite: 0 });
const verrouiller = (s, now) => { s.chFin = now; s.phase = 'verrou'; s.conf = {}; s.pret = {}; s.ev.push({ t: now, k: 'verrou' }); };

// ---------- module 04 : grille par vague, entièrement côté serveur ----------
const prng = str => { let h = 2166136261 >>> 0; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } let a = h >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const grille = (graine, w) => { const r = prng(graine + ':' + w), t = []; for (let i = 0; i < CFG.m4.paquets; i++) t.push('data'); for (let i = 0; i < CFG.m4.pieges; i++) t.push('virus'); while (t.length < 16) t.push('vide'); for (let i = 15; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
// temps écoulé dans l'extraction (les pauses du chronomètre global gèlent aussi les vagues)
const m4Ecoule = (s, now) => { const m = s.m4; if (!m || !m.debut || !s.ch) return 0; return Math.max(0, (m.fin || s.chFin || now) - m.debut - (chPause(s.ch, now) - m.p0)); };
const m4Vague = (s, now) => Math.floor(m4Ecoule(s, now) / (CFG.m4.vague * 1000));

// ---------- vue filtrée par rôle ----------
const vue = (s, sid, presentLui, now = Date.now()) => {
  const role = s.roles[sid], lui = s.j.find(x => x !== sid), op = role === 'OP';
  const v = { id: s.id, role, mod: s.mod, phase: s.phase, valid: s.valid, conf: { moi: !!s.conf[sid], lui: !!s.conf[lui] }, pret: { moi: !!s.pret[sid], lui: !!s.pret[lui] },
    partenaire: presentLui, ev: s.ev.slice(-8), msgs: s.msgs.slice(-30), fini: s.fini, abandon: s.etat === 'abandon', serveur: now, v: s.v | 0, essai: s.essai || 1,
    verrou: s.phase === 'verrou', relance: s.phase === 'verrou' ? { moi: !!s.conf[sid], lui: !!s.conf[lui] } : null,
    chrono: { reste: Math.max(0, chReste(s, now)), duree: CFG.duree * 1000, pause: !!(s.ch && s.ch.pauseDepuis), actif: !!s.ch && !s.fini && s.phase !== 'verrou' && s.mod < 5 } };
  if (s.mod >= 1) { const e = m1Etat(s); v.m1 = { vals: s.m1, ...(op ? {} : { cibles: { x: s.p.m1.x, y: s.p.m1.y, z: s.p.m1.z, f: s.p.m1.f, a: s.p.m1.a }, ok: e.ok, sync: e.sync, stable: e.stable }) }; }
  if (s.valid[0]) v.indice = s.p.m1.cle;                                            // donnée technique extraite au module 01
  if (s.mod >= 2) v.m2 = { runes: s.p.m2.runes.map(r => ({ g: r.g, x: r.x, y: r.y, ...(op ? {} : { o: ROMAIN[r.o - 1] }) })), lies: s.m2.lies, err: s.m2.err };
  if (s.mod >= 3) v.m3 = { chiffre: s.p.m3.chiffre, cleOk: s.m3.cleOk, err: s.m3.err, cleErr: s.m3.cleErr, ...(s.valid[2] ? { dest: s.p.m3.dest, relais: s.p.m3.relais } : {}) };
  if (s.mod >= 4 && s.m4) {
    const m = s.m4, w = m.etat === 'cours' ? m4Vague(s, now) : m.w, e = m4Ecoule(s, now), g = grille(m.graine, w);
    v.m4 = { etat: m.etat, vague: w, dureeVague: CFG.m4.vague, resteVague: m.debut ? CFG.m4.vague * 1000 * (w + 1) - e : 0, objectif: CFG.m4.objectif, collecte: m.collecte, pause: !!(s.ch && s.ch.pauseDepuis),
      pris: (m.pris[w] || []).map(i => ({ i, t: g[i] })), pings: (m.pings || []).filter(p => p.w === w && now - p.t < 2500).map(p => p.i), erreurs: m.erreurs,
      ...(op ? {} : { grille: m.etat === 'cours' ? g : null, auth: (m.auth[w] || []) }) };
  }
  return v;
};

// ---------- actions ----------
// chaque action reçoit la session verrouillée et renvoie un message d'erreur éventuel
const ACTIONS = {
  pret(s, sid) { if (s.mod !== 0) return 'ordre'; s.pret[sid] = true; if (s.j.every(x => s.pret[x])) { s.mod = 1; s.phase = 'jeu'; s.pret = {}; s.conf = {}; s.ch = chNouveau(Date.now()); } },   // le chronomètre global démarre ici
  relancer(s, sid) {                                                // après expiration : les deux confirment, nouvelle tentative complète
    if (s.phase !== 'verrou') return 'ordre';
    s.conf[sid] = true;
    if (s.j.every(x => s.conf[x])) {
      const now = Date.now(); s.conf = {}; s.pret = {}; s.p = genere(); s.essai = (s.essai || 1) + 1;
      s.m1 = { x: 20, y: 35, z: 15, f: 20, a: 35 }; s.m2 = { lies: [], err: 0 }; s.m3 = { cleOk: false, err: 0, cleErr: 0 }; s.m4 = null;
      s.valid = []; s.mod = 1; s.phase = 'jeu'; s.chFin = 0; s.ch = chNouveau(now); s.ev.push({ t: now, k: 'relance' });
      s.msgs.push({ de: 'SYS', txt: 'Nouvelle tentative de décryptage — chronomètre réinitialisé.', t: now });
    }
  },
  m1(s, sid, q) {
    if (s.mod !== 1 || s.phase !== 'jeu' || s.roles[sid] !== 'OP') return 'role';
    const n = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));
    s.m1 = { x: n(q.x, 0, 360) % 360, y: n(q.y, 0, 360) % 360, z: n(q.z, 0, 360) % 360, f: n(q.f, 10, 80), a: n(q.a, 15, 90) };
  },
  m1ok(s, sid) {                                                    // confirmation de la stabilisation par chaque joueur
    if (s.mod !== 1 || s.phase !== 'jeu') return 'ordre';
    s.conf[sid] = true;
    if (s.j.every(x => s.conf[x])) {
      s.conf = {};
      if (!m1Etat(s).stable) { s.ev.push({ t: Date.now(), k: 'erreur', m: 1, txt: 'STABILISATION REFUSÉE — RÉGLAGES HORS TOLÉRANCE' }); return; }
      s.valid[0] = true; s.ev.push({ t: Date.now(), k: 'module', m: 1 });
      // passage automatique au module 02
      s.mod = 2; s.phase = 'jeu';
    }
  },
  rune(s, sid, q) {
    if (s.mod !== 2 || s.phase !== 'jeu' || s.roles[sid] !== 'OP') return 'role';
    const i = q.i | 0, r = s.p.m2.runes[i]; if (!r || s.m2.lies.includes(i)) return 'cible';
    if (r.o === s.m2.lies.length + 1) { s.m2.lies.push(i); if (s.m2.lies.length === 5) { s.valid[1] = true; s.phase = 'valide'; s.ev.push({ t: Date.now(), k: 'module', m: 2 }); } }
    else { s.m2.lies = []; s.m2.err++; s.ev.push({ t: Date.now(), k: 'erreur', m: 2, txt: 'SÉQUENCE RUNIQUE ROMPUE' }); }
  },
  suite(s, sid) {                                                   // les deux joueurs confirment la validation avant de poursuivre
    if (s.phase !== 'valide' || ![2, 3].includes(s.mod)) return 'ordre';
    s.conf[sid] = true;
    if (s.j.every(x => s.conf[x])) { s.conf = {}; s.mod++; s.phase = 'jeu'; if (s.mod === 4) s.m4 = m4Nouveau(); }
  },
  cle(s, sid, q) {
    if (s.mod !== 3 || s.phase !== 'jeu' || s.roles[sid] !== 'AN') return 'role';
    if ((q.k | 0) === s.p.m1.cle) s.m3.cleOk = true; else { s.m3.cleErr++; s.ev.push({ t: Date.now(), k: 'erreur', m: 3, txt: 'CLÉ DE DÉCHIFFREMENT REJETÉE' }); }
  },
  m3(s, sid, q) {
    if (s.mod !== 3 || s.phase !== 'jeu' || s.roles[sid] !== 'OP') return 'role';
    if (!s.m3.cleOk) { s.ev.push({ t: Date.now(), k: 'erreur', m: 3, txt: 'CLÉ NON CONFIRMÉE PAR L’ANALYSTE' }); return; }
    if (norm(q.dest) === norm(s.p.m3.dest) && norm(q.relais) === norm(s.p.m3.relais)) { s.valid[2] = true; s.phase = 'valide'; s.ev.push({ t: Date.now(), k: 'module', m: 3 }); }
    else { s.m3.err++; s.ev.push({ t: Date.now(), k: 'erreur', m: 3, txt: 'IDENTIFIANTS INCORRECTS — ACCÈS REFUSÉ' }); }
  },
  m4pret(s, sid) {                                                  // les vagues ne démarrent qu'avec les deux joueurs prêts (le chronomètre global, lui, continue)
    if (s.mod !== 4 || !s.m4 || s.m4.etat !== 'attente') return 'ordre';
    s.pret[sid] = true;
    if (s.j.every(x => s.pret[x])) { const now = Date.now(); s.pret = {}; s.m4.etat = 'cours'; s.m4.debut = now; s.m4.p0 = chPause(s.ch, now); }
  },
  m4clic(s, sid, q) {
    const m = s.m4; if (s.mod !== 4 || !m || m.etat !== 'cours' || s.roles[sid] !== 'OP') return 'role';
    const now = Date.now(), w = m4Vague(s, now), i = q.i | 0;
    if ((q.w | 0) !== w) return 'vague';                           // clic retardé sur une ancienne disposition : ignoré
    if (i < 0 || i > 15 || (m.pris[w] || []).includes(i)) return 'cible';
    const t = grille(m.graine, w)[i];
    if (t === 'data' && !(m.auth[w] || []).includes(i)) { s.ev.push({ t: now, k: 'info', m: 4, txt: `[${COORDS[i]}] PAQUET NON AUTHENTIFIÉ PAR L’ANALYSTE` }); return; }
    (m.pris[w] = m.pris[w] || []).push(i);
    if (t === 'data') { m.collecte++; if (m.collecte >= CFG.m4.objectif) { m.etat = 'reussi'; m.fin = now; s.chFin = now; s.phase = 'valide'; s.ev.push({ t: now, k: 'module', m: 4 }); } }
    else if (t === 'virus') { s.ch.penalite += CFG.m4.penalite * 1000; m.erreurs++; s.ev.push({ t: now, k: 'erreur', m: 4, txt: `[${COORDS[i]}] PIÈGE DE PROTECTION — −${CFG.m4.penalite} S` }); }
    for (const k of Object.keys(m.pris)) if (+k < w) delete m.pris[k];
  },
  m4ping(s, sid, q) {                                               // l'analyste signale (et authentifie s'il s'agit d'un paquet sain)
    const m = s.m4; if (s.mod !== 4 || !m || m.etat !== 'cours' || s.roles[sid] !== 'AN') return 'role';
    const now = Date.now(), w = m4Vague(s, now), i = q.i | 0; if ((q.w | 0) !== w || i < 0 || i > 15) return 'vague';
    m.pings = (m.pings || []).filter(p => now - p.t < 2500).concat({ i, w, t: now });
    if (grille(m.graine, w)[i] === 'data') { const a = (m.auth[w] = m.auth[w] || []); if (!a.includes(i)) a.push(i); }
    for (const k of Object.keys(m.auth)) if (+k < w) delete m.auth[k];
  },
  fin(s, sid) {                                                     // confirmation finale des deux participants
    if (s.mod !== 4 || !s.m4 || s.m4.etat !== 'reussi') return 'ordre';
    s.conf[sid] = true;
    if (s.j.every(x => s.conf[x])) { s.conf = {}; s.valid[3] = true; s.mod = 5; s.phase = 'fini'; s.fini = true; s.chFin = Date.now(); s.ev.push({ t: Date.now(), k: 'fini' }); }
  },
  msg(s, sid, q) {
    const txt = String(q.txt || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, CFG.chatLong); if (!txt) return 'vide';
    s.msgs.push({ de: s.roles[sid], txt, t: Date.now() }); if (s.msgs.length > CFG.chatMax) s.msgs = s.msgs.slice(-CFG.chatMax);
  },
};
const m4Nouveau = () => ({ etat: 'attente', graine: crypto.randomBytes(8).toString('hex'), debut: 0, fin: 0, p0: 0, collecte: 0, erreurs: 0, pris: {}, auth: {}, pings: [], w: 0 });
// actions autorisées une fois l'appareil verrouillé
const APRES_VERROU = new Set(['relancer', 'msg']);

// temps réel côté serveur : pause sur déconnexion avérée (présence expirée), verrouillage à zéro
const entretien = (s, presents, now) => {
  const ch = s.ch; if (!ch || s.chFin || s.fini || s.phase === 'verrou' || s.etat !== 'active') return false;
  const tous = presents.every(Boolean);
  if (!tous && !ch.pauseDepuis) { ch.pauseDepuis = now; return true; }
  if (tous && ch.pauseDepuis) { ch.pauseTotal += now - ch.pauseDepuis; ch.pauseDepuis = 0; return true; }
  if (!ch.pauseDepuis && chReste(s, now) <= 0) { if (s.m4 && s.m4.etat === 'cours') { s.m4.w = m4Vague(s, now); s.m4.fin = now; } verrouiller(s, now); return true; }
  return false;
};

module.exports = { CFG, norm, joli, monCode, codeValide, nouvelleSession, lireS, ecrireS, verrou, liberer, sessionDe, present, signaler, vue, ACTIONS, APRES_VERROU, entretien, lien, J };
