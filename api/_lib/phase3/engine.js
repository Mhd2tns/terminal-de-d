/* ==========================================================================
   PHASE III — PROTOCOLE DE REPRISE : moteur de combat déterministe (tour par tour).
   Le MÊME fichier tourne dans le navigateur (affichage) et sur le serveur
   (re-simulation du journal d'actions pour valider une phase).
   Déroulé d'une phase : parole de Nass → salve (esquive, bouclier E) → ouverture (jauge,
   Espace dans la zone verte) → contre-attaque (−10 % de contrôle) → parole → seconde salve…
   La parole n'a pas de durée fixe : elle se termine quand la page envoie le signal « suite »
   (fin de la réplique), enregistré dans le journal ; le serveur rejoue donc la même durée.
   Les cinq phases restent des checkpoints validés par le serveur, enchaînés sans interruption.
   Règles de déterminisme : pas temporel fixe, aléatoire à graine, et uniquement
   des opérations IEEE exactes (+ - * / sqrt floor) : pas de Math.sin/cos/pow/random.
   La difficulté est identique pour tous : aucune adaptation après des échecs.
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
      pv: 100,               // intégrité maximale (rétablie au début de chaque tentative de phase)
      invulnerabilite: 0.8,  // s après un impact
    },
    degats: { projectile: 15, laser: 20 },     // points d'intégrité perdus par impact
    // bulles de soin
    soins: {
      // phases sans réglage « parSalve » : [minimum, maximum] de bulles sur toute la phase (deux salves)
      parPhase: [[0, 0], [0, 0], [0, 1], [0, 0], [0, 0]],
      // fin de combat : nombre fixe de bulles PAR SALVE, réparties tout au long de la salve
      // (phase IV = contrôle de 40 à 20 %, phase V = de 20 à 0 %) ; 0 = utiliser parPhase
      parSalve: [0, 0, 0, 2, 3],
      pv: 30,                // points d'intégrité rendus (plafond : pv maximum)
      vie: 7,                // s avant disparition
      rayon: 11,             // rayon de la bulle
      distanceMin: 90,       // distance minimale au joueur à l'apparition (il faut aller la chercher)
      distanceMax: 260,      // … et maximale, pour qu'elle reste raisonnablement accessible
      fenetre: [0.2, 0.85],  // période d'apparition dans la salve (fraction de sa durée)
      essais: 14,            // emplacements candidats : on garde celui dont le chemin croise le moins de projectiles
    },
    // mode allégé, proposé après une série d'échecs consécutifs (choix du joueur, validé par le serveur)
    facile: {
      apresEchecs: 10,       // proposé après … échecs d'affilée
      densite: 0.7,          // moins de projectiles dans chaque vague
      vitesse: 0.92,         // projectiles un peu plus lents
      combo: 0.5,            // vagues combinées moins fréquentes
    },
    rampe: 0.5,              // seconde salve d'une phase : vitesse et densité à mi-chemin du palier suivant
    bouclier: {
      duree: 1.5,            // s de protection (touche E)
      parSalve: 1,           // utilisations par salve ; recharge au début de la salve suivante
    },
    avertissement: { laser: 0.75, anneau: 0.6, spirale: 0.6 },   // annonces avant activation (s)
    tour: {
      salvesParPhase: 2,
      premiereVague: 0.45,   // délai avant la première vague d'une salve (s)
      pauseVague: 0.12,      // pause entre deux vagues (s)
      margeFin: 1.2,         // aucune nouvelle vague si la salve se termine dans moins de … s
      apparition: 0.35,      // apparition de la jauge avant que le curseur parte (s)
      impact: 1.0,           // animation de la contre-attaque, courte respiration (s)
      paroleMax: 30,         // une parole se termine d'elle-même après … s (sécurité)
    },
    contreAttaque: {
      degats: 100,           // contrôle retiré par contre-attaque réussie, en dixièmes de % (100 = 10 %)
      zone: 0.17,            // demi-largeur de la zone verte de la jauge (0..0,5)
      curseur: 0.9,          // durée d'un aller du curseur (s), il fait des allers-retours
      blocageApresRate: 0.45,// s pendant lesquelles un nouvel appui est ignoré après un appui raté
    },
    maxSecondes: 600,        // durée maximale d'une tentative (validation serveur)
    // salve : durée d'une salve (s) · vitesse / densite : multiplicateurs (configurables)
    // familles : patterns tirés au sort (sans répétition immédiate) · nouveau : joués en premier (découverte)
    // combo : probabilité qu'une vague combine deux patterns parmi « combos »
    phases: [
      { n: 1, nom: 'INTRUSION', controle: [100, 80], salve: 18, vitesse: 1.0, densite: 1.0, combo: 0,
        familles: ['pluie', 'horizontal', 'visee', 'circulaire'], nouveau: ['pluie', 'horizontal'] },
      { n: 2, nom: 'QUARANTAINE', controle: [80, 60], salve: 20, vitesse: 1.1, densite: 1.3, combo: 0.1,
        familles: ['pluie', 'horizontal', 'visee', 'circulaire', 'mur', 'laser'], nouveau: ['mur', 'laser'] },
      { n: 3, nom: 'FALSIFICATION', controle: [60, 40], salve: 22, vitesse: 1.2, densite: 1.5, combo: 0.25,
        familles: ['pluie', 'horizontal', 'visee', 'circulaire', 'mur', 'laser', 'spirale'], nouveau: ['spirale'] },
      { n: 4, nom: "CONFLIT D'AUTORITÉ", controle: [40, 20], salve: 24, vitesse: 1.3, densite: 1.75, combo: 0.45,
        suivant: { vitesse: 1.45, densite: 2.0 },   // rampe de sa seconde salve inchangée malgré l'allègement de la phase V
        familles: ['pluie', 'horizontal', 'visee', 'circulaire', 'mur', 'laser', 'spirale'], nouveau: [] },
      { n: 5, nom: 'DERNIÈRE CONTRE-ATTAQUE', controle: [20, 0], salve: 24, vitesse: 1.3, densite: 1.7, combo: 0.45,   // allégée (avant : salve 26, vitesse 1.45, densité 2.0, combo 0.6)
        familles: ['pluie', 'horizontal', 'visee', 'circulaire', 'mur', 'laser', 'spirale'], nouveau: [] },
    ],
    // seules combinaisons autorisées (lisibles, toujours une esquive possible)
    combos: [['pluie', 'visee'], ['mur', 'visee'], ['circulaire', 'visee'], ['laser', 'visee'], ['horizontal', 'pluie'], ['spirale', 'horizontal'], ['circulaire', 'horizontal']],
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
  const BIT = { haut: 1, bas: 2, gauche: 4, droite: 8, attaque: 16, bouclier: 32, suite: 64 };

  function creer(numPhase, seed, facile) {
    const ph = CFG.phases[numPhase - 1];
    if (!ph) throw new Error('phase inconnue');
    const A = CFG.arene, Bx = CFG.boite, T = CFG.tps;
    const x0 = (A.w - Bx.w) / 2, y0 = (A.h - Bx.h) / 2 + 20;
    const s = {
      ph, n: numPhase, R: rng(seed), t: 0, etat: 'jeu',
      x0, y0, x1: x0 + Bx.w, y1: y0 + Bx.h,
      j: { x: x0 + Bx.w / 2, y: y0 + Bx.h / 2, pv: CFG.joueur.pv, inv: 0, bt: 0, bu: 0 },
      masque: 0,
      b: [],      // projectiles { x, y, vx, vy, r }
      l: [],      // lasers { x, y, w, h, warn, fin }
      a: [],      // annonces circulaires { x, y, fin }
      q: [],      // apparitions programmées { at, f }
      ctl: ph.controle[0] * 10, fin: ph.controle[1] * 10,   // contrôle de Nass en dixièmes de %
      mode: 'parole', debut: 0, tour: 1, blocage: 0, salveDebut: 0,
      salveFin: 0, prochaine: 0, vit: ph.vitesse, dens: ph.densite, facile: !!facile,
      o: [],      // bulles de soin { x, y, fin }
      soins: [],  // apparitions prévues [salve, fraction]
      derniere: '', nouveau: ph.nouveau.slice(),
      jauge: null,           // { x } position du curseur pendant l'ouverture (0..1)
      ev: [], stats: { coups: 0, rates: 0, soins: 0 },
    };
    // bulles de soin de la phase : nombre et moments tirés une fois pour toutes
    const R = s.R, F = CFG.soins.fenetre, parSalve = CFG.soins.parSalve[numPhase - 1] || 0;
    if (parSalve > 0) {
      // réparties régulièrement sur la salve (avec un léger décalage), jamais simultanées
      for (let sv = 1; sv <= CFG.tour.salvesParPhase; sv++) for (let k = 0; k < parSalve; k++) {
        const pas = (F[1] - F[0]) / parSalve;
        s.soins.push([sv, F[0] + pas * (k + 0.25 + R() * 0.5)]);
      }
    } else {
      const [mn, mx] = CFG.soins.parPhase[numPhase - 1] || [0, 0];
      const nbSoins = mn + Math.floor(R() * (mx - mn + 1));
      for (let k = 0; k < nbSoins; k++) s.soins.push([1 + Math.floor(R() * CFG.tour.salvesParPhase), F[0] + R() * (F[1] - F[0])]);
    }
    return s;
  }
  // vitesse et densité d'une salve : palier de la phase, puis rampe vers le palier suivant
  function multiplicateurs(s) {
    const ph = s.ph, suiv = ph.suivant || CFG.phases[s.n] || { vitesse: ph.vitesse * 1.08, densite: ph.densite * 1.1 };
    const r = s.tour > 1 ? CFG.rampe : 0;
    s.vit = ph.vitesse + (suiv.vitesse - ph.vitesse) * r;
    s.dens = ph.densite + (suiv.densite - ph.densite) * r;
    if (s.facile) { s.vit = s.vit * CFG.facile.vitesse; s.dens = s.dens * CFG.facile.densite; }
  }
  function debutSalve(s) {
    const T = CFG.tps;
    multiplicateurs(s);
    s.mode = 'salve'; s.debut = s.t + 1; s.salveDebut = s.t + 1; s.jauge = null; s.j.bu = 0;
    s.salveFin = s.t + 1 + Math.round(s.ph.salve * T); s.prochaine = s.t + 1 + Math.round(CFG.tour.premiereVague * T);
    s.j.x = (s.x0 + s.x1) / 2; s.j.y = (s.y0 + s.y1) / 2;
    s.ev.push({ e: 'salve', tour: s.tour });
  }
  function soins(s) {
    const S = CFG.soins, T = CFG.tps, j = s.j, duree = s.salveFin - s.salveDebut;
    for (const p of s.soins) if (!p.fait && p[0] === s.tour && s.t - s.salveDebut >= Math.round(p[1] * duree)) {
      p.fait = true;
      // emplacement accessible : à bonne distance du joueur, hors laser, et dont le trajet direct
      // depuis le joueur croise le moins de projectiles possible
      let x = 0, y = 0, meilleur = 1e9;
      for (let k = 0; k < S.essais; k++) {
        const cx = s.x0 + 24 + s.R() * (s.x1 - s.x0 - 48), cy = s.y0 + 24 + s.R() * (s.y1 - s.y0 - 48);
        const dx = cx - j.x, dy = cy - j.y, d2 = dx * dx + dy * dy;
        let score = 0;
        if (d2 < S.distanceMin * S.distanceMin) score += 1000;
        if (d2 > S.distanceMax * S.distanceMax) score += 500;
        for (const L of s.l) if (cx > L.x - 20 && cx < L.x + L.w + 20 && cy > L.y - 20 && cy < L.y + L.h + 20) score += 300;
        const l2 = d2 || 1;
        for (const b of s.b) {
          const ex = b.x - cx, ey = b.y - cy; if (ex * ex + ey * ey < 50 * 50) score += 4;
          let u = ((b.x - j.x) * dx + (b.y - j.y) * dy) / l2; u = u < 0 ? 0 : u > 1 ? 1 : u;
          const px = j.x + u * dx - b.x, py = j.y + u * dy - b.y; if (px * px + py * py < 26 * 26) score += 3;
        }
        if (score < meilleur) { meilleur = score; x = cx; y = cy; }
      }
      s.o.push({ x, y, fin: s.t + Math.round(S.vie * T) });
      s.ev.push({ e: 'bulle' });
    }
    const r = S.rayon + CFG.joueur.rayon, garde = [];
    for (const o of s.o) {
      if (s.t >= o.fin) continue;
      const dx = o.x - j.x, dy = o.y - j.y;
      if (dx * dx + dy * dy < r * r) { const avant = j.pv; j.pv = j.pv + S.pv > CFG.joueur.pv ? CFG.joueur.pv : j.pv + S.pv; s.stats.soins++; s.ev.push({ e: 'soin', pv: j.pv - avant }); continue; }
      garde.push(o);
    }
    s.o = garde;
  }

  /* ---------------- fabrique d'entités ---------------- */
  const tick = (s, sec) => s.t + Math.round(sec * CFG.tps);
  const plus = (s, sec, f) => s.q.push({ at: tick(s, sec), f });
  const tir = (s, x, y, vx, vy, r) => { s.b.push({ x, y, vx, vy, r: r || 7 }); };
  const vit = (s, v) => v * s.vit;
  const nb = (s, base, k) => { const v = Math.floor(base * s.dens * k + 0.5); return v < 1 ? 1 : v; };
  const annonce = (s, x, y, sec) => { s.a.push({ x, y, fin: tick(s, sec) }); s.ev.push({ e: 'avert' }); };
  // point d'émission à au moins `d` px du joueur (au moment du lancement)
  const loin = (s, d, mx, my) => {
    const R = s.R; let x = 0, y = 0;
    for (let k = 0; k < 16; k++) { x = s.x0 + mx + R() * (s.x1 - s.x0 - 2 * mx); y = s.y0 + my + R() * (s.y1 - s.y0 - 2 * my); const dx = x - s.j.x, dy = y - s.j.y; if (dx * dx + dy * dy >= d * d) break; }
    return [x, y];
  };

  /* ---------------- FAMILLES D'ATTAQUES ----------------
     Chaque famille programme ses apparitions et renvoie le délai (s) avant la vague suivante.
     k : 1 pour une vague seule, réduit quand deux familles sont combinées. */
  const ATQ = {
    // pluie verticale : rangées serrées avec un passage qui se déplace (il faut le suivre)
    pluie(s, k) {
      const R = s.R, n = nb(s, 6, k), dur = 3.0, v = vit(s, 150), pasX = 26, large = 92;
      let gx = s.x0 + 80 + R() * (s.x1 - s.x0 - 160), dir = R() < 0.5 ? -1 : 1;
      // déplacement max du passage d'une rangée à l'autre : toujours atteignable (55 % de la vitesse du joueur)
      const derive = Math.min(70, CFG.joueur.vitesse * dur / n * 0.55);
      for (let i = 0; i < n; i++) plus(s, i * dur / n, () => {
        gx += dir * derive * (0.5 + R() * 0.5);
        if (gx < s.x0 + 60) { gx = s.x0 + 60; dir = 1; } else if (gx > s.x1 - 60) { gx = s.x1 - 60; dir = -1; }
        if (R() < 0.25) dir = -dir;
        for (let x = s.x0 + 6; x < s.x1; x += pasX) if (abs(x - gx) > large / 2) tir(s, x, s.y0 - 10, 0, v, 6);
      });
      return dur + 0.3;
    },
    // salves horizontales, alternativement de chaque côté
    horizontal(s, k) {
      const R = s.R, n = nb(s, 5, k), pas = 0.5 / s.vit, v = vit(s, 200), g0 = R() < 0.5;
      for (let i = 0; i < n; i++) plus(s, i * pas, () => {
        const gauche = (i % 2 === 0) === g0, c = 3;
        for (let m = 0; m < c; m++) {
          const y = s.y0 + 12 + (m + R()) * (s.y1 - s.y0 - 24) / c;
          tir(s, gauche ? s.x0 - 10 : s.x1 + 10, y, gauche ? v : -v, 0, 7);
        }
      });
      return n * pas + 0.6;
    },
    // salves circulaires : anneaux annoncés, avec une ouverture
    circulaire(s, k) {
      const R = s.R, anneaux = k < 1 ? 1 : (s.dens >= 1.5 ? 3 : 2), v = vit(s, 115), av = CFG.avertissement.anneau, pas = 1.1;
      for (let a = 0; a < anneaux; a++) {
        let cx = 0, cy = 0, d0 = 0;
        plus(s, a * pas, () => { [cx, cy] = loin(s, 110, 70, 60); d0 = Math.floor(R() * 24); annonce(s, cx, cy, av); });
        plus(s, a * pas + av, () => {
          const n = 24;
          for (let i = 0; i < n; i++) {
            const d = (i - d0 + n) % n; if (d < 3) continue;
            const ang = i * TAU / n;
            tir(s, cx + cos(ang) * 16, cy + sin(ang) * 16, cos(ang) * v, sin(ang) * v, 6);
          }
        });
      }
      return (anneaux - 1) * pas + av + 1.6;
    },
    // spirale : un émetteur annoncé tourne et tire en continu
    spirale(s, k) {
      const R = s.R, av = CFG.avertissement.spirale, bras = s.dens >= 1.75 && k === 1 ? 3 : 2, v = vit(s, 120), dur = k < 1 ? 2.2 : 3.0, pas = 0.1;
      const sens = R() < 0.5 ? 1 : -1, rot = 0.32 * sens;
      let cx = 0, cy = 0, a0 = 0;
      plus(s, 0, () => { [cx, cy] = loin(s, 140, 120, 80); a0 = R() * TAU; annonce(s, cx, cy, av); });
      const n = Math.floor(dur / pas);
      for (let i = 0; i < n; i++) plus(s, av + i * pas, () => {
        for (let b = 0; b < bras; b++) { const ang = a0 + i * rot + b * TAU / bras; tir(s, cx, cy, cos(ang) * v, sin(ang) * v, 6); }
      });
      return av + dur + 0.5;
    },
    // murs successifs dont l'ouverture se décale : il faut anticiper le suivant
    mur(s, k) {
      const R = s.R, murs = k < 1 ? 2 : nb(s, 2, 1) + 1, v = vit(s, 135), ouv = 86, pasT = 1.0;
      const vertical = R() < 0.5, depuisDebut = R() < 0.5;
      const L = vertical ? s.y1 - s.y0 : s.x1 - s.x0;
      // décalage max entre deux ouvertures : atteignable en 60 % du temps entre deux murs
      const decal = CFG.joueur.vitesse * pasT * 0.6;
      let pos = 20 + R() * (L - 40 - ouv);
      for (let w = 0; w < murs; w++) {
        const p0 = pos;
        plus(s, w * pasT, () => {
          for (let p = 6; p < L; p += 19) {
            if (p > p0 && p < p0 + ouv) continue;
            if (vertical) tir(s, depuisDebut ? s.x0 - 10 : s.x1 + 10, s.y0 + p, depuisDebut ? v : -v, 0, 7);
            else tir(s, s.x0 + p, depuisDebut ? s.y0 - 10 : s.y1 + 10, 0, depuisDebut ? v : -v, 7);
          }
        });
        let d = (60 + R() * (decal - 60)) * (R() < 0.5 ? -1 : 1);
        if (pos + d < 20 || pos + d > L - 20 - ouv) d = -d;
        pos = clamp(pos + d, 20, L - 20 - ouv);
      }
      return (murs - 1) * pasT + (vertical ? (s.x1 - s.x0) : (s.y1 - s.y0)) / v * 0.55;
    },
    // lasers annoncés avant activation ; jamais plus de deux parallèles côte à côte
    laser(s, k) {
      const R = s.R, n = k < 1 ? 2 : (s.dens >= 1.5 ? 4 : 3), av = CFG.avertissement.laser, ep = 34, pas = 0.55 / s.vit;
      let prec = null;
      for (let i = 0; i < n; i++) plus(s, i * pas, () => {
        const horiz = R() < 0.5;
        let p = 0, essai = 0;
        do { p = horiz ? s.y0 + R() * (s.y1 - s.y0 - ep) : s.x0 + R() * (s.x1 - s.x0 - ep); essai++; }
        while (essai < 20 && prec && prec[0] === horiz && abs(prec[1] - p) < 80);
        // vise souvent la zone du joueur pour l'obliger à bouger
        if (R() < 0.5) p = clamp((horiz ? s.j.y : s.j.x) - ep / 2, horiz ? s.y0 : s.x0, (horiz ? s.y1 : s.x1) - ep);
        prec = [horiz, p];
        if (horiz) s.l.push({ x: s.x0, y: p, w: s.x1 - s.x0, h: ep, warn: tick(s, av), fin: tick(s, av + 0.6) });
        else s.l.push({ x: p, y: s.y0, w: ep, h: s.y1 - s.y0, warn: tick(s, av), fin: tick(s, av + 0.6) });
        s.ev.push({ e: 'avert' });
      });
      return (n - 1) * pas + av + 0.7;
    },
    // projectiles visant la position du joueur au moment du lancement
    visee(s, k) {
      const R = s.R, n = nb(s, 6, k), pas = 0.4 / s.vit, v = vit(s, 190), eventail = s.dens >= 1.5 && !s.facile;   // tirs en cône supprimés en mode allégé
      for (let i = 0; i < n; i++) plus(s, i * pas, () => {
        const c = Math.floor(R() * 4), f = R();
        const x = c === 0 ? s.x0 - 12 : c === 1 ? s.x1 + 12 : s.x0 + f * (s.x1 - s.x0);
        const y = c === 2 ? s.y0 - 12 : c === 3 ? s.y1 + 12 : s.y0 + f * (s.y1 - s.y0);
        let dx = s.j.x - x, dy = s.j.y - y; const d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d;
        tir(s, x, y, dx * v, dy * v, 7);
        if (eventail) for (const a of [-0.22, 0.22]) { const ca = cos(a), sa = sin(a); tir(s, x, y, (dx * ca - dy * sa) * v, (dx * sa + dy * ca) * v, 6); }
      });
      return n * pas + 0.4;
    },
  };

  function vague(s) {
    const ph = s.ph, R = s.R;
    let d;
    if (!s.nouveau.length && ph.combo && R() < (s.facile ? ph.combo * CFG.facile.combo : ph.combo)) {
      const dispo = CFG.combos.filter(c => ph.familles.includes(c[0]) && ph.familles.includes(c[1]) && c[0] !== s.derniere);
      const c = dispo[Math.floor(R() * dispo.length)];
      const d1 = ATQ[c[0]](s, 0.7), d2 = ATQ[c[1]](s, 0.6);
      d = d1 > d2 ? d1 : d2; s.derniere = c[0];
      s.ev.push({ e: 'vague', f: c[0] + '+' + c[1] });
    } else {
      let f;
      if (s.nouveau.length) f = s.nouveau.shift();
      else { const dispo = ph.familles.filter(x => x !== s.derniere); f = dispo[Math.floor(R() * dispo.length)]; }
      s.derniere = f; d = ATQ[f](s, 1); s.ev.push({ e: 'vague', f });
    }
    s.prochaine = tick(s, d + CFG.tour.pauseVague);
  }

  /* ---------------- collisions et dégâts ---------------- */
  const cercleRect = (x, y, r, L) => { const cx = clamp(x, L.x, L.x + L.w), cy = clamp(y, L.y, L.y + L.h); const dx = x - cx, dy = y - cy; return dx * dx + dy * dy < r * r; };
  function blesser(s, d, quoi) {
    const j = s.j;
    if (j.bt > 0) { s.ev.push({ e: 'bloque' }); return false; }
    if (j.inv > 0) return false;
    j.pv = j.pv - d < 0 ? 0 : j.pv - d; j.inv = Math.round(CFG.joueur.invulnerabilite * CFG.tps); s.stats.coups++;
    s.ev.push({ e: 'coup', d, quoi });
    return true;
  }
  function viderArene(s) { s.b = []; s.l = []; s.a = []; s.q = []; s.o = []; }

  /* ---------------- un pas de simulation ---------------- */
  function pas(s, masque) {
    if (s.etat !== 'jeu') return s;
    const T = CFG.tps, dt = 1 / T, J = CFG.joueur, j = s.j, ph = s.ph, TO = CFG.tour, CA = CFG.contreAttaque;
    const avant = s.masque; s.masque = masque;
    if (j.inv > 0) j.inv--;
    if (j.bt > 0) j.bt--;

    if (s.mode === 'parole') {
      // Nass parle : aucune attaque, aucun dégât. La salve démarre au signal « suite » de la page.
      if (((masque & BIT.suite) && !(avant & BIT.suite)) || s.t - s.debut >= Math.round(TO.paroleMax * T)) debutSalve(s);
    } else if (s.mode === 'salve') {
      // bouclier (sur appui de E), une fois par salve
      if ((masque & BIT.bouclier) && !(avant & BIT.bouclier) && j.bu < CFG.bouclier.parSalve && j.bt <= 0) { j.bt = Math.round(CFG.bouclier.duree * T); j.bu++; s.ev.push({ e: 'bouclier' }); }
      // déplacement (diagonales normalisées), limité à la zone d'esquive
      let dx = ((masque & BIT.droite) ? 1 : 0) - ((masque & BIT.gauche) ? 1 : 0);
      let dy = ((masque & BIT.bas) ? 1 : 0) - ((masque & BIT.haut) ? 1 : 0);
      if (dx && dy) { dx *= 0.7071067811865476; dy *= 0.7071067811865476; }
      j.x = clamp(j.x + dx * J.vitesse * dt, s.x0 + J.rayon, s.x1 - J.rayon);
      j.y = clamp(j.y + dy * J.vitesse * dt, s.y0 + J.rayon, s.y1 - J.rayon);
      // nouvelles vagues, sans temps mort
      if (s.t >= s.prochaine && s.salveFin - s.t >= Math.round(TO.margeFin * T)) vague(s);
      if (s.q.length) { const reste = []; for (const e of s.q) { if (e.at <= s.t) e.f(); else reste.push(e); } s.q = reste; }
      // projectiles (absorbés par le bouclier)
      const r0 = J.rayon, mx = 30, garde = [];
      for (const p of s.b) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < s.x0 - mx || p.x > s.x1 + mx || p.y < s.y0 - mx || p.y > s.y1 + mx) continue;
        const ddx = p.x - j.x, ddy = p.y - j.y, rr = p.r + r0 - 1;
        if (ddx * ddx + ddy * ddy < rr * rr) {
          if (j.bt > 0) { s.ev.push({ e: 'bloque' }); continue; }
          if (j.inv > 0) { garde.push(p); continue; }
          blesser(s, CFG.degats.projectile, 'projectile'); continue;
        }
        garde.push(p);
      }
      s.b = garde;
      s.a = s.a.filter(a => s.t < a.fin);
      s.l = s.l.filter(L => s.t < L.fin);
      for (const L of s.l) if (s.t >= L.warn && cercleRect(j.x, j.y, r0 - 1, L)) blesser(s, CFG.degats.laser, 'laser');
      soins(s);
      // fin de la salve : les projectiles disparaissent, l'ouverture apparaît
      if (s.t + 1 >= s.salveFin && j.pv > 0) { viderArene(s); j.bt = 0; s.mode = 'ouverture'; s.debut = s.t + 1; s.blocage = 0; s.jauge = { x: 0 }; s.ev.push({ e: 'ouverture' }); }
    } else if (s.mode === 'ouverture') {
      // curseur en allers-retours ; Espace dans la zone verte = contre-attaque réussie
      const c = s.t - s.debut - Math.round(TO.apparition * T), aller = Math.round(CA.curseur * T);
      let p = c <= 0 ? 0 : (c % (2 * aller)) / aller;
      s.jauge.x = p <= 1 ? p : 2 - p;
      if (s.blocage > 0) s.blocage--;
      else if (c >= 0 && (masque & BIT.attaque) && !(avant & BIT.attaque)) {
        if (abs(s.jauge.x - 0.5) <= CA.zone) {
          s.ctl = s.ctl - CA.degats < s.fin ? s.fin : s.ctl - CA.degats;
          s.mode = 'impact'; s.debut = s.t + 1;
          s.ev.push({ e: 'impact', d: CA.degats, ctl: s.ctl });
        } else { s.blocage = Math.round(CA.blocageApresRate * T); s.stats.rates++; s.ev.push({ e: 'rate' }); }
      }
    } else if (s.mode === 'impact') {
      if (s.t + 1 - s.debut >= Math.round(TO.impact * T)) {
        if (s.ctl <= s.fin) { s.t++; s.etat = 'gagne'; s.ev.push({ e: 'gagne' }); return s; }
        s.tour++; s.mode = 'parole'; s.debut = s.t + 1; s.jauge = null;
        s.ev.push({ e: 'parole', ctl: s.ctl });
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
  function rejouer(numPhase, seed, journal, fin, facile) {
    const s = creer(numPhase, seed, facile);
    let k = 0, m = 0;
    const max = Math.min(fin, CFG.maxSecondes * CFG.tps);
    while (s.t < max && s.etat === 'jeu') {
      while (k < journal.length && journal[k][0] <= s.t) { m = journal[k][1] & 127; k++; }
      pas(s, m); s.ev.length = 0;
    }
    return s;
  }

  const API = { CFG, BIT, creer, pas, rejouer, sin, cos };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.P3E = API;
})(typeof window !== 'undefined' ? window : this);
