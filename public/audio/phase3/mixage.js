/* ==========================================================================
   MIXAGE AUDIO DE LA PHASE III (protocole ANCRAGE) — fichier de réglage.
   Les MP3 de ce dossier ne sont jamais modifiés : les corrections s'appliquent à la lecture.

   Gain final d'un son = général × (musique ou effets) × volume × correction
     • volume     : niveau de mixage voulu (0 à 1), à ajuster librement
     • correction : en dB, calculée pour ramener chaque fichier à la même sonie perçue
                    (mesure EBU R128 / LUFS intégrée, cible -16.0 LUFS, jamais plus de +6.0 dB)
     • lufs / crete : mesures du fichier fourni (pour mémoire)
     • intervalle : délai minimal (ms) entre deux lectures du même son
     • max        : lectures simultanées maximales du même son
     • ducking    : pendant ce son, la musique descend à ce facteur (0 = pas de ducking)
   • groupe     : canal exclusif (ex. 'pv' : dégâts et soins ne se superposent jamais)
   • type 'musique' : une seule musique audible à la fois ; boucle: false = jouée une fois
   • correction: 'auto' : la sonie est estimée dans le navigateur au chargement du fichier
                          (même cible, mêmes limites). Pratique pour un fichier ajouté plus tard ;
                          remplacer ensuite par une valeur fixe si besoin.
   • coupure    : (facultatif) le son est coupé en fondu après ce nombre de secondes
   • duree      : durée du fichier (pour mémoire)
   Ajouter un son plus tard : déposer le MP3 ici avec le nom indiqué dans « fichier ». Rien d'autre à modifier.
   Si un fichier est absent ou vide (« »), le son est simplement ignoré.
   ========================================================================== */
