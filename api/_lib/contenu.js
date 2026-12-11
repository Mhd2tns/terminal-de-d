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
  cloture: '2026-12-14 23:59',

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
      cache: true,                   // ouvert avec le fragment II (Phase II, escouades)
      contenu: { t: '[TRANSMISSION EN COURS DE DÉCHIFFREMENT]\n\nContenu indisponible pour le moment.\n\n— D.' },   // texte d'attente : contenu définitif à fournir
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
