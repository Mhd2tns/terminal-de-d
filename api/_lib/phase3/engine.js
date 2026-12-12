/* ==========================================================================
   PHASE III — PROTOCOLE DE REPRISE : moteur de combat déterministe.
   Le MÊME fichier tourne dans le navigateur (affichage) et sur le serveur
   (re-simulation du journal d'actions pour valider une phase).
   Règles de déterminisme : pas temporel fixe, aléatoire à graine, et uniquement
   des opérations IEEE exactes (+ - * / sqrt floor) : pas de Math.sin/cos/random.
   ========================================================================== */
(function (root) {
  'use strict';

  /* ------------------------------------------------------------------------
     CONFIGURATION — tout l'équilibrage se règle ici, sans toucher au moteur.
     ------------------------------------------------------------------------ */
  const CFG = {
    tps: 60,                                   // pas de simulation par seconde
    arene: { w: 900, h: 520, marge: 18 },      // résolution virtuelle ; marge = bord de l'arène
    joueur: {
      vitesse: 270,          // px/s
      rayon: 8,              // rayon de collision
      integrite: 100,
      invulnerabilite: 1.0,  // s après un impact
      bouclier: 1.5,         // durée du bouclier (s)
      recharge: 12,          // recharge du bouclier (s)
      polariteDelai: 0.2,    // délai de sécurité entre deux changements de polarité (s)
    },
    degats: { projectile: 10, laser: 15, faux: 15, mur: 15, zone: 15 },
    soin: 15,
    avertissement: { laser: 0.85, zone: 0.85, mur: 0.8 },   // annonce avant activation (s)
    objets: {
      rayon: 12,              // rayon de ramassage des données / réparations
      vie: 11,                // durée de présence d'une donnée (s)
      distanceMin: 130,       // distance minimale au joueur à l'apparition
      maxDonnees: 2,          // données vraies présentes en même temps
      reparationSiFaible: 40, // après la durée minimale, réparation supplémentaire si l'intégrité est sous ce seuil
      reparationIntervalle: 22,
    },
    pause: 0.55,              // pause entre deux attaques (s), divisée par l'intensité
    maxSecondes: 900,         // durée maximale d'une tentative (validation serveur)
    phases: [
      { n: 1, nom: 'INTRUSION', duree: 60, donnees: 6, intervalle: 7, reparations: [32], faux: 0, polarite: false, controle: [100, 80], intensite: 1.0,
        attaques: [['pluie', 0], ['lateral', 8], ['diagonale', 20], ['groupes', 32]] },
      { n: 2, nom: 'QUARANTAINE', duree: 75, donnees: 8, intervalle: 7, reparations: [28, 55], faux: 0, polarite: false, controle: [80, 60], intensite: 1.08,
        attaques: [['laserH', 0], ['pluie', 0], ['mur', 10], ['zones', 18], ['laserV', 24], ['lateral', 30], ['restriction', 38], ['diagonale', 44], ['groupes', 50]] },
      { n: 3, nom: 'FALSIFICATION', duree: 90, donnees: 9, intervalle: 6.2, reparations: [30, 62], faux: 0.45, polarite: false, controle: [60, 40], intensite: 1.14,
        attaques: [['signature', 0], ['pluie', 0], ['laserH', 6], ['mur', 12], ['lateral', 16], ['zones', 22], ['laserV', 30], ['diagonale', 36], ['groupes', 44], ['restriction', 52]] },
      { n: 4, nom: "CONFLIT D'AUTORITÉ", duree: 90, donnees: 10, intervalle: 6, reparations: [30, 62], faux: 0, polarite: true, controle: [40, 20], intensite: 1.12,
        premiere: 'tutoPolarite',
        attaques: [['vagueRouge', 0], ['vagueVerte', 0], ['laserH', 8], ['mixte', 14], ['laserV', 20], ['vagueRouge', 26], ['mixte', 34], ['vagueVerte', 40]] },
      { n: 5, nom: 'DERNIÈRE CONTRE-ATTAQUE', duree: 120, donnees: 12, intervalle: 6.6, reparations: [35, 70, 100], faux: 0.3, polarite: true, controle: [20, 0], intensite: 1.2,
        attaques: [['cercle', 0], ['convergence', 0], ['traversee', 8], ['mixte', 12], ['laserH', 16], ['alterne', 22], ['mur', 28], ['zones', 34], ['laserV', 40], ['signature', 46], ['pluie', 52], ['diagonale', 58], ['vagueRouge', 64], ['vagueVerte', 70], ['restriction', 78]] },
    ],
  };

  /* ---------------- outils déterministes ---------------- */
  const PI = 3.141592653589793, TAU = 6.283185307179586;
  // sin/cos maison (réduction + polynôme) : identiques partout, contrairement à Math.sin
  const sin = x => {
    x = x - TAU * Math.floor(x / TAU);            // [0, 2π)
    let s = 1; if (x > PI) { x -= PI; s = -1; }   // [0, π]
    if (x > PI / 2) x = PI - x;                   // [0, π/2]
    const x2 = x * x;
    return s * x * (1 - x2 / 6 * (1 - x2 / 20 * (1 - x2 / 42 * (1 - x2 / 72 * (1 - x2 / 110)))));
  };
  const cos = x => sin(x + PI / 2);
  // PRNG mulberry32 (entiers 32 bits) : même suite partout pour une graine donnée
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  /* ---------------- création d'une tentative ---------------- */
  const BIT = { haut: 1, bas: 2, gauche: 4, droite: 8, bouclier: 16, polarite: 32 };

  function creer(numPhase, seed) {
    const ph = CFG.phases[numPhase - 1];
    if (!ph) throw new Error('phase inconnue');
    const A = CFG.arene, J = CFG.joueur, T = CFG.tps;
    const s = {
      ph, n: numPhase, R: rng(seed), t: 0, etat: 'jeu',
      x0: A.marge, y0: A.marge, x1: A.w - A.marge, y1: A.h - A.marge,
      j: { x: A.w / 2, y: A.h / 2 + 60, pv: J.integrite, inv: 0, bt: 0, bcd: 0, pol: 'V', pcd: 0 },
      masque: 0,
      b: [],      // projectiles { x, y, vx, vy, r, pol: null|'R'|'V', f: forme, a: accélération vers centre }
      l: [],      // lasers / zones rectangulaires { x, y, w, h, warn, on, fin, k: 'laser'|'zone' }
      m: [],      // murs mobiles { segments: [{x,y,w,h}], vx, vy, warn }
      o: [],      // objets { x, y, k: 'donnee'|'soin', faux, fin }
      q: [],      // file d'apparitions programmées { at, f }
      prochaine: Math.round(1.2 * T),
      derniere: '', premiere: ph.premiere || '',
      donnees: 0, prochaineDonnee: Math.round(2.5 * T), reparations: ph.reparations.map(x => Math.round(x * T)),
      prochaineReparation: 0, ev: [], stats: { coups: 0, faux: 0 },
    };
    return s;
  }

  /* ---------------- fabrique d'entités ---------------- */
  const tick = (s, sec) => s.t + Math.round(sec * CFG.tps);
  const plus = (s, sec, f) => s.q.push({ at: tick(s, sec), f });
  const tir = (s, x, y, vx, vy, o) => { s.b.push({ x, y, vx, vy, r: (o && o.r) || 7, pol: (o && o.pol) || (s.ph.polarite ? 'R' : null), f: (o && o.f) || 0, ax: (o && o.ax) || 0, ay: (o && o.ay) || 0 }); };
  const rect = (s, k, x, y, w, h, avert, actif) => { s.l.push({ k, x, y, w, h, warn: tick(s, avert), fin: tick(s, avert + actif) }); s.ev.push({ e: 'avert' }); };
  const vit = (s, v) => v * s.ph.intensite;

  /* ---------------- ATTAQUES ---------------- */
  // Chaque attaque programme ses apparitions et renvoie sa durée (s).
  const ATQ = {
    pluie(s) {
      const R = s.R, n = 16, pas = 0.24, v = vit(s, 165);
      let x = s.x0 + 40 + R() * 200;
      for (let i = 0; i < n; i++) plus(s, i * pas, () => {
        x += 130 + R() * 220; if (x > s.x1 - 20) x = s.x0 + 20 + (x - s.x1) % 160;
        tir(s, x, s.y0 - 10, 0, v);
      });
      return n * pas + 1.2;
    },
    lateral(s) {
      const R = s.R, n = 10, pas = 0.36, v = vit(s, 190), g = R() < 0.5;
      for (let i = 0; i < n; i++) plus(s, i * pas, () => {
        const y = s.y0 + 25 + R() * (s.y1 - s.y0 - 50);
        const gauche = (i % 2 === 0) === g;
        tir(s, gauche ? s.x0 - 10 : s.x1 + 10, y, gauche ? v : -v, 0);
      });
      return n * pas + 1.4;
    },
    diagonale(s) {
      const R = s.R, v = vit(s, 170), coins = [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]];
      for (let k = 0; k < 3; k++) plus(s, k * 0.9, () => {
        const c = coins[Math.floor(R() * 4)], cx = (s.x0 + s.x1) / 2, cy = (s.y0 + s.y1) / 2;
        const base = 0;
        let dx = cx - c[0], dy = cy - c[1]; const d = Math.sqrt(dx * dx + dy * dy); dx /= d; dy /= d;
        for (let i = -2; i <= 2; i++) { const a = i * 0.2 + base, ca = cos(a), sa = sin(a); tir(s, c[0], c[1], (dx * ca - dy * sa) * v, (dx * sa + dy * ca) * v); }
      });
      return 3.6;
    },
    groupes(s) {
      const R = s.R, v = vit(s, 150);
      for (let k = 0; k < 3; k++) plus(s, k * 1.2, () => {
        // une ligne de projectiles qui descend, avec un passage large
        const trou = s.x0 + 70 + R() * (s.x1 - s.x0 - 140), large = 95;
        for (let x = s.x0 + 12; x < s.x1; x += 34) if (Math.abs(x - trou) > large / 2) tir(s, x, s.y0 - 10, 0, v, { r: 6 });
      });
      return 5.2;
    },
    laserH(s) {
      const R = s.R, nb = 2 + (s.n >= 4 ? 1 : 0), h = 26, av = CFG.avertissement.laser;
      const zones = [];
      for (let i = 0; i < nb; i++) { let y; let essai = 0; do { y = s.y0 + 30 + R() * (s.y1 - s.y0 - 60 - h); essai++; } while (essai < 20 && zones.some(z => Math.abs(z - y) < 90)); zones.push(y); }
      zones.forEach((y, i) => plus(s, i * 0.5, () => rect(s, 'laser', s.x0, y, s.x1 - s.x0, h, av, 1.0)));
      return nb * 0.5 + av + 1.2;
    },
    laserV(s) {
      const R = s.R, nb = 2 + (s.n >= 4 ? 1 : 0), w = 26, av = CFG.avertissement.laser;
      const zones = [];
      for (let i = 0; i < nb; i++) { let x; let essai = 0; do { x = s.x0 + 40 + R() * (s.x1 - s.x0 - 80 - w); essai++; } while (essai < 20 && zones.some(z => Math.abs(z - x) < 120)); zones.push(x); }
      zones.forEach((x, i) => plus(s, i * 0.5, () => rect(s, 'laser', x, s.y0, w, s.y1 - s.y0, av, 1.0)));
      return nb * 0.5 + av + 1.2;
    },
    zones(s) {
      const R = s.R, av = CFG.avertissement.zone;
      for (let k = 0; k < 3; k++) plus(s, k * 0.7, () => {
        const w = 120 + R() * 70, h = 90 + R() * 60;
        const x = s.x0 + R() * (s.x1 - s.x0 - w), y = s.y0 + R() * (s.y1 - s.y0 - h);
        rect(s, 'zone', x, y, w, h, av, 1.6);
      });
      return 2 * 0.7 + av + 1.8;
    },
    restriction(s) {
      // une moitié de l'arène devient dangereuse ; l'autre reste libre
      const R = s.R, av = CFG.avertissement.zone + 0.3, cote = Math.floor(R() * 4), W = s.x1 - s.x0, H = s.y1 - s.y0;
      const r = [[s.x0, s.y0, W * 0.5, H], [s.x0 + W * 0.5, s.y0, W * 0.5, H], [s.x0, s.y0, W, H * 0.48], [s.x0, s.y0 + H * 0.52, W, H * 0.48]][cote];
      plus(s, 0, () => rect(s, 'zone', r[0], r[1], r[2], r[3], av, 2.6));
      return av + 3.2;
    },
    mur(s) {
      // un mur traverse l'arène, avec une ouverture d'au moins 80 px
      const R = s.R, av = CFG.avertissement.mur, horizontal = R() < 0.5, v = vit(s, 120), e = 16;
      plus(s, 0, () => {
        const L = horizontal ? s.y1 - s.y0 : s.x1 - s.x0, ouv = 88 + R() * 20, pos = 40 + R() * (L - 80 - ouv);
        const seg = horizontal
          ? [{ x: 0, y: s.y0, w: e, h: pos }, { x: 0, y: s.y0 + pos + ouv, w: e, h: L - pos - ouv }]
          : [{ x: s.x0, y: 0, w: pos, h: e }, { x: s.x0 + pos + ouv, y: 0, w: L - pos - ouv, h: e }];
        const depuisDebut = R() < 0.5;
        seg.forEach(g => { if (horizontal) g.x = depuisDebut ? s.x0 - e : s.x1; else g.y = depuisDebut ? s.y0 - e : s.y1; });
        s.m.push({ seg, vx: horizontal ? (depuisDebut ? v : -v) : 0, vy: horizontal ? 0 : (depuisDebut ? v : -v), warn: tick(s, av) });
        s.ev.push({ e: 'avert' });
      });
      return av + (horizontal ? (s.x1 - s.x0) : (s.y1 - s.y0)) / v * 0.55;
    },
    signature(s) {
      // spirale lente depuis un point : « signatures corrompues »
      const R = s.R, cx = s.x0 + 150 + R() * (s.x1 - s.x0 - 300), cy = s.y0 + 110 + R() * (s.y1 - s.y0 - 220), v = vit(s, 125), n = 22, sens = R() < 0.5 ? 1 : -1;
      plus(s, 0, () => s.ev.push({ e: 'signature', x: cx, y: cy }));
      for (let i = 0; i < n; i++) plus(s, 0.6 + i * 0.13, () => { const a = sens * i * 0.62; tir(s, cx, cy, cos(a) * v, sin(a) * v, { f: 2 }); });
      return 0.6 + n * 0.13 + 1.4;
    },
    tutoPolarite(s) {
      // salve tutorielle : lente, rouge puis verte
      const v = 95;
      plus(s, 0.2, () => { for (let x = s.x0 + 60; x < s.x1; x += 90) tir(s, x, s.y0 - 10, 0, v, { pol: 'R' }); });
      plus(s, 4.2, () => { for (let x = s.x0 + 105; x < s.x1; x += 90) tir(s, x, s.y0 - 10, 0, v, { pol: 'V' }); });
      return 9;
    },
    vagueRouge(s) { return vague(s, 'R'); },
    vagueVerte(s) { return vague(s, 'V'); },
    mixte(s) {
      // alternance rouge / verte en colonnes, avec un passage libre
      const R = s.R, v = vit(s, 140);
      for (let k = 0; k < 3; k++) plus(s, k * 1.3, () => {
        const trou = s.x0 + 80 + R() * (s.x1 - s.x0 - 160);
        let c = 0;
        for (let x = s.x0 + 14; x < s.x1; x += 38) { if (Math.abs(x - trou) > 55) tir(s, x, s.y0 - 10, 0, v, { pol: (c++ >> 1) % 2 ? 'V' : 'R' }); }
      });
      return 5.6;
    },
    cercle(s) {
      // anneau qui s'élargit depuis le centre, avec deux ouvertures
      const R = s.R, cx = (s.x0 + s.x1) / 2, cy = (s.y0 + s.y1) / 2, v = vit(s, 120);
      for (let k = 0; k < 2; k++) plus(s, k * 1.6, () => {
        const n = 30, o1 = Math.floor(R() * n);
        for (let i = 0; i < n; i++) { const d = (i - o1 + n) % n; if (d < 3 || (d >= 15 && d < 18)) continue; const a = i * TAU / n; tir(s, cx + cos(a) * 20, cy + sin(a) * 20, cos(a) * v, sin(a) * v, { pol: s.ph.polarite ? (k % 2 ? 'V' : 'R') : null }); }
      });
      return 4.4;
    },
    convergence(s) {
      // projectiles depuis les bords vers le centre (le centre est annoncé)
      const R = s.R, cx = (s.x0 + s.x1) / 2, cy = (s.y0 + s.y1) / 2, v = vit(s, 130);
      plus(s, 0, () => s.ev.push({ e: 'signature', x: cx, y: cy }));
      for (let k = 0; k < 2; k++) plus(s, 0.6 + k * 1.5, () => {
        const n = 16, d0 = R() * TAU;
        for (let i = 0; i < n; i++) { const a = d0 + i * TAU / n; const x = cx + cos(a) * 480, y = cy + sin(a) * 300; let dx = cx - x, dy = cy - y; const d = Math.sqrt(dx * dx + dy * dy); tir(s, x, y, dx / d * v, dy / d * v, { pol: s.ph.polarite ? (i % 2 ? 'V' : 'R') : null }); }
      });
      return 0.6 + 1.5 + 4.2;
    },
    traversee(s) {
      // vagues qui traversent l'arène de gauche à droite (ou l'inverse), deux passages par vague
      const R = s.R, v = vit(s, 160);
      for (let k = 0; k < 3; k++) plus(s, k * 1.4, () => {
        const g = (k % 2 === 0), t1 = s.y0 + 50 + R() * (s.y1 - s.y0 - 100);
        for (let y = s.y0 + 12; y < s.y1; y += 30) if (Math.abs(y - t1) > 50) tir(s, g ? s.x0 - 10 : s.x1 + 10, y, g ? v : -v, 0, { r: 6 });
      });
      return 7.4;
    },
    alterne(s) {
      // salves rapides qui changent de direction
      const R = s.R, v = vit(s, 185), dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
      for (let k = 0; k < 6; k++) plus(s, k * 0.55, () => {
        const d = dirs[(k + Math.floor(R() * 4)) % 4];
        for (let i = 0; i < 5; i++) {
          const f = (i + 0.5 + R() * 0.3) / 5;
          const x = d[0] ? (d[0] > 0 ? s.x0 - 10 : s.x1 + 10) : s.x0 + f * (s.x1 - s.x0);
          const y = d[1] ? (d[1] > 0 ? s.y0 - 10 : s.y1 + 10) : s.y0 + f * (s.y1 - s.y0);
          tir(s, x, y, d[0] * v, d[1] * v);
        }
      });
      return 6 * 0.55 + 2.2;
    },
  };
  function vague(s, pol) {
    const R = s.R, v = vit(s, 150);
    for (let k = 0; k < 3; k++) plus(s, k * 1.0, () => {
      const lat = R() < 0.35;
      if (lat) { for (let y = s.y0 + 20; y < s.y1; y += 46) tir(s, k % 2 ? s.x1 + 10 : s.x0 - 10, y, k % 2 ? -v : v, 0, { pol }); }
      else { for (let x = s.x0 + 20; x < s.x1; x += 46) tir(s, x, s.y0 - 10, 0, v, { pol }); }
    });
    return 5.0;
  }

  /* ---------------- objets : données et réparations ---------------- */
  function placer(s) {
    const R = s.R, O = CFG.objets;
    for (let i = 0; i < 30; i++) {
      const x = s.x0 + 40 + R() * (s.x1 - s.x0 - 80), y = s.y0 + 40 + R() * (s.y1 - s.y0 - 80);
      const dx = x - s.j.x, dy = y - s.j.y;
      if (dx * dx + dy * dy >= O.distanceMin * O.distanceMin) return [x, y];
    }
    return [s.j.x < (s.x0 + s.x1) / 2 ? s.x1 - 80 : s.x0 + 80, (s.y0 + s.y1) / 2];
  }
  function objets(s) {
    const T = CFG.tps, O = CFG.objets, ph = s.ph;
    // données vraies (et fausses en phase III et V)
    if (s.t >= s.prochaineDonnee && s.etat === 'jeu') {
      const vraies = s.o.filter(o => o.k === 'donnee' && !o.faux).length;
      if (vraies < O.maxDonnees) {
        const [x, y] = placer(s); s.o.push({ x, y, k: 'donnee', faux: false, fin: tick(s, O.vie) });
        if (ph.faux && s.R() < ph.faux) { const [x2, y2] = placer(s); s.o.push({ x: x2, y: y2, k: 'donnee', faux: true, fin: tick(s, O.vie) }); }
      }
      s.prochaineDonnee = tick(s, ph.intervalle * (0.85 + s.R() * 0.3));
    }
    // réparations programmées
    while (s.reparations.length && s.t >= s.reparations[0]) {
      s.reparations.shift();
      const [x, y] = placer(s); s.o.push({ x, y, k: 'soin', faux: false, fin: tick(s, O.vie + 3) });
      if (ph.faux) { const [x2, y2] = placer(s); s.o.push({ x: x2, y: y2, k: 'soin', faux: true, fin: tick(s, O.vie + 3) }); }
    }
    // réparation de secours si la phase se prolonge avec une intégrité basse
    if (s.t >= ph.duree * T && s.j.pv < O.reparationSiFaible && s.t >= s.prochaineReparation && !s.o.some(o => o.k === 'soin' && !o.faux)) {
      const [x, y] = placer(s); s.o.push({ x, y, k: 'soin', faux: false, fin: tick(s, O.vie + 3) });
      s.prochaineReparation = tick(s, O.reparationIntervalle);
    }
  }

  /* ---------------- collisions ---------------- */
  const cercleRect = (x, y, r, R) => { const cx = clamp(x, R.x, R.x + R.w), cy = clamp(y, R.y, R.y + R.h); const dx = x - cx, dy = y - cy; return dx * dx + dy * dy < r * r; };

  function blesser(s, d, quoi) {
    const j = s.j;
    if (j.bt > 0) { s.ev.push({ e: 'bloque' }); return false; }
    if (j.inv > 0) return false;
    j.pv = Math.max(0, j.pv - d); j.inv = Math.round(CFG.joueur.invulnerabilite * CFG.tps); s.stats.coups++;
    s.ev.push({ e: 'coup', d, quoi });
    return true;
  }

  /* ---------------- un pas de simulation ---------------- */
  function pas(s, masque) {
    if (s.etat !== 'jeu') return s;
    const T = CFG.tps, dt = 1 / T, J = CFG.joueur, j = s.j, ph = s.ph;
    const avant = s.masque; s.masque = masque;
    // déplacement (diagonales normalisées)
    let dx = ((masque & BIT.droite) ? 1 : 0) - ((masque & BIT.gauche) ? 1 : 0);
    let dy = ((masque & BIT.bas) ? 1 : 0) - ((masque & BIT.haut) ? 1 : 0);
    if (dx && dy) { dx *= 0.7071067811865476; dy *= 0.7071067811865476; }
    j.x = clamp(j.x + dx * J.vitesse * dt, s.x0 + J.rayon, s.x1 - J.rayon);
    j.y = clamp(j.y + dy * J.vitesse * dt, s.y0 + J.rayon, s.y1 - J.rayon);
    // bouclier (sur appui)
    if ((masque & BIT.bouclier) && !(avant & BIT.bouclier) && j.bcd <= 0) { j.bt = Math.round(J.bouclier * T); j.bcd = Math.round(J.recharge * T); s.ev.push({ e: 'bouclier' }); }
    // polarité (sur appui, phase IV et V)
    if (ph.polarite && (masque & BIT.polarite) && !(avant & BIT.polarite) && j.pcd <= 0) { j.pol = j.pol === 'V' ? 'R' : 'V'; j.pcd = Math.round(J.polariteDelai * T); s.ev.push({ e: 'polarite', pol: j.pol }); }
    if (j.bt > 0) j.bt--; if (j.bcd > 0) j.bcd--; if (j.inv > 0) j.inv--; if (j.pcd > 0) j.pcd--;

    // planification des attaques (arrêtée dès que l'objectif est atteint)
    const fini = s.t >= ph.duree * T && s.donnees >= ph.donnees;
    if (!fini && s.t >= s.prochaine) {
      const sec = s.t / T;
      let nom = s.premiere;
      if (nom) s.premiere = '';
      else {
        const dispo = ph.attaques.filter(a => a[1] <= sec && a[0] !== s.derniere).map(a => a[0]);
        nom = dispo.length ? dispo[Math.floor(s.R() * dispo.length)] : ph.attaques[0][0];
      }
      s.derniere = nom;
      const d = ATQ[nom](s);
      s.prochaine = tick(s, d / ph.intensite + CFG.pause / ph.intensite);
    }
    // apparitions programmées
    if (s.q.length) { const reste = []; for (const e of s.q) { if (e.at <= s.t) { if (!fini) e.f(); } else reste.push(e); } s.q = reste; }
    objets(s);

    // projectiles
    const r0 = J.rayon, mx = 40;
    const garde = [];
    for (const p of s.b) {
      p.vx += p.ax * dt; p.vy += p.ay * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < s.x0 - mx || p.x > s.x1 + mx || p.y < s.y0 - mx || p.y > s.y1 + mx) continue;
      const ddx = p.x - j.x, ddy = p.y - j.y, rr = p.r + r0;
      if (ddx * ddx + ddy * ddy < rr * rr) {
        if (j.bt > 0) { s.ev.push({ e: 'bloque' }); continue; }
        if (ph.polarite && p.pol && p.pol === j.pol) { s.ev.push({ e: 'absorbe', pol: p.pol }); continue; }
        if (j.inv > 0) { garde.push(p); continue; }
        blesser(s, CFG.degats.projectile, 'projectile'); continue;
      }
      garde.push(p);
    }
    s.b = garde;
    // lasers et zones
    s.l = s.l.filter(L => s.t < L.fin);
    for (const L of s.l) if (s.t >= L.warn && cercleRect(j.x, j.y, r0 - 1, L)) blesser(s, L.k === 'laser' ? CFG.degats.laser : CFG.degats.zone, L.k);
    // murs mobiles
    const murs = [];
    for (const M of s.m) {
      const actif = s.t >= M.warn;
      if (actif) for (const g of M.seg) { g.x += M.vx * dt; g.y += M.vy * dt; }
      const dedans = M.seg.some(g => g.x + g.w > s.x0 - 30 && g.x < s.x1 + 30 && g.y + g.h > s.y0 - 30 && g.y < s.y1 + 30);
      if (!dedans && actif) continue;
      if (actif) for (const g of M.seg) if (cercleRect(j.x, j.y, r0 - 1, g)) { if (blesser(s, CFG.degats.mur, 'mur')) break; }
      murs.push(M);
    }
    s.m = murs;
    // objets
    const O = CFG.objets, rp = O.rayon + r0, gardeO = [];
    for (const o of s.o) {
      if (s.t >= o.fin) continue;
      const ddx = o.x - j.x, ddy = o.y - j.y;
      if (ddx * ddx + ddy * ddy < rp * rp) {
        if (o.faux) { s.stats.faux++; s.ev.push({ e: 'faux', k: o.k }); j.inv = 0; blesser(s, CFG.degats.faux, 'faux'); }
        else if (o.k === 'donnee') { s.donnees++; s.ev.push({ e: 'donnee', n: s.donnees }); }
        else { j.pv = Math.min(J.integrite, j.pv + CFG.soin); s.ev.push({ e: 'soin' }); }
        continue;
      }
      gardeO.push(o);
    }
    s.o = gardeO;

    s.t++;
    if (j.pv <= 0) { s.etat = 'perdu'; s.ev.push({ e: 'perdu' }); }
    else if (s.t >= ph.duree * T && s.donnees >= ph.donnees) { s.etat = 'gagne'; s.b = []; s.l = []; s.m = []; s.o = []; s.q = []; s.ev.push({ e: 'gagne' }); }
    else if (s.t >= CFG.maxSecondes * T) { s.etat = 'perdu'; s.ev.push({ e: 'perdu' }); }
    return s;
  }

  /* ---------------- re-simulation d'un journal (serveur) ----------------
     journal = [[tick, masque], ...] : changements d'entrées, ticks croissants.
     Renvoie l'état final après exactement `fin` ticks (ou plus tôt si perdu). */
  function rejouer(numPhase, seed, journal, fin) {
    const s = creer(numPhase, seed);
    let k = 0, m = 0;
    const max = Math.min(fin, CFG.maxSecondes * CFG.tps);
    while (s.t < max && s.etat === 'jeu') {
      while (k < journal.length && journal[k][0] <= s.t) { m = journal[k][1] & 63; k++; }
      pas(s, m); s.ev.length = 0;
    }
    return s;
  }

  const API = { CFG, BIT, creer, pas, rejouer, sin, cos };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.P3E = API;
})(typeof window !== 'undefined' ? window : this);
