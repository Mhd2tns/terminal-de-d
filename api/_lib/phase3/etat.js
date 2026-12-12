// Phase III : machine à états persistante (progression authentifiée).
// Source d'autorité : la base (clé p3:<sid>). Le badge en garde une copie de secours,
// utilisée seulement si la base n'a aucun enregistrement ou ne répond pas.
// Restaurer un ancien badge ou modifier le stockage local ne fait donc pas reculer l'état.
const crypto = require('crypto');
const store = require('../store');
const S = require('../secret');
const D = require('./dialogues');

const ETATS = ['NOT_STARTED', 'ANCHOR_INITIALIZATION', 'NASS_INTRUSION', 'COMMUNICATION', 'AUXILIARY_CHANNEL', 'BOSS_PHASE', 'VICTORY_SEQUENCE', 'COMPLETED'];
const rang = e => ETATS.indexOf(e);
const NB = 5;
// durée minimale (s) passée dans une étape avant de pouvoir passer à la suivante
const MIN = { ANCHOR_INITIALIZATION: 8, NASS_INTRUSION: 15, AUXILIARY_CHANNEL: 6 };
const NB_CANAL = D.canal.length, NB_FINAL = D.final.length;
// commandes qui lancent la phase (comparées lettres et chiffres seulement)
const COMMANDES = ['protocoleancrageexe', 'protocoleancrage', 'ancrage', 'ancrageexe'];

const CLE = crypto.createHash('sha256').update('p3code|' + (process.env.BADGE_SECRET || S.badgeKey)).digest();
const B32 = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
// code de session affiché au joueur bloqué, pour que l'organisateur le retrouve (/gestion)
const code = sid => { const h = crypto.createHmac('sha256', CLE).update(String(sid)).digest(); let c = ''; for (let i = 0; i < 8; i++) c += B32[h[i] % 32]; return c.slice(0, 4) + '-' + c.slice(4); };

const vide = () => ({ e: 'NOT_STARTED', i: 0, cp: 0, lu: false, cm: false, t: 0 });
const depuisBadge = b => ({ e: ETATS.includes(b.p3e) ? b.p3e : 'NOT_STARTED', i: b.p3i | 0, cp: b.p3 | 0, lu: !!b.p3lu, cm: !!b.p3cm, t: +b.p3t || 0 });
const lireBase = async sid => { const x = await store.get('p3:' + sid); return x ? (typeof x === 'string' ? JSON.parse(x) : x) : null; };

// état courant du joueur (attaché au badge, non enregistré dedans tel quel)
const charger = async b => {
  let st = null;
  try { st = await lireBase(b.sid); } catch (e) { console.error('p3 etat', e.message); }
  const bb = depuisBadge(b);
  st = st ? { ...vide(), ...st } : bb;
  if (bb.cp > st.cp) st.cp = bb.cp;                                   // un checkpoint validé n'est jamais perdu
  if (bb.lu) st.lu = true;
  if (b.fr.includes('III')) st.e = 'COMPLETED';                        // fragment III détenu = phase terminée
  if (!ETATS.includes(st.e)) st.e = 'NOT_STARTED';
  if (st.cp > NB) st.cp = NB;
  copier(b, st);
  return st;
};
const copier = (b, st) => {
  b.p3 = st.cp; b.p3e = st.e; b.p3i = st.i; b.p3t = st.t;
  if (st.lu) b.p3lu = 1; if (st.cm) b.p3cm = 1; else delete b.p3cm;
  Object.defineProperty(b, '_p3', { value: st, enumerable: false, configurable: true, writable: true });
};
const sauver = async (b, st) => {
  copier(b, st);
  try {
    await store.set('p3:' + b.sid, JSON.stringify(st));
    await store.setnx('p3c:' + code(b.sid), b.sid);
  } catch (e) { console.error('p3 sauver', e.message); }
};
const entrer = (st, e, extra) => Object.assign(st, { e, i: 0, t: Date.now() }, extra || {});
const verrouille = st => !!st && st.e !== 'NOT_STARTED' && st.e !== 'COMPLETED';
// nom public de l'étape (BOSS_PHASE_1 … BOSS_PHASE_5)
const nom = st => st.e === 'BOSS_PHASE' ? 'BOSS_PHASE_' + Math.min(NB, st.cp + 1) : st.e;
const publique = (b, st) => ({
  etat: nom(st), e: st.e, i: st.i, cp: st.cp, total: NB, lu: !!st.lu, cm: !!st.cm,
  verrou: verrouille(st), fini: st.e === 'COMPLETED' || b.fr.includes('III'),
  ...(verrouille(st) ? { code: code(b.sid) } : {}),
});
// état COMPLETED enregistré (ou forcé par l'organisateur) mais fragment absent du badge : on le rend
const finaliser = (b, st) => {
  if (st.e !== 'COMPLETED' || b.fr.includes('III')) return null;
  const r = require('../engine').debloquer(b, 'III', 'comm03');
  for (const a of ['comm03', 'trans04']) if (!b.ar.includes(a)) b.ar.push(a);
  return r;
};
const estCommande = (cmd, norm) => COMMANDES.includes(norm(cmd));

module.exports = { ETATS, rang, NB, MIN, NB_CANAL, NB_FINAL, charger, sauver, entrer, verrouille, nom, publique, code, estCommande, finaliser, lireBase, vide };
