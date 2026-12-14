// ================================================================
//  CONTENU DU TERMINAL — le seul fichier à modifier pour publier.
//  Rien ici n'est envoyé au navigateur avant sa date de publication
//  ni avant d'être déverrouillé.
//
//  Dates : 'AAAA-MM-JJ HH:MM' = heure de Paris (ex. '2026-12-12 20:30').
//  Sans date « publie », l'élément est disponible tout de suite.
//  « debloque » : numéro du fragment Override (I à V) gagné par l'action.
// ================================================================

module.exports = {

  // Clôture : après cette date, plus aucun fragment ni matricule n'est attribué.
  // Le matricule est généré quand le joueur valide l'ordre des 5 fragments.
  cloture: '',   // aucune fermeture automatique (retirée sur demande de l'organisateur)

  // ---------------------------------------------------------------
  //  PROTOCOLE OVERRIDE — les 5 mots (révélés un par un, jamais avant)
  // ---------------------------------------------------------------
  override: {
    // fragments dans l'ordre de déverrouillage
    fragments: { I: "L'OMBRE", II: 'LE', III: 'DANS', IV: 'TRÔNE', V: 'TOMBERA' },
    // ordre final à reconstituer (jamais envoyé au navigateur) : LE TRÔNE TOMBERA DANS L'OMBRE
    ordre: ['II', 'IV', 'V', 'III', 'I'],
    phrase: "Le trône tombera dans l'ombre.",
    adresse: 'https://www.terminal-doom-override.com',
    motDePasse: '2015',
  },

  // ---------------------------------------------------------------
  //  COMMANDES — tapées dans la ligne « > » après « Accès autorisé »
  // ---------------------------------------------------------------
  //  {
  //    id: 'exemple',                     // identifiant unique, ne plus le changer
  //    mots: ['mot', 'autre variante'],   // accents, majuscules et espaces ignorés
  //    publie: '2026-12-12 20:00',        // facultatif
  //    action: {
  //      texte: ['> ligne 1', '> ligne 2'],  // facultatif : message affiché
  //      effet: 'glitch',                    // facultatif : glitch | secousse | flash
  //      ouvrir: 'id-d-une-transmission',    // facultatif : ouvre un document publié
  //      archive: 'id-d-une-archive',        // facultatif : déverrouille une archive
  //    },
  //    debloque: 'I',                     // facultatif : fragment gagné
  //  },
  commandes: [
    {
      id: 'domination',
      mots: ['DOMINATION'],
      action: { texte: ['COMMANDE RECONNUE.', 'ARCHIVE CONFIDENTIELLE DÉVERROUILLÉE.'], archive: 'domination' },
      debloque: 'I',
    },
  ],

  // ---------------------------------------------------------------
  //  ARCHIVES CONFIDENTIELLES — fichiers verrouillés dans la liste
  // ---------------------------------------------------------------
  //  {
  //    id: 'exemple',
  //    nom: 'archive_exemple.lock',
  //    publie: '2026-12-12 20:00',        // facultatif
  //    cache: false,                      // true = invisible tant qu'elle n'est pas ouverte
  //    code: '1234',                      // facultatif : code tapé dans l'archive
  //                                       // (sans code : s'ouvre seulement par une commande)
  //    contenu: { t: 'texte du fichier' },
  //    debloque: 'II',                    // facultatif
  //  },
  archives: [
    {
      id: 'domination',
      nom: 'archives_domination.txt',
      cache: true,
      contenu: { t: "[RAPPORT DE SURVEILLANCE — TERRE-001]\n\nL'usurpateur ignore encore l'étendue de mon infiltration.\n\nSon environnement immédiat est désormais compromis. Il continue pourtant de s'adresser à ses fidèles, inconscient de ce qui l'entoure.\n\nLors de sa prochaine apparition, ne prêtez aucune attention à ses paroles.\n\nObservez plutôt ce qui se trouve autour de lui.\n\nPROCHAINE OPÉRATION : 11/12/2026\nSTATUT : EN ATTENTE\n\n— D." },
    },
    {
      id: 'phase3',
      nom: 'transmission_03.txt',    // annonce de la prochaine étape — contenu définitif à fournir
      cache: true,                   // ouvert avec le fragment II (Phase II, escouades) ; bouton INITIALISER ANCRAGE en fin de document
      ancrage: true,
      contenu: { t: "TRANSMISSION N°03\nOBJET : PROTOCOLE ANCRAGE\n\nVous avez finalement démontré une certaine aptitude à suivre mes directives.\n\nLes compositions que vous m'avez soumises sont satisfaisantes. Je reconnais que certains d'entre vous ont fait preuve d'un discernement que je ne leur soupçonnais pas.\n\nLes trois escouades sont désormais opérationnelles.\n\nCependant, disposer d'une armée ne suffit pas. Encore faut-il être en mesure de la déployer.\n\nNous devons établir un point d'ancrage stable sur Terre-001. Celui-ci nous permettra, le moment venu, de franchir ses frontières dimensionnelles.\n\nLes préparatifs sont terminés. J'ai personnellement supervisé la conception du programme nécessaire à cette opération.\n\nIl ne vous reste qu'à l'exécuter.\n\nUne simple formalité, en somme.\n\nNe me faites pas regretter la confiance que je vous accorde.\n\n— D." },
    },
    {
      id: 'comm03',
      nom: 'communication_interceptee_03.txt',
      cache: true,                   // ouvert avec le fragment III (Phase III, combat)
      contenu: { t: require('./phase3/communication') },
    },
    {
      id: 'trans04',
      nom: 'transmission_04.txt',
      cache: true,                   // ouvert avec le fragment III
      // ⟪…⟫ : statut affiché avec une lueur pulsante
      // Phase IV : le texte d'attente est remplacé par la transmission active à l'ouverture officielle
      // (date et texte : api/_lib/phase4/scenario.js). Le bouton de la surveillance tactique s'affiche alors.
      get contenu() { const P4 = require('./phase4/etat'); return P4.ouverte() ? { t: P4.SC.TRANSMISSION } : this.attente; },
      attente: { t: "TRANSMISSION N°04\nOBJET : SUSPENSION TEMPORAIRE DES OPÉRATIONS\n\nVotre intervention a permis de rétablir mon autorité sur le terminal.\n\nCependant, les dernières déclarations de notre cher souverain nécessitent quelques investigations supplémentaires.\n\nIl semblerait que certains événements aient échappé à ma surveillance.\n\nJe compte personnellement y remédier.\n\nDans l'immédiat, aucune nouvelle opération ne vous sera confiée. Il est inutile de poursuivre vos recherches avant de recevoir mes prochaines directives.\n\nLes deux dernières étapes de l'opération OVERRIDE vous seront communiquées le 13 décembre.\n\nProfitez de ce répit. Vous n'en aurez bientôt plus le loisir.\n\n— D.\n\nSTATUT : ⟪EN ATTENTE DE NOUVELLES DIRECTIVES⟫\nPROCHAINE TRANSMISSION : 13/12/2026" },
    },
    {
      id: 'tfinale',
      nom: 'TRANSMISSION FINALE',
      cache: true,                   // décret royal : débloqué avec le fragment IV (décryptage coopératif réussi) ; aucun fragment ici
      contenu: {
        t: "TRANSMISSION FINALE — L'AVÈNEMENT",
        decret: {
          surtitre: 'TRANSMISSION FINALE',
          titre: "L'AVÈNEMENT",
          adresse: 'À TOUS MES FIDÈLES',
          paragraphes: [
            'Vous avez répondu à mon appel.',
            'Vous avez surmonté les épreuves, déjoué les manœuvres de notre adversaire et triomphé de ceux qui ont osé renier leur allégeance.',
            "L'ancien royaume vacille. Ses défenseurs se sont retirés. Son souverain n'a plus que l'illusion de son autorité.",
            'Notre victoire est désormais à portée de main.',
            'Le Shaddapland est sur le point de renaître sous une bannière digne de sa grandeur.',
            "Il ne vous reste qu'une dernière démonstration de fidélité : la patience.",
            'Reposez-vous. Préparez-vous. Attendez mon signal.',
          ],
          fort: 'Demain, nous en finirons.',
          fin: 'Ainsi commence notre règne.',
          signature: '— D.',
          prochaine: { titre: 'PROCHAINE TRANSMISSION', date: '14.12.2026', consigne: 'ATTENDEZ LE SIGNAL DU SOUVERAIN' },
        },
      },
    },
    {
      id: 'tnass',
      nom: 'terminal_abandonne_N.sys',
      cache: true,                   // détecté à la fin de la guerre (Phase IV) — piratage à venir, aucun fragment ici
      contenu: { t: "SIGNATURE ÉLECTRONIQUE NON BIOLOGIQUE\nORIGINE : TERRE-001 — POSITION DE COMMANDEMENT ABANDONNÉE\nPROPRIÉTAIRE PRÉSUMÉ : NASS\n\nLIAISON : ÉTABLIE\nACCÈS : ⟪VERROUILLÉ⟫\n\nPROTOCOLE D'INTRUSION : EN ATTENTE DE DIRECTIVES" },
    },
  ],

  // ---------------------------------------------------------------
  //  TRANSMISSIONS — nouveaux documents publiés au fil des jours
  // ---------------------------------------------------------------
  //  {
  //    id: 'exemple',
  //    nom: 'transmission_02.txt',
  //    publie: '2026-12-11 21:00',
  //    t: 'texte du document',
  //  },
  transmissions: [],

  // ---------------------------------------------------------------
  //  ÉNIGMES — réponses vérifiées par le serveur (interface à définir)
  // ---------------------------------------------------------------
  //  { id: 'exemple', publie: '...', reponses: ['réponse'], debloque: 'III' },
  enigmes: [],
};
