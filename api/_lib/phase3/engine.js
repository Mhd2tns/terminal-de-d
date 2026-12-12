/* ==========================================================================
   PHASE III — PROTOCOLE DE REPRISE : moteur de combat déterministe (tour par tour).
   Le MÊME fichier tourne dans le navigateur (affichage) et sur le serveur
   (re-simulation du journal d'actions pour valider une phase).
   Déroulé d'un tour : salve de Nass (esquive) → ouverture (jauge de timing,
   Espace) → impact sur le contrôle de Nass → nouvelle salve.
   Règles de déterminisme : pas temporel fixe, aléatoire à graine, et uniquement
   des opérations IEEE exactes (+ - * / sqrt floor) : pas de Math.sin/cos/pow/random.
   ========================================================================== */
(function (root) {
  'use strict';

  /* ------------------------------------------------------------------------
     CONFIGURATION — tout l'équilibrage se règle ici, sans toucher au moteur.
     ------------------------------------------------------------------------ */
  const CFG = {
    tps: 60,                                   // pas de simulation par seconde
    arene: { w: 900, h: 520 },                 // résolution virtuelle du canevas
    boite: { w: 560, h: 300 },                 // zone d'esquive (centrée dans l'arène)
    joueur: {
      vitesse: 240,          // px/s
      rayon: 7,              // rayon de collision
      pv: 100,               // intégrité maximale (rétablie à chaque nouvelle tentative de phase)
      invulnerabilite: 1.0,  // s après un impact
    },
    degats: { projectile: 8, laser: 14 },      // points d'intégrité perdus par impact
    avertissement: 0.8,                        // annonce des lasers et des anneaux (s)
    tour: {
      premiereVague: 0.7,    // délai avant la première vague d'une salve (s)
      pauseVague: 0.35,      // pause entre deux vagues (s)
      margeFin: 1.8,         // aucune nouvelle vague si la salve se termine dans moins de … s
      apparition: 0.45,      // apparition de la jauge avant que le curseur parte (s)
      impact: 1.5,           // durée de l'animation de dégâts (s)
    },
    // dégâts infligés au contrôle de Nass, en dixièmes de pour cent (25 = 2,5 %)
    attaque: {
      min: 25,               // attaque ratée ou très imparfaite : jamais moins
      max: 65,               // attaque parfaite
      parfait: 0.035,        // écart au centre (sur une jauge de 0 à 1) considéré comme parfait
    },
    maxSecondes: 900,        // durée maximale d'une tentative (validation serveur)
    // familles : pluie, horizontal, circulaire, mur, laser, visee
    // salve : durée d'une salve (s) · vitesse / densite : multiplicateurs
    // combo : probabilité qu'une vague combine deux familles · curseur : durée d'un aller du curseur (s)
    // nouveau : familles jouées en premier au premier tour (découverte)
    phases: [
      { n: 1, nom: 'INTRUSION', controle: [100, 80], salve: 8, vitesse: 1.0, densite: 1.0, combo: 0, curseur: 1.25,
        familles: ['pluie', 'horizontal', 'visee'], nouveau: ['pluie'] },
      { n: 2, nom: 'QUARANTAINE', controle: [80, 60], salve: 9, vitesse: 1.08, densite: 1.1, combo: 0.2, curseur: 1.15,
        familles: ['pluie', 'horizontal', 'visee', 'mur', 'laser'], nouveau: ['mur', 'laser'] },
      { n: 3, nom: 'FALSIFICATION', controle: [60, 40], salve: 10, vitesse: 1.15, densite: 1.2, combo: 0.4, curseur: 1.05,
        familles: ['pluie', 'horizontal', 'visee', 'mur', 'laser', 'circulaire'], nouveau: ['circulaire'] },
      { n: 4, nom: "CONFLIT D'AUTORITÉ", controle: [40, 20], salve: 10.5, vitesse: 1.22, densite: 1.3, combo: 0.55, curseur: 0.95,
        familles: ['pluie', 'horizontal', 'visee', 'mur', 'laser', 'circulaire'], nouveau: [] },
      { n: 5, nom: 'DERNIÈRE CONTRE-ATTAQUE', controle: [20, 0], salve: 12, vitesse: 1.3, densite: 1.4, combo: 0.7, curseur: 0.85,
        familles: ['pluie', 'horizontal', 'visee', 'mur', 'laser', 'circulaire'], nouveau: [] },
    ],
    // combinaisons jamais tirées ensemble (pour toujours laisser une esquive raisonnable)
    incompatibles: [['mur', 'laser'], ['mur', 'circulaire'], ['laser', 'circulaire']],
  };

  /* ---------------- outils déterministes ---------------- */
  const PI = 3.141592653589793, TAU = 6.283185307179586;
  // sin/cos maison (réduction + polynôme) : identiques partout, contrairement à Math.sin
  const sin = x => {
    x = x - TAU * Math.floor(x / TAU);
    let s = 1; if (x > PI) { x -= PI; s = -1; }
    if (x > PI / 2) x = PI - x;
    const x2 = x * x;
    return s * x * (1 - x2 / 6 * (1 - x2 / 20 * (1 - x2 / 42 * (1 - x2 / 72 * (1 - x2 / 110)))));
  };
  const cos = x => sin(x + PI / 2);
  // PRNG mulberry32 : même suite partout pour une graine donnée
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const abs = v => v < 0 ? -v : v;

  /* ---------------- création d'une tentative ---------------- */
  const BIT = { haut: 1, bas: 2, gauche: 4, droite: 8, attaque: 16 };

  function creer(numPhase, seed) {
    const ph = CFG.phases[numPhase - 1];
    if (!ph) throw new Error('phase inconnue');
    const A = CFG.arene, Bx = CFG.boite, T = CFG.tps;
    const x0 = (A.w - Bx.w) / 2, y0 = (A.h - Bx.h) / 2 + 20;
    const s = {
      ph, n: numPhase, R: rng(seed), t: 0, etat: 'jeu',
      x0, y0, x1: x0 + Bx.w, y1: y0 + Bx.h,
      j: { x: x0 + Bx.w / 2, y: y0 + Bx.h / 2, pv: CFG.joueur.pv, inv: 0 },
      masque: 0,
      b: [],      // projectiles { x, y, vx, vy, r }
      l: [],      // lasers { x, y, w, h, warn, fin }
      a: [],      // annonces d'anneaux { x, y, fin }
      q: [],      // apparitions programmées { at, f }
      ctl: ph.controle[0] * 10, fin: ph.controle[1] * 10,   // contrôle de Nass en dixièmes de %
      mode: 'salve', debut: 0, tour: 1,
      salveFin: Math.round(ph.salve * T), prochaine: Math.round(CFG.tour.premiereVague * T),
      derniere: '', nouveau: ph.nouveau.slice(),
      jauge: null,           // { x } position du curseur pendant l'ouverture (0..1)
      coup: null,            // dernier résultat d'attaque { d, q, parfait, manque }
      ev: [], stats: { coups: 0 },
    };
    return s;
  }

  /* ---------------- fabrique d'entités ---------------- */
  const tick = (s, sec) => s.t + Math.round(sec * CFG.tps);
  const plus = (s, sec, f) => s.q.push({ at: tick(s, sec), f });
  const tir = (s, x, y, vx, vy, r) => { s.b.push({ x, y, vx, vy, r: r || 7 }); };
  const vit = (s, v) => v * s.ph.vitesse;
  const nb = (s, base, k) => { const v = Math.floor(base * s.ph.densite * k + 0.5); return v < 1 ? 1 : v; };

  /* ---------------- LES SIX FAMILLES D'ATTAQUES ----------------
     Chaque famille programme ses apparitions et renvoie le délai (s) avant la vague suivante.
     k : 1 pour une vague seule, réduit quand deux familles sont combinées. */
  const ATQ = {
    // 1. pluie verticale de projectiles
    pluie(s, k) {
      const R = s.R, n = nb(s, 12, k), dur = 2.6, v = vit(s, 150);
      for (let i = 0; i < n; i++) plus(s, i * dur / n, () => {
        const x = s.x0 + 12 + R() * (s.x1 - s.x0 - 24);
        tir(s, x, s.y0 - 10, 0, v * (0.85 + R() * 0.3), 7);
      });
      return dur + 0.9;
    },
    // 2. salves horizontales, alternées gauche / droite
    horizontal(s, k) {
      const R = s.R, n = nb(s, 4, k), pas = 0.6, v = vit(s, 185), g0 = R() < 0.5;
      for (let i = 0; i < n; i++) plus(s, i * pas, () => {
        const gauche = (i % 2 === 0) === g0, c = 3 + (s.ph.densite >= 1.2 ? 1 : 0);
        for (let m = 0; m < c; m++) {
          const y = s.y0 + 14 + R() * (s.y1 - s.y0 - 28);
          tir(s, gauche ? s.x0 - 10 : s.x1 + 10, y, gauche ? v : -v, 0, 7);
        }
      });
      return n * pas + 1.0;
    },
    // 3. salves circulaires : anneaux annoncés, avec une ouverture
    circulaire(s, k) {
      const R = s.R, anneaux = k < 1 ? 1 : (s.ph.densite >= 1.3 ? 3 : 2), v = vit(s, 105), av = CFG.avertissement;
      for (let a = 0; a < anneaux; a++) {
        const cx = s.x0 + 90 + R() * (s.x1 - s.x0 - 180), cy = s.y0 + 70 + R() * (s.y1 - s.y0 - 140), d0 = Math.floor(R() * 24);
        plus(s, a * 1.4, () => { s.a.push({ x: cx, y: cy, fin: tick(s, av) }); s.ev.push({ e: 'avert' }); });
        plus(s, a * 1.4 + av, () => {
          const n = 24;
          for (let i = 0; i < n; i++) {
            const d = (i - d0 + n) % n; if (d < 3) continue;                       // ouverture de 3 projectiles
            const ang = i * TAU / n;
            tir(s, cx + cos(ang) * 16, cy + sin(ang) * 16, cos(ang) * v, sin(ang) * v, 6);
          }
        });
      }
      return (anneaux - 1) * 1.4 + av + 2.2;
    },
    // 4. murs de projectiles avec une ouverture
    mur(s, k) {
      const R = s.R, murs = k < 1 ? 1 : (s.ph.densite >= 1.2 ? 3 : 2), v = vit(s, 125), pas = 1.5;
      const vertical = R() < 0.5;            // vertical : le mur balaie de gauche à droite (ou l'inverse)
      for (let w = 0; w < murs; w++) plus(s, w * pas, () => {
        const depuisDebut = R() < 0.5, L = vertical ? s.y1 - s.y0 : s.x1 - s.x0, ouv = 78 + R() * 18;
        const pos = 10 + R() * (L - 20 - ouv);
        for (let p = 6; p < L; p += 20) {
          if (p > pos && p < pos + ouv) continue;
          if (vertical) tir(s, depuisDebut ? s.x0 - 10 : s.x1 + 10, s.y0 + p, depuisDebut ? v : -v, 0, 7);
          else tir(s, s.x0 + p, depuisDebut ? s.y0 - 10 : s.y1 + 10, 0, depuisDebut ? v : -v, 7);
        }
      });
      return (murs - 1) * pas + (vertical ? (s.x1 - s.x0) : (s.y1 - s.y0)) / v * 0.6;
    },
    // 5. lasers précédés d'un avertissement
    laser(s, k) {
      const R = s.R, n = k < 1 ? 1 : (s.ph.densite >= 1.3 ? 3 : 2), av = CFG.avertissement, ep = 34;
      const pris = [];
      for (let i = 0; i < n; i++) {
        const horiz = R() < 0.5;
        let p = 0, essai = 0;
        do { p = horiz ? s.y0 + R() * (s.y1 - s.y0 - ep) : s.x0 + R() * (s.x1 - s.x0 - ep); essai++; }
        while (essai < 20 && pris.some(z => z[0] === horiz && abs(z[1] - p) < 90));
        pris.push([horiz, p]);
        plus(s, i * 0.5, () => {
          if (horiz) s.l.push({ x: s.x0, y: p, w: s.x1 - s.x0, h: ep, warn: tick(s, av), fin: tick(s, av + 0.7) });
          else s.l.push({ x: p, y: s.y0, w: ep, h: s.y1 - s.y0, warn: tick(s, av), fin: tick(s, av + 0.7) });
          s.ev.push({ e: 'avert' });
        });
      }
      return (n - 1) * 0.5 + av + 1.0;
    },
    // 6. projectiles visant la position du joueur
    visee(s, k) {
      const R = s.R, n = nb(s, 6, k), pas = 0.42, v = vit(s, 175), eventail = s.ph.densite >= 1.2;
      for (let i = 0; i < n; i++) plus(s, i * pas, () => {
        const c = Math.floor(R() * 4), f = R();
        const x = c === 0 ? s.x0 - 12 : c === 1 ? s.x1 + 12 : s.x0 + f * (s.x1 - s.x0);
        const y = c === 2 ? s.y0 - 12 : c === 3 ? s.y1 + 12 : s.y0 + f * (s.y1 - s.y0);
        let dx = s.j.x - x, dy = s.j.y - y; const d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d;
        tir(s, x, y, dx * v, dy * v, 7);
        if (eventail) for (const a of [-0.2, 0.2]) { const ca = cos(a), sa = sin(a); tir(s, x, y, (dx * ca - dy * sa) * v, (dx * sa + dy * ca) * v, 6); }
      });
      return n * pas + 0.8;
    },
  };

  const compatibles = (a, b) => a !== b && !CFG.incompatibles.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));

  function vague(s) {
    const ph = s.ph, R = s.R;
    let f1;
    if (s.nouveau.length) f1 = s.nouveau.shift();
    else { const dispo = ph.familles.filter(f => f !== s.derniere); f1 = dispo[Math.floor(R() * dispo.length)]; }
    s.derniere = f1;
    let d;
    if (ph.combo && R() < ph.combo) {
      const dispo = ph.familles.filter(f => compatibles(f1, f));
      const f2 = dispo[Math.floor(R() * dispo.length)];
      const d1 = ATQ[f1](s, 0.65), d2 = ATQ[f2](s, 0.55);
      d = d1 > d2 ? d1 : d2;
      s.ev.push({ e: 'vague', f: f1 + '+' + f2 });
    } else { d = ATQ[f1](s, 1); s.ev.push({ e: 'vague', f: f1 }); }
    s.prochaine = tick(s, d + CFG.tour.pauseVague);
  }

  /* ---------------- collisions et dégâts ---------------- */
  const cercleRect = (x, y, r, L) => { const cx = clamp(x, L.x, L.x + L.w), cy = clamp(y, L.y, L.y + L.h); const dx = x - cx, dy = y - cy; return dx * dx + dy * dy < r * r; };
  function blesser(s, d, quoi) {
    const j = s.j;
    if (j.inv > 0) return false;
    j.pv = j.pv - d < 0 ? 0 : j.pv - d; j.inv = Math.round(CFG.joueur.invulnerabilite * CFG.tps); s.stats.coups++;
    s.ev.push({ e: 'coup', d, quoi });
    return true;
  }

  // dégâts d'une attaque selon la position du curseur (0..1, centre = 0,5)
  function degats(x, manque) {
    const A = CFG.attaque;
    if (manque) return { d: A.min, q: 0, parfait: false, manque: true };
    const e = abs(x - 0.5);
    if (e <= A.parfait) return { d: A.max, q: 1, parfait: true, manque: false };
    let q = 1 - e / 0.5; if (q < 0) q = 0;
    const q2 = q * q;
    return { d: Math.floor(A.min + (A.max - A.min) * q2), q: q2, parfait: false, manque: false };
  }

  function viderArene(s) { s.b = []; s.l = []; s.a = []; s.q = []; }

  /* ---------------- un pas de simulation ---------------- */
  function pas(s, masque) {
    if (s.etat !== 'jeu') return s;
    const T = CFG.tps, dt = 1 / T, J = CFG.joueur, j = s.j, ph = s.ph, TO = CFG.tour;
    const avant = s.masque; s.masque = masque;
    if (j.inv > 0) j.inv--;

    if (s.mode === 'salve') {
      // déplacement (diagonales normalisées), limité à la zone d'esquive
      let dx = ((masque & BIT.droite) ? 1 : 0) - ((masque & BIT.gauche) ? 1 : 0);
      let dy = ((masque & BIT.bas) ? 1 : 0) - ((masque & BIT.haut) ? 1 : 0);
      if (dx && dy) { dx *= 0.7071067811865476; dy *= 0.7071067811865476; }
      j.x = clamp(j.x + dx * J.vitesse * dt, s.x0 + J.rayon, s.x1 - J.rayon);
      j.y = clamp(j.y + dy * J.vitesse * dt, s.y0 + J.rayon, s.y1 - J.rayon);
      // nouvelles vagues
      if (s.t >= s.prochaine && s.salveFin - s.t >= Math.round(TO.margeFin * T)) vague(s);
      // apparitions programmées
      if (s.q.length) { const reste = []; for (const e of s.q) { if (e.at <= s.t) e.f(); else reste.push(e); } s.q = reste; }
      // projectiles
      const r0 = J.rayon, mx = 30, garde = [];
      for (const p of s.b) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < s.x0 - mx || p.x > s.x1 + mx || p.y < s.y0 - mx || p.y > s.y1 + mx) continue;
        const ddx = p.x - j.x, ddy = p.y - j.y, rr = p.r + r0 - 1;
        if (ddx * ddx + ddy * ddy < rr * rr) { if (j.inv > 0) { garde.push(p); continue; } blesser(s, CFG.degats.projectile, 'projectile'); continue; }
        garde.push(p);
      }
      s.b = garde;
      s.a = s.a.filter(a => s.t < a.fin);
      s.l = s.l.filter(L => s.t < L.fin);
      for (const L of s.l) if (s.t >= L.warn && cercleRect(j.x, j.y, r0 - 1, L)) blesser(s, CFG.degats.laser, 'laser');
      // fin de la salve : les projectiles disparaissent, l'ouverture apparaît
      if (s.t + 1 >= s.salveFin && j.pv > 0) { viderArene(s); s.mode = 'ouverture'; s.debut = s.t + 1; s.jauge = { x: 0 }; s.ev.push({ e: 'ouverture' }); }
    } else if (s.mode === 'ouverture') {
      const c = s.t - s.debut - Math.round(TO.apparition * T), aller = Math.round(ph.curseur * T);
      const p = c <= 0 ? 0 : c / aller;
      s.jauge.x = p <= 1 ? p : 2 - p;
      let r = null;
      if (c >= 0 && (masque & BIT.attaque) && !(avant & BIT.attaque)) r = degats(s.jauge.x, false);
      else if (c >= 2 * aller) { s.jauge.x = 0; r = degats(0, true); }
      if (r) {
        s.coup = r; s.ctl = s.ctl - r.d < s.fin ? s.fin : s.ctl - r.d;
        s.mode = 'impact'; s.debut = s.t + 1;
        s.ev.push({ e: 'impact', d: r.d, q: r.q, parfait: r.parfait, manque: r.manque, ctl: s.ctl });
      }
    } else if (s.mode === 'impact') {
      if (s.t + 1 - s.debut >= Math.round(TO.impact * T)) {
        if (s.ctl <= s.fin) { s.t++; s.etat = 'gagne'; s.ev.push({ e: 'gagne' }); return s; }
        s.tour++; s.mode = 'salve'; s.debut = s.t + 1; s.jauge = null;
        s.salveFin = s.t + 1 + Math.round(ph.salve * T); s.prochaine = s.t + 1 + Math.round(TO.premiereVague * T);
        j.x = (s.x0 + s.x1) / 2; j.y = (s.y0 + s.y1) / 2;
        s.ev.push({ e: 'salve', tour: s.tour });
      }
    }

    s.t++;
    if (j.pv <= 0) { s.etat = 'perdu'; s.ev.push({ e: 'perdu' }); }
    else if (s.t >= CFG.maxSecondes * T) { s.etat = 'perdu'; s.ev.push({ e: 'perdu' }); }
    return s;
  }

  /* ---------------- re-simulation d'un journal (serveur) ----------------
     journal = [[tick, masque], ...] : changements d'entrées, ticks croissants.
     Renvoie l'état final après exactement `fin` ticks (ou plus tôt si la partie s'arrête). */
  function rejouer(numPhase, seed, journal, fin) {
    const s = creer(numPhase, seed);
    let k = 0, m = 0;
    const max = Math.min(fin, CFG.maxSecondes * CFG.tps);
    while (s.t < max && s.etat === 'jeu') {
      while (k < journal.length && journal[k][0] <= s.t) { m = journal[k][1] & 31; k++; }
      pas(s, m); s.ev.length = 0;
    }
    return s;
  }

  const API = { CFG, BIT, creer, pas, rejouer, degats, sin, cos };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.P3E = API;
})(typeof window !== 'undefined' ? window : this);
