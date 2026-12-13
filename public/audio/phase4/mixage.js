/* ==========================================================================
   MIXAGE AUDIO DE LA PHASE IV (guerre des souverains) — fichier de réglage.
   Aucun son n'est fourni ni généré : chaque emplacement reste silencieux tant que
   « fichier » est vide. Pour ajouter un son : déposer le MP3 dans ce dossier
   (public/audio/phase4/) puis écrire son nom dans « fichier ».
     • volume  : niveau de mixage (0 à 1)
     • type    : 'musique' (une seule à la fois, fondu) ou 'effet'
     • boucle  : la musique recommence à la fin
     • ducking : pendant ce son, la musique descend à ce facteur (0 = aucun)
     • intervalle : délai minimal (ms) entre deux lectures du même son
     • max     : lectures simultanées maximales du même son
   Lecture par le gestionnaire audio central du site (public/p3.js) : une seule musique à la fois,
   fondus enchaînés, correction de sonie automatique, réglages et coupure du joueur partagés.
   Déjà fournis et réutilisés (audio/phase3) : démarrage (BOOT_TERMINAL), glitchs (GLITCH),
   écriture des dialogues (VOIX_DIALOGUE), clics d'interface (interface.mp3, encore à fournir).
   ========================================================================== */
window.P4MIX = {
  fondu: 2.5,               // s, fondu enchaîné entre deux musiques (2 à 3 s)
  sons: {
    ambiance:   { fichier: '', type: 'musique', boucle: true,  volume: 0.35 },   // war_ambience.mp3 (OST de guerre)
    ping:       { fichier: '', type: 'effet', volume: 0.35, intervalle: 900 },   // radar_ping.mp3
    appel:      { fichier: '', type: 'effet', volume: 0.7, ducking: 0.5 },       // incoming_call.mp3 (alerte d'intervention)
    prioritaire:{ fichier: '', type: 'effet', volume: 0.75, ducking: 0.5 },      // priority_call.mp3 (imprévu)
    envoi:      { fichier: '', type: 'effet', volume: 0.6 },                     // dispatch.mp3
    impactLeger:{ fichier: '', type: 'effet', volume: 0.35, intervalle: 400, max: 2 },  // impact_light.mp3
    impactLourd:{ fichier: '', type: 'effet', volume: 0.55, intervalle: 700, max: 2 },  // impact_heavy.mp3
    reussite:   { fichier: '', type: 'effet', volume: 0.75, ducking: 0.45 },     // mission_success.mp3
    echec:      { fichier: '', type: 'effet', volume: 0.7, ducking: 0.45 },      // mission_failure.mp3
    signalPerdu:{ fichier: '', type: 'effet', volume: 0.6 },                     // signal_lost.mp3
    retraite:   { fichier: '', type: 'musique', boucle: false, volume: 0.6 },    // retreat.mp3
    inconnu:    { fichier: '', type: 'effet', volume: 0.7, ducking: 0.3 },       // unknown_signal.mp3
    milhouse:   { fichier: '', type: 'effet', volume: 0.55, max: 4, intervalle: 60 }, // uk0_milhouse_bart.mp3
    uk0Glitch:  { fichier: '', type: 'effet', volume: 0.4, max: 1 },             // uk0_glitch.mp3
    uk0Duel:    { fichier: '', type: 'musique', boucle: false, volume: 0.65 },   // uk0_duel.mp3
    acquisition:{ fichier: '', type: 'effet', volume: 0.7, ducking: 0.4 },      // object_acquired.mp3 (OBJET RÉCUPÉRÉ)
    decryptage: { fichier: '', type: 'musique', boucle: true, volume: 0.35 },    // decryption_ambience.mp3 (étape suivante, à venir)
  },
};
