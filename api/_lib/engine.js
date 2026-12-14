// Moteur : publication par date, archives, commandes, fragments Override, matricules.
const crypto = require('crypto');
const C = require('./contenu');
const S = require('./secret');
const store = require('./store');
const { norm } = require('./guard');
const X = require('./bonus');
const P2 = require('./phase2');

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
// préfixe : D (fidèle de D.) ou N (résistance de Nass) ; le reste du format est inchangé
const makeMat = (p = 'D') => { const d = String(crypto.randomInt(0, 1e6)).padStart(6, '0'); return p + '-' + d + check(d); };
const matFormat = m => { const x = /^([DN])-?(\d{6})([A-Z]{2})$/.exec(String(m || '').toUpperCase().replace(/\s/g, '')); return x ? x[1] + '-' + x[2] + x[3] : null; };
const matSigned = m => { const f = matFormat(m); return !!f && check(f.slice(2, 8)) === f.slice(8); };

const issue = async (b, camp = 'D') => {
  if (b.m) return;
  const now = new Date().toISOString();
  try {
    const prev = await store.get('sid:' + b.sid);
    if (prev) { b.m = prev; b.mt = now; return; }                  // matricule déjà attribué à cette progression : jamais remplacé
    for (let i = 0; i < 12; i++) {
      const m = makeMat(camp);
      const rec = { m, cree: now, statut: 'libre', pseudo: '', valide: '', vu: 0, alg: camp, sid: b.sid, reussite: now };
      if (await store.setnx('mat:' + m, JSON.stringify(rec))) {
        await store.push('mats', m); await store.set('sid:' + b.sid, m);
        b.m = m; b.mt = now; return;
      }
    }
  } catch (e) { console.error('matricule', e.message); }
  b.m = makeMat(camp); b.mt = now; // stockage indisponible : matricule signé quand même
};

// ---------- fragments ----------
const grant = (b, ref, gained) => {
  if (!ref || !ROM.includes(ref) || closed() || b.fr.includes(ref)) return;
  b.fr.push(ref); gained.push(ref);
};
const all5 = b => ROM.every(r => b.fr.includes(r));
const finish = async () => {}; // le matricule n'est plus donné automatiquement : il faut valider l'ordre

// ---------- ce que le joueur a le droit de voir ----------
// transmission_04 : rapport ajouté une fois la guerre (Phase IV) terminée
const p4texte = (b, c) => { const P4 = require('./phase4/etat'); return P4.ouverte() && b.q4 && b.q4.e === 'HACK_PENDING' ? { t: c.t + P4.SC.TRANSMISSION_FIN } : c || {}; };
const doc = (id, n, c) => ({ id, n, ...(c.list ? { list: c.list } : { t: c.t || '' }), ...(c.decret ? { decret: c.decret } : {}) });
const view = b => {
  const P5 = require('./phase5'), v5 = P5.acces(b);
  // Phase V : addenda ajoutés aux documents existants (jamais à la place de leur contenu) + indexation_residuelle.txt
  const files = S.files.map((f, i) => ({ id: f.id || 'f' + i, ...f }))
    .map(f => v5 && f.n === 'journal_de_D.txt' ? { ...f, t: (f.t || '') + P5.ADD_JOURNAL } : f)
    .concat(live(C.transmissions).map(x => doc('t:' + x.id, x.nom, x)))
    .concat(v5 ? [{ ...P5.INDEXATION }] : []);
  const archives = live(C.archives)
    .filter(a => !a.cache || b.ar.includes(a.id))
    .map(a => b.ar.includes(a.id) ? { ...doc('a:' + a.id, a.nom, a.id === 'trans04' ? p4texte(b, a.contenu) : a.id === 'comm03' && v5 ? { t: ((a.contenu || {}).t || '') + P5.ADD_COMM } : a.contenu || {}), arc: 1 } : { id: 'a:' + a.id, n: a.nom, arc: 1, lock: 1, code: !!a.code });
  const o = C.override;
  const done = all5(b) && b.m;
  const alg = done ? (b.alg || b.m[0]) : null;                        // anciens matricules (avant le choix) : préfixe D conservé
  const choix = all5(b) && !b.m && !!b.phr;                            // phrase validée : ultime allégeance à choisir
  const st = b._p3, verrou = !!st && st.e !== 'NOT_STARTED' && st.e !== 'COMPLETED';
  // Phase III en cours : le terminal est pris en otage, les documents ne sont plus servis
  const masque = l => l.map(f => ({ id: f.id, n: f.n, ...(f.arc ? { arc: 1 } : {}), ...(f.lock ? { lock: 1 } : { t: '' }) }));
  return {
    files: verrou ? masque(files) : files, archives: verrou ? masque(archives) : archives,
    p2: P2.cfg.actif ? P2.statut(b) : { tx: false, dc: false },
    p4: require('./phase4/etat').resume(b),
    ...(process.env.VERCEL_ENV !== 'production' ? { test: true } : {}),   // TEMPORAIRE : outils du site de test
    p5: v5 ? { acces: true, valide: !!b.p5ok, fini: b.fr.includes('V'), dcl: !!b.p5d, ...(b.fr.includes('V') && b.m ? { dclTxt: ['De nouvelles informations concernant les deux souverains sont désormais accessibles.', 'Le registre des sujets a été actualisé et une nouvelle archive multiverselle est disponible.'] } : {}) } : null,
    p3: b.fr.includes('II') ? (st ? require('./phase3/etat').publique(b, st) : { cp: b.p3 || 0, fini: b.fr.includes('III') }) : null,
    override: {
      slots: (done || choix ? o.ordre : ROM).map(n => ({ n, w: b.fr.includes(n) ? o.fragments[n] : null })),
      count: ROM.filter(r => b.fr.includes(r)).length,
      ...(all5(b) && !b.m && !b.phr ? { reordonner: true } : {}),
      ...(choix ? { allegeance: true } : {}),
      ...(done ? { mat: b.m, alg, phrase: o.phrase, dossier: `Adresse : ${o.adresse}\nMot de passe : ${o.motDePasse}\nPhrase secrète : ${o.phrase}\nAllégeance : ${alg === 'N' ? 'NASS — Résistance' : 'D. — Fidèle'}\nMatricule : ${b.m}` } : {}),
    },
  };
};

