// Phase IV : état persistant de la guerre (clé p4:<sid>), copie de secours dans le badge (b.q4).
// Même principe que la Phase III : la base fait autorité, le badge ne sert que si la base est vide ou muette.
const store = require('../store');
const R = require('./regles');
const SC = require('./scenario');

// 'AAAA-MM-JJ HH:MM' = heure de Paris (décembre : UTC+1)
const at = s => Date.parse(String(s).trim().replace(' ', 'T') + ':00+01:00');
// sur le site de test (et en local), la date d'ouverture est ignorée
const ouverte = () => process.env.VERCEL_ENV !== 'production' || Date.now() >= at(SC.OUVERTURE);
const ETATS = ['NOT_STARTED', 'WAR', 'HACK_PENDING'];

const norm = x => {
  const st = { ...R.vide(), ...(x || {}) };
  if (!ETATS.includes(st.e)) st.e = 'NOT_STARTED';
  for (const k of ['res', 'fails', 'ou', 'cd', 'inc']) if (!st[k] || typeof st[k] !== 'object' || Array.isArray(st[k])) st[k] = {};
  if (!Array.isArray(st.spent)) st.spent = [];
  st.step = Math.max(0, Math.min(SC.EVENEMENTS.length, st.step | 0));
  return st;
};
const rang = st => ETATS.indexOf(st.e) * 100 + st.step + (st.uk0 ? 0.5 : 0);

const charger = async b => {
  let x = null;
  try { x = await store.get('p4:' + b.sid); if (typeof x === 'string') x = JSON.parse(x); } catch (e) { console.error('p4 etat', e.message); }
  const bb = norm(b.q4), st = x ? norm(x) : bb;
  const r = rang(bb) > rang(st) ? bb : st;                    // une progression validée n'est jamais perdue
  copier(b, r);
  return r;
};
const copier = (b, st) => {
  b.q4 = st;
  Object.defineProperty(b, '_p4', { value: st, enumerable: false, configurable: true, writable: true });
};
const sauver = async (b, st) => {
  copier(b, st);
  try { await store.set('p4:' + b.sid, JSON.stringify(st)); } catch (e) { console.error('p4 sauver', e.message); }
};
// résumé pour la vue du terminal (sans aucun contenu de la guerre)
const resume = b => b.fr.includes('III') ? { ouverte: ouverte(), e: (b._p4 || norm(b.q4)).e } : null;

module.exports = { ouverte, charger, sauver, resume, norm, SC, R };
