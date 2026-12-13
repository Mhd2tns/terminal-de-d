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
    ambiance:   { fichier: 'war_ambience.mp3', type: 'musique', boucle: true, flux: true, volume: 0.40, correction: -4.5, lufs: -11.5, duree: 1761.6 },   // OST de guerre (29 min, lue en flux)
    ping:       { fichier: 'radar_ping.mp3', type: 'effet', volume: 0.35, correction: +6.0, intervalle: 900, max: 1 },
    appel:      { fichier: 'incoming_call.mp3', type: 'effet', volume: 0.55, correction: +5.0, lufs: -21.0, ducking: 0.5, max: 1, intervalle: 2000, coupure: 3.5 },   // alerte d'intervention (2,3 s)
    prioritaire:{ fichier: 'priority_call.mp3', type: 'effet', volume: 0.55, correction: -4.6, lufs: -11.4, ducking: 0.5, max: 1, intervalle: 2000, coupure: 4 },   // imprévu (2,1 s)
    envoi:      { fichier: 'dispatch.mp3', type: 'effet', volume: 0.5, correction: +1.7, lufs: -17.7, max: 1, intervalle: 300 },
    impactLeger:{ fichier: 'impact_light.mp3', type: 'effet', volume: 0.35, correction: +4.5, lufs: -20.5, intervalle: 400, max: 2 },
    impactLourd:{ fichier: 'impact_heavy.mp3', type: 'effet', volume: 0.45, correction: -2.2, lufs: -13.8, intervalle: 700, max: 1 },
    reussite:   { fichier: 'mission_success.mp3', type: 'effet', volume: 0.55, correction: +5.0, lufs: -21.0, ducking: 0.45, max: 1 },
    echec:      { fichier: 'mission_failure.mp3', type: 'effet', volume: 0.6, correction: +2.7, lufs: -18.7, ducking: 0.45, max: 1 },
    signalPerdu:{ fichier: 'signal_lost.mp3', type: 'effet', volume: 0.45, correction: -0.7, lufs: -15.3, max: 1, intervalle: 400, coupure: 1.6 },
    retraite:   { fichier: 'retreat.mp3', type: 'effet', volume: 0.6, correction: -0.9, lufs: -16.9, max: 1 },   // 6 s : joué comme effet au moment de la retraite
    inconnu:    { fichier: 'unknown_signal.mp3', type: 'effet', flux: true, volume: 0.45, correction: -12.0, lufs: -4.0, max: 1, ducking: 0.35 },   // 6 min : lu en flux pendant l'apparition d'UK0, coupé en fondu à la fin de la transmission
    milhouse:   { fichier: 'uk0_milhouse_bart.mp3', type: 'effet', volume: 0.5, correction: +4.5, lufs: -20.5, max: 4, intervalle: 60 },
    uk0Glitch:  { fichier: 'uk0_glitch.mp3', type: 'effet', volume: 0.4, correction: -0.7, lufs: -15.3, max: 1 },
    uk0Duel:    { fichier: 'uk0_duel.mp3', type: 'effet', volume: 0.6, correction: +3.9, lufs: -19.9, max: 1 },   // 6,6 s : joué comme effet au lancement du duel (l'OST de guerre continue)
    acquisition:{ fichier: '', type: 'effet', volume: 0.7, ducking: 0.4 },      // object_acquired.mp3 (OBJET RÉCUPÉRÉ)
    // décryptage coopératif de l'appareil (à fournir)
    allumage:   { fichier: '', type: 'effet', volume: 0.5 },     // device_power_on.mp3
    codeOk:     { fichier: '', type: 'effet', volume: 0.5 },     // link_code_ok.mp3
    codeKo:     { fichier: '', type: 'effet', volume: 0.5 },     // link_code_error.mp3
    synchro:    { fichier: 'radio_static_codec.mp3', type: 'effet', volume: 0.5, correction: +12.0, lufs: -32.6, max: 1 },   // 4,6 s : grésillement radio pendant la synchronisation des signatures
    appelCodec: { fichier: 'bip_bip.mp3', type: 'effet', volume: 0.45, correction: +12.0, lufs: -33.5, max: 1 },     // 20 s : bips d'appel Codec pendant l'attente de confirmation du partenaire (coupés dès que la liaison aboutit, expire ou est annulée)
    liaison:    { fichier: '', type: 'effet', volume: 0.6 },     // link_established.mp3
    moduleOk:   { fichier: '', type: 'effet', volume: 0.6 },     // module_success.mp3
    erreur:     { fichier: '', type: 'effet', volume: 0.5 },     // device_error.mp3
    extraction: { fichier: '', type: 'musique', boucle: true, volume: 0.4 },   // extraction_ambience.mp3 (module 04)
    deverrouillage:{ fichier: '', type: 'effet', volume: 0.7 },  // device_unlock.mp3
    decryptage: { fichier: '', type: 'musique', boucle: true, volume: 0.35 },    // decryption_ambience.mp3 (étape suivante, à venir)
  },
};
