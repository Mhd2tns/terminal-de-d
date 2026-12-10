// Moteur : publication par date, archives, commandes, fragments Override, matricules.
const crypto = require('crypto');
const C = require('./contenu');
const S = require('./secret');
const store = require('./store');
const { norm } = require('./guard');

const ROM = ['I', 'II', 'III', 'IV', 'V'];
// 'AAAA-MM-JJ HH:MM' = heure de Paris (décembre : UTC+1)
const at = s => { if (!s) return 0; s = String(s).trim(); if (/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(s)) s = s.replace(' ', 'T') + ':00+01:00'; return Date.parse(s); };
const pub = x => !x.publie || at(x.publie) <= Date.now();
const closed = () => !!C.cloture && Date.now() > at(C.cloture);
const live = list => (list || []).filter(pub);

// ---------- matricule : D- + 6 chiffres + 2 lettres de contrôle ----------
const check = digits => {
  const h = crypto.createHmac('sha256', S.matKey).update(digits).digest();
  return String.fromCharCode(65 + h[0] % 26, 65 + h[1] % 26);
};
const makeMat = () => { const d = String(crypto.randomInt(0, 1e6)).padStart(6, '0'); return 'D-' + d + check(d); };
const matFormat = m => { const x = /^D-?(\d{6})([A-Z]{2})$/.exec(String(m || '').toUpperCase().replace(/\s/g, '')); return x ? 'D-' + x[1] + x[2] : null; };
const matSigned = m => { const f = matFormat(m); return !!f && check(f.slice(2, 8)) === f.slice(8); };

const issue = async b => {
  if (b.m) return;
  const now = new Date().toISOString();
  try {
    const prev = await store.get('sid:' + b.sid);
    if (prev) { b.m = prev; b.mt = now; return; }
    for (let i = 0; i < 12; i++) {
      const m = makeMat();
      const rec = { m, cree: now, statut: 'libre', pseudo: '', valide: '', vu: 0 };
      if (await store.setnx('mat:' + m, JSON.stringify(rec))) {
        await store.push('mats', m); await store.set('sid:' + b.sid, m);
        b.m = m; b.mt = now; return;
      }
    }
  } catch (e) { console.error('matricule', e.message); }
  b.m = makeMat(); b.mt = now; // stockage indisponible : matricule signé quand même
};

// ---------- fragments ----------
const grant = (b, ref, gained) => {
  if (!ref || !ROM.includes(ref) || closed() || b.fr.includes(ref)) return;
  b.fr.push(ref); gained.push(ref);
};
const all5 = b => ROM.every(r => b.fr.includes(r));
const finish = async () => {}; // le matricule n'est plus donné automatiquement : il faut valider l'ordre

// ---------- ce que le joueur a le droit de voir ----------
const doc = (id, n, c) => ({ id, n, ...(c.list ? { list: c.list } : { t: c.t || '' }) });
const view = b => {
  const files = S.files.map((f, i) => ({ id: f.id || 'f' + i, ...f }))
    .concat(live(C.transmissions).map(x => doc('t:' + x.id, x.nom, x)));
  const archives = live(C.archives)
    .filter(a => !a.cache || b.ar.includes(a.id))
    .map(a => b.ar.includes(a.id) ? { ...doc('a:' + a.id, a.nom, a.contenu || {}), arc: 1 } : { id: 'a:' + a.id, n: a.nom, arc: 1, lock: 1, code: !!a.code });
  const o = C.override;
  const done = all5(b) && b.m;
  return {
    files, archives,
    override: {
      slots: (done ? o.ordre : ROM).map(n => ({ n, w: b.fr.includes(n) ? o.fragments[n] : null })),
      count: ROM.filter(r => b.fr.includes(r)).length,
      ...(all5(b) && !b.m ? { reordonner: true } : {}),
      ...(done ? { mat: b.m, phrase: o.phrase, dossier: `Adresse : ${o.adresse}\nMot de passe : ${o.motDePasse}\nPhrase secrète : ${o.phrase}\nMatricule : ${b.m}` } : {}),
    },
  };
};

// ---------- actions : commande, code d'archive, réponse d'énigme ----------
const act = async (b, q) => {
  const r = { out: [], gained: [] };
  const openArchive = id => {
    const a = live(C.archives).find(x => x.id === id);
    if (!a) return;
    if (!b.ar.includes(a.id)) b.ar.push(a.id);
    grant(b, a.debloque, r.gained);
    r.ouvrir = 'a:' + a.id;
  };
  if (q.cmd != null) {
    const k = norm(q.cmd);
    const c = k && live(C.commandes).find(x => (x.mots || []).some(w => norm(w) === k));
    if (!c) { r.out = ['> commande inconnue.']; r.bad = 1; }
    else {
      const a = c.action || {};
      r.out = [].concat(a.texte || []);
      if (a.effet) r.effet = a.effet;
      if (a.ouvrir && live(C.transmissions).some(x => x.id === a.ouvrir)) r.ouvrir = 't:' + a.ouvrir;
      if (a.archive) openArchive(a.archive);
      grant(b, c.debloque, r.gained);
    }
  } else if (q.archive != null) {
    const a = live(C.archives).find(x => 'a:' + x.id === q.archive || x.id === q.archive);
    if (a && a.code && norm(q.code) && norm(q.code) === norm(a.code)) { openArchive(a.id); r.out = ['> archive déverrouillée.']; }
    else { r.out = ['> code refusé.']; r.bad = 1; }
  } else if (q.ordre != null) {
    const ok = Array.isArray(q.ordre) && q.ordre.length === 5 && q.ordre.every((n, i) => n === C.override.ordre[i]);
    if (!all5(b)) { r.out = ['> fragments incomplets.']; r.bad = 1; }
    else if (b.m) r.valide = 1;
    else if (closed()) { r.out = ['> le protocole est clos.']; r.bad = 1; }
    else if (ok) { await issue(b); r.valide = 1; }
    else { r.out = ['ORDRE INCORRECT — TRANSMISSION REJETÉE']; r.bad = 1; }
  } else if (q.enigme != null) {
    const e = live(C.enigmes).find(x => x.id === q.enigme);
    if (e && norm(q.reponse) && (e.reponses || []).some(x => norm(x) === norm(q.reponse))) grant(b, e.debloque, r.gained);
    else r.bad = 1;
  }
  if (r.gained.length && closed()) r.gained = [];
  return r;
};

module.exports = { view, act, finish, matFormat, matSigned, closed, ROM };