window.P3MIX = {
  general: 0.60,          // volume général au premier lancement (ensuite : réglage mémorisé du joueur)
  musique: 1.0,           // volume du bus musique au premier lancement
  effets: 1.0,            // volume du bus effets au premier lancement
  cibleLUFS: -16.0,
  fonduMusique: 1.5,      // s, fondu par défaut entre deux musiques
  // musique étouffée pendant les répliques de Nass en combat (filtre passe-bas sur la musique seule)
  // volume : fraction du niveau de la musique pendant la réplique (0,30 = −70 %), appliquée par-dessus les réglages du joueur
  etouffe: { frequence: 600, volume: 0.30, entree: 0.25, sortie: 0.3 },
  // limiteur de sécurité sur la sortie : agit surtout sur les pics (superpositions)
  limiteur: { seuil: -10, genou: 6, ratio: 10, attaque: 0.003, relache: 0.25, sortie: 0.85 },
  sons: {
    boot:           { fichier: 'BOOT_TERMINAL.mp3', type: 'effet', volume: 0.25, correction: +6.0, lufs: -22.1, crete: 0.5, duree: 13.4, intervalle: 1000, max: 1, ducking: 0 },   // initialisation d’ANCRAGE (13 s, coupé en fondu au début du piratage)
    warning:        { fichier: 'warning.mp3', type: 'effet', volume: 0.20, correction: 'auto', intervalle: 700, max: 1, ducking: 0 },   // avertissements : fichier à fournir
    alarm:          { fichier: 'ALARM.mp3', type: 'effet', volume: 0.30, correction: -14.3, lufs: -1.7, crete: 1.8, coupure: 7, intervalle: 30000, max: 1, ducking: 0 },   // alarme : une seule fois, aux premières erreurs critiques du piratage, 7 s maximum, coupée à l'ouverture du canal
    glitch:         { fichier: 'GLITCH.mp3', type: 'effet', volume: 0.25, correction: +6.0, lufs: -26.7, crete: -1.8, duree: 4.8, intervalle: 2500, max: 1, ducking: 0.7 },   // glitchs critiques (4,8 s) : au plus un toutes les 2,5 s
    voix:           { fichier: 'VOIX_DIALOGUE.mp3', type: 'effet', volume: 0.20, correction: +6.0, lufs: -24.3, crete: -12.7, intervalle: 0, max: 1, ducking: 0 },   // babillage joué en boucle pendant l'écriture de chaque réplique
    confrontation:  { fichier: 'THREATENING_DIALOGUE_THEME.mp3', type: 'musique', volume: 0.18, correction: +1.1, lufs: -17.1, crete: 0.3, duree: 171.0, intervalle: 0, max: 1, ducking: 0 },   // OST du dialogue Nass / D. : fondu d'entrée, boucle, fondu de sortie d'1 s
    boss:           { fichier: 'BOSS_THEME.mp3', type: 'musique', volume: 0.35, correction: -1.8, lufs: -14.2, crete: -4.7, duree: 52.9, intervalle: 0, max: 1, ducking: 0 },   // musique du combat (boucle)
    hit:            { fichier: 'PERTE_PV.mp3', type: 'effet', volume: 0.30, correction: -5.6, lufs: -10.4, crete: 0.2, duree: 0.8, intervalle: 350, max: 1, ducking: 0.75, groupe: 'pv' },   // dégâts : jamais deux à la fois
    shield:         { fichier: 'GAIN_SHIELD.mp3', type: 'effet', volume: 0.25, correction: -10.1, lufs: -5.9, crete: -0.0, duree: 0.5, intervalle: 300, max: 1, ducking: 0 },   // bouclier
    attack:         { fichier: 'GAIN_DONNEE.mp3', type: 'effet', volume: 0.40, correction: -8.4, lufs: -7.6, crete: 0.2, duree: 1.4, intervalle: 500, max: 1, ducking: 0.6 },   // contre-attaque réussie
    phase_complete: { fichier: 'LEVEL_CLEAR.mp3', type: 'effet', volume: 0.30, correction: -3.0, lufs: -13.0, crete: -1.3, duree: 6.2, intervalle: 1500, max: 1, ducking: 0.5 },   // phase validée
    soin:           { fichier: 'GAIN_VIE.mp3', type: 'effet', volume: 0.25, correction: -7.0, lufs: -9.0, crete: 0.3, duree: 1.7, intervalle: 200, max: 1, ducking: 0, groupe: 'pv' },   // bulle de soin récupérée
    defeat:         { fichier: 'GAME_OVER.mp3', type: 'musique', boucle: false, volume: 0.30, correction: +6.0, lufs: -28.8, crete: -18.0, duree: 5.7, intervalle: 0, max: 1, ducking: 0 },   // musique de défaite (une fois), remplace la musique du combat
    ambiance:       { fichier: 'ambience_theme.mp3', type: 'musique', volume: 0.20, correction: +10.7, lufs: -26.7, crete: -13.1, duree: 38.1, fonduEntree: 3, fonduSortie: 4, intervalle: 0, max: 1, ducking: 0 },   // Phase V : ambiance de l'analyse et du dialogue Nass / D. (boucle, fondus)
    revelation:     { fichier: 'revelation.mp3', type: 'musique', boucle: false, volume: 0.30, correction: -1.1, lufs: -14.9, crete: -0.2, duree: 10.7, fonduEntree: 3, fonduSortie: 4, intervalle: 0, max: 1, ducking: 0 },   // Phase V : uniquement au moment de la révélation des deux identités (une fois, sans boucle)
    ascension:      { fichier: 'ascension.mp3', type: 'musique', volume: 0.35, correction: +6.0, lufs: -23.6, crete: -8.2, duree: 32.2, fonduEntree: 4, fonduSortie: 4, intervalle: 0, max: 1, ducking: 0 },    // Phase V : ascension de D. et sa dernière déclaration (boucle, fondus)
    victory:        { fichier: 'victory.mp3', type: 'musique', boucle: false, volume: 0.40, correction: 'auto', intervalle: 0, max: 1, ducking: 0 },   // musique de victoire (à fournir) : uniquement quand le contrôle de Nass atteint 0 %
    interface:      { fichier: 'interface.mp3', type: 'effet', volume: 0.15, correction: 'auto', intervalle: 120, max: 2, ducking: 0 },   // clics des boutons du protocole : fichier à fournir
  },
};