// ---------- recherche d'une commande ----------
// 1) forme stricte (accents, casse, espaces, tirets, underscores ignorés ; la ponctuation compte : « D » ≠ « D. »)
// 2) sinon forme large (seuls lettres et chiffres comptent)
const strict = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s_\-]/g, '');
const find = (list, q) => {
  const a = strict(q), b = norm(q);
  if (!a) return null;
  return list.find(x => (x.mots || []).some(w => strict(w) === a)) || (b ? list.find(x => (x.mots || []).some(w => norm(w) === b)) : null) || null;
};
const pick = a => a[Math.floor(Math.random() * a.length)];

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
    const c = find(live(C.commandes), q.cmd);              // vraies commandes : toujours prioritaires
    const t = !c && P2.cfg.actif && b.fr.includes('I') && P2.commande(q.cmd); // Phase II : transmission prioritaire
    const e = !c && !t && find(X.bonus, q.cmd);             // Easter eggs : texte + effet, jamais de fragment
    if (t) {
      if (!b.dc) b.tx = Date.now();                          // chrono serveur de la transmission
      r.out = ['> TRANSMISSION PRIORITAIRE ENTRANTE.'];
      r.transmission = { src: P2.cfg.transmission.src || '', revoir: !!b.dc };
    } else if (e) { r.out = [pick(e.reponses)]; if (e.effet) r.effet = e.effet; r.bonus = 1; }
    else if (!c) { const u = X.inconnues; r.out = [Math.random() < u.frequenceVariantes ? pick(u.variantes) : u.standard]; r.bad = 1; }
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
    else if (b.m || b.phr) { r.valide = 1; if (!b.m) r.allegeance = 1; }
    else if (closed()) { r.out = ['> le protocole est clos.']; r.bad = 1; }
    else if (ok) { b.phr = Date.now(); r.valide = 1; r.allegeance = 1; }   // le matricule n'est généré qu'après l'ultime allégeance
    else { r.out = ['ORDRE INCORRECT — TRANSMISSION REJETÉE']; r.bad = 1; }
  } else if (q.allegeance != null) {
    // choix définitif : atomique (réservation alg:<sid>) et idempotent ; le préfixe ne dépend que du serveur
    const voulu = q.allegeance === 'N' ? 'N' : q.allegeance === 'D' ? 'D' : null;
    if (!all5(b) || (!b.phr && !b.m)) { r.out = ['> phrase finale non validée.']; r.bad = 1; }
    else if (b.m) { r.valide = 1; r.alg = b.alg || b.m[0]; }
    else if (!voulu) { r.out = ['> choix invalide.']; r.bad = 1; }
    else if (closed()) { r.out = ['> le protocole est clos.']; r.bad = 1; }
    else {
      let camp = voulu;
      try { if (!(await store.setnx('alg:' + b.sid, voulu))) camp = (await store.get('alg:' + b.sid)) || voulu; } catch (_) {}
      b.alg = camp; await issue(b, camp); r.valide = 1; r.alg = camp; r.nouveau = 1; r.reaction = require('./phase5').REACTION[camp];
    }
  } else if (q.enigme != null) {
    const e = live(C.enigmes).find(x => x.id === q.enigme);
    if (e && norm(q.reponse) && (e.reponses || []).some(x => norm(x) === norm(q.reponse))) grant(b, e.debloque, r.gained);
    else r.bad = 1;
  }
  if (r.gained.length && closed()) r.gained = [];
  return r;
};

// déblocage depuis un autre module (Phase II) : fragment + archive associée
const debloquer = (b, ref, archiveId) => {
  const r = { gained: [] };
  grant(b, ref, r.gained);
  const a = archiveId && (C.archives || []).find(x => x.id === archiveId);
  if (a && r.gained.length) { if (!b.ar.includes(a.id)) b.ar.push(a.id); r.ouvrir = 'a:' + a.id; }
  return r;
};

module.exports = { view, act, finish, matFormat, matSigned, closed, ROM, debloquer };
