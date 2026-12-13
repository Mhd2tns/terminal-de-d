// =====================================================================
//  PHASE IV — LA GUERRE DES SOUVERAINS : scénario (SERVEUR UNIQUEMENT).
//  Textes, ordre des interventions et bons renforts. Rien de ce fichier n'est envoyé
//  aux joueurs avant que l'événement correspondant soit actif (brief) ou résolu (réaction).
//  Tous les textes sont modifiables ici, sans toucher au moteur.
// =====================================================================

// ouverture officielle (heure de Paris). Sur le site de test, la date est ignorée.
const OUVERTURE = '2026-12-13 20:00';

// secteurs : unités présentes au départ (vert = D., rouge = Nass). Une signature = une position.
const SECTEURS = [
  { n: 1, titre: "L'héritage de Prométhée", d: ['Jade', 'Yessiii'], r: ['Wolf'] },
  { n: 2, titre: 'Le retour des invaincus', d: ['BennyUF'], r: ['Bayek', '_Skull'] },
  { n: 3, titre: 'La guerre des âmes', d: ['Moonstoness'], r: ['Akumae'] },
  { n: 4, titre: 'Le dernier serment des Doyens', d: ['Jeddzeh'], r: ['MickySH', 'Oka', 'Zakenemaru'] },
  { n: 5, titre: 'Les survivants de la boucle', d: ['TaoBigz'], r: ['Bisaac'] },
  { n: 6, titre: 'Fraternité brisée', d: ['Yomsito', 'Nawarma'], r: ['Catlair'] },
  { n: 7, titre: 'La fin du silence', d: ['HoteruXIII'], r: ['NiRM', 'Sadek'] },
  { n: 8, titre: 'Le dernier banquet', d: ['Fujiwara'], r: ['Leïman'] },
  { n: 9, titre: 'Les cicatrices de Terre-0000', d: ['Wassko'], r: ['Malcolm'] },
];
const RESERVE = ['Kaiser_MBE', 'Lacro', 'Foxeyssy'];
const RECUPERATION = 25;          // s d'indisponibilité après un renfort inadapté
const REPLIS_MAX = 2;             // dénouements tactiques sans point autorisés (après un premier échec)
const VICTOIRES_MIN = 7;

// ce que chaque renfort sait faire (pour écrire une réaction crédible à un choix inadapté)
const CAPACITE = {
  Kaiser_MBE: 'anticipe les mouvements à venir',
  Lacro: 'ouvre et referme des passages dimensionnels',
  Foxeyssy: 'élabore et coordonne une manœuvre tactique',
  Jade: 'analyse et remet en état des technologies avancées',
  Yessiii: 'encaisse des chocs qui pulvériseraient des montagnes',
  BennyUF: 'touche n’importe quelle cible à distance',
  Moonstoness: 'déploie l’énergie mystique de Khonshu',
  Jeddzeh: 'commande l’eau et les créatures marines',
  TaoBigz: 's’adapte progressivement aux blessures qu’il encaisse',
  Yomsito: 'vole et projette une énergie solaire',
  Nawarma: 'restructure la matière non vivante',
  HoteruXIII: 'imite l’apparence, la voix et la biométrie d’autrui',
  Fujiwara: 'prépare des concoctions alchimiques qui soignent et amplifient',
  Wassko: 'altère la réalité, avec des conséquences imprévisibles',
};

// les neuf interventions principales, dans l'ordre narratif
const EVENEMENTS = [
  {
    id: 'e1', secteur: 3, solution: 'Lacro',
    contexte: "Les échanges entre les deux avatars ont ouvert une brèche vers le royaume des morts. Moonstoness parvient encore à contenir Akumae, mais les âmes franchissent le passage. Une intervention directe contre Akumae risquerait d'aggraver la rupture.",
    objectif: 'Fermer le passage sans couper le lien de Moonstoness avec Khonshu.',
    contrainte: 'la brèche reste ouverte : il faut stabiliser la frontière dimensionnelle elle-même',
    succes: "Lacro stabilise la frontière dimensionnelle sous la protection de Moonstoness. La brèche se referme ; Akumae se replie.",
    effet: 'portail',
    echecs: {
      Foxeyssy: "Foxeyssy propose une manœuvre cohérente, mais personne sur place ne peut sceller la brèche.",
      Kaiser_MBE: "Kaiser_MBE voit la brèche s'élargir avant tout le monde. La voir ne suffit pas à la refermer.",
    },
    dialogue: [['AKUMAE', "Tu sais ce qu'il advient lorsqu'on prétend décider du sort des morts."], ['MOONSTONESS', 'Je ne laisserai pas cette brèche engloutir les vivants.']],
  },
  {
    id: 'e2', secteur: 7, solution: 'Foxeyssy',
    contexte: "Hoteru peut franchir les contrôles biométriques du complexe, mais les toiles de NiRM et les ondes de Sadek verrouillent les issues. Chaque tentative isolée risque de déclencher une riposte dans les zones occupées. Il lui faut quelqu'un pour synchroniser une manœuvre de diversion et de sortie.",
    objectif: 'Infiltrer le complexe sans déclencher de riposte contre les occupants.',
    contrainte: "la manœuvre reste désynchronisée : il faut coordonner la diversion et la sortie",
    succes: "Foxeyssy cale chaque mouvement entre deux salves. Hoteru franchit le contrôle sous une identité relevée sur place et ouvre la voie. NiRM et Sadek abandonnent le complexe.",
    effet: 'coordination',
    echecs: {
      Kaiser_MBE: "Kaiser_MBE repère les fenêtres de passage, mais personne ne conduit l'opération sur le terrain.",
      Moonstoness: "Moonstoness encaisse les toiles, mais la discrétion exigée est perdue.",
    },
    dialogue: [['NIRM', "Je t'ai déjà sorti de là, Hoteru. Tu t'en souviens, au moins ?"], ['HOTERUXIII', "Je n'ai pas oublié."], ['SADEK [canal écrit]', 'Foxeyssy. Évidemment.']],
  },
  {
    id: 'e3', secteur: 1, solution: 'HoteruXIII',
    contexte: "Wolf concentre ses tirs sur Jade. Yessiii les intercepte, mais ne peut pas quitter sa position. Jade connaît les faiblesses de l'équipement adverse ; il lui manque quelques instants sans être prise pour cible. Une fausse cible crédible pourrait lui offrir cette fenêtre.",
    objectif: 'Détourner Wolf sans abandonner Jade ni affronter son arsenal de front.',
    contrainte: "Wolf ne quitte pas Jade des yeux : il faut une fausse cible crédible",
    succes: "Une seconde Jade apparaît à couvert. Wolf change d'angle ; la vraie Jade neutralise son armement. Wolf se retire.",
    effet: 'leurre',
    echecs: {
      Kaiser_MBE: "Kaiser_MBE annonce chaque rafale, mais ne produit pas le leurre dont Jade a besoin.",
      Moonstoness: "Moonstoness renforce la protection. Wolf, lui, ne se laisse pas tromper.",
    },
    dialogue: [['WOLF', 'Tu comptes vraiment retourner contre nous la technologie que nous avons développée ensemble ?'], ['JADE', "Notre collaboration s'est arrêtée il y a bien longtemps, Wolf."], ['WOLF', "Je t'ai fourni les moyens de réaliser tes ambitions. Pas ceux d'asservir un royaume."]],
  },
  {
    id: 'e4', secteur: 8, solution: 'Yessiii',
    contexte: "Fujiwara a été immobilisé par une Sentence d'exclusion. Leïman prépare un nouveau coup. La prison se dissipera d'elle-même, mais Fujiwara n'a plus la résistance nécessaire pour tenir jusque-là.",
    objectif: "S'interposer immédiatement et absorber le choc, sans briser la prison mystique.",
    contrainte: "le marteau tombe dans l'instant : il faut quelqu'un capable d'encaisser le choc à sa place",
    succes: "Yessiii s'interpose et encaisse le marteau. La prison se dissipe ; Fujiwara le soutient de son alchimie. Leïman se replie.",
    effet: 'bouclier',
    echecs: {
      Moonstoness: "Moonstoness pourrait régénérer des blessures, pas absorber un tel choc dans l'instant.",
      Jade: "Jade n'a aucun équipement adapté prêt à temps.",
      Kaiser_MBE: "Kaiser_MBE voit venir le coup. Il ne peut pas l'encaisser.",
    },
    dialogue: [['FUJIWARA', 'Il ne me laisse même pas le temps de préparer quoi que ce soit.'], ['LEÏMAN', 'Tu connaissais les règles du banquet. Tu connais aussi mes sentences.']],
  },
  {
    id: 'e5', secteur: 4, solution: 'Fujiwara',
    contexte: "Jeddzeh résiste aux trois Doyens. L'eau ne manque pas, mais ses réserves d'énergie s'épuisent. Toute tentative de fuite l'exposerait aux attaques combinées. Il peut repousser leur offensive si ses propres capacités retrouvent une intensité suffisante.",
    objectif: 'Rendre à Jeddzeh une intensité suffisante pour repousser les trois Doyens.',
    contrainte: "les capacités de Jeddzeh restent trop faibles : il faut les amplifier",
    succes: "Une préparation alchimique, apportée à couvert, amplifie un instant les capacités de Jeddzeh. Sa vague défensive repousse les trois Doyens, qui se replient ensemble.",
    effet: 'amplification',
    echecs: {
      Jade: "Jade ne peut pas amplifier biologiquement les capacités de Jeddzeh à temps.",
      Kaiser_MBE: "Kaiser_MBE ne fournit aucune énergie à Jeddzeh.",
    },
    dialogue: [['JEDDZEH', 'La dernière fois, nous étions du même côté.'], ['MICKYSH', 'Ne parle pas de notre serment comme si tu en faisais encore partie.']],
  },
  {
    id: 'e6', secteur: 2, solution: 'Jade',
    contexte: "Bayek et _Skull ne laissent à Benny aucune ligne de tir sûre. Une ancienne cloison industrielle pourrait les séparer, mais son mécanisme de commande est hors service : même le tir le plus précis ne peut l'actionner en l'état.",
    objectif: 'Remettre en service le mécanisme de séparation et offrir une ouverture à Benny, sans combat de mêlée.',
    contrainte: "le mécanisme reste hors service : il faut d'abord le remettre en état",
    succes: "Jade remet la commande en état ; un tir précis de Benny l'actionne. La cloison sépare Bayek et _Skull, qui se replient.",
    effet: 'cloison',
    echecs: {
      Kaiser_MBE: "Kaiser_MBE repère l'opportunité, mais ne peut pas réparer la commande.",
      Moonstoness: "Moonstoness ne maîtrise pas ce type de mécanisme.",
    },
    dialogue: [['BENNYUF', "Vous vous souvenez de l'arène ? On n'en est pas sortis en frappant plus fort."]],
  },
  {
    id: 'e7', secteur: 6, solution: 'Jeddzeh',
    contexte: "Les distorsions de Catlair ont rompu des conduites et inondé les voies d'évacuation. Yomsito ne peut plus attaquer sans mettre des habitants en danger. Nawarma consolide déjà les bâtiments, mais les courants empêchent l'évacuation.",
    objectif: "Maîtriser l'eau et libérer les voies d'évacuation sans intensifier l'affrontement.",
    contrainte: "les courants bloquent toujours l'évacuation : il faut maîtriser cette masse d'eau",
    succes: "Jeddzeh canalise les eaux. Nawarma consolide, Yomsito évacue les habitants. Catlair cesse son offensive et se replie.",
    effet: 'eau',
    echecs: {
      BennyUF: 'BennyUF peut neutraliser une cible, pas des courants.',
      Moonstoness: "Moonstoness sauve une personne, pas une masse d'eau entière.",
    },
    dialogue: [['CATLAIR', 'Vous étiez les premiers à me comprendre. Les premiers à m’avoir accepté. Et maintenant, vous venez m’affronter sur ses ordres ?'], ['YOMSITO', "Ce n'est pas comme ça que je voulais te retrouver."], ['NAWARMA', "Les gens autour de nous n'ont pas choisi cette guerre."]],
  },
  {
    id: 'e8', secteur: 5, solution: 'Nawarma',
    contexte: "TaoBigz s'adapte aux coups répétés, mais les circonstances improbables dont bénéficie Bisaac transforment le décor en nouveaux dangers. Chaque nouvel obstacle impose à Tao une nouvelle adaptation. Il faut réduire ces dangers sans tenter d'annuler la chance elle-même.",
    objectif: 'Stabiliser le terrain sans chercher à annuler la chance de Bisaac.',
    contrainte: 'le décor continue de se retourner contre Tao : il faut stabiliser le terrain lui-même',
    succes: 'Nawarma restructure le décor et stabilise une aire de combat. Tao encaisse et s’adapte ; Bisaac choisit de ne pas prolonger ce duel.',
    effet: 'matiere',
    echecs: {
      BennyUF: 'BennyUF touche sa cible. La chance de Bisaac, elle, reste intacte.',
      Kaiser_MBE: 'Kaiser_MBE prévoit certaines issues sans assainir le terrain.',
    },
    dialogue: [['BISAAC', 'On a déjà connu pire, toi et moi.'], ['TAOBIGZ', "Et on s'en est sortis ensemble. C'est bien ça, le problème."]],
  },
  {
    id: 'e9', secteur: 9, solution: 'Kaiser_MBE',
    contexte: "Malcolm et Wassko approchent d'un point de rupture. Une nouvelle réécriture brutale risquerait de reproduire le désastre de Terre-0000. Les relevés du front sont à nouveau exploitables, mais il n'existe qu'une fenêtre étroite pour interrompre leur confrontation sans libérer davantage d'énergie.",
    objectif: 'Trouver l’instant précis où interrompre la confrontation sans danger.',
    contrainte: "personne ne sait quand interrompre l'affrontement sans risque : il faut voir cet instant",
    succes: "Kaiser_MBE observe les futurs possibles du secteur et transmet l'instant exact. Wassko retient son pouvoir ; Malcolm interrompt le sien et se retire.",
    effet: 'vision',
    echecs: {
      Yomsito: 'Yomsito ne réduit en rien le risque de réécriture.',
      TaoBigz: "TaoBigz résisterait à bien des choses, mais pas à une réalité réécrite.",
    },
    dialogue: [['MALCOLM', "Nous savons tous les deux ce qu'il s'est passé la dernière fois."], ['WASSKO', 'Je ne laisserai pas ce monde devenir le mien.'], ['KAISER_MBE', 'Pas maintenant. Attendez... Maintenant.']],
  },
];
// après le dénouement de ce numéro d'événement (1 à 9), l'incident UK0 se déclenche
const UK0_APRES = 7;

// imprévus secondaires (alerte rouge, automatique) : jamais obligatoires
const IMPREVUS = [
  { id: 'i1', apres: 'e1', solution: 'Moonstoness', x: 650, y: 255, titre: 'Les âmes errantes',
    contexte: 'Quelques âmes se sont échappées avant la fermeture de la brèche. Elles menacent les habitants des environs.',
    objectif: 'Contenir les âmes et protéger les vivants.',
    contrainte: 'les âmes continuent de menacer les habitants',
    succes: "L'énergie de Khonshu contient les âmes. Elles se dissipent et quittent la zone." , effet: 'lune' },
  { id: 'i2', apres: 'e6', solution: 'BennyUF', x: 640, y: 85, titre: 'Une dernière offensive',
    contexte: "Un drone de reconnaissance de Wolf s'est activé après son retrait. Il approche du commandement.",
    objectif: 'Neutraliser le drone à distance, sans dégâts collatéraux.',
    contrainte: 'le drone poursuit son approche',
    succes: 'Un seul tir précis neutralise le dispositif du drone, qui tombe sans dégâts.', effet: 'tir' },
  { id: 'i3', apres: 'e7', solution: 'Yomsito', x: 925, y: 255, titre: 'Rupture de communication',
    contexte: 'Une balise aérienne endommagée dérive au-dessus du secteur. Impossible de la récupérer depuis le sol.',
    objectif: 'Récupérer et replacer la balise.',
    contrainte: 'la balise reste hors d’atteinte depuis le sol',
    succes: 'Yomsito rejoint la balise en vol et la remet en place. Les communications se rétablissent.', effet: 'vol' },
  { id: 'i4', apres: 'e8', solution: 'TaoBigz', x: 380, y: 640, titre: 'Zone instable',
    contexte: 'Un équipement allié est resté au milieu de décharges répétées, modérées mais continues.',
    objectif: "Récupérer l'équipement malgré les décharges.",
    contrainte: "les décharges répétées empêchent d'approcher",
    succes: "TaoBigz s'adapte décharge après décharge et ressort avec l'équipement, sans blessure grave.", effet: 'adaptation' },
];

// transmission_04.txt une fois la phase ouverte (⟪…⟫ : lueur pulsante)
const TRANSMISSION = "TRANSMISSION N°04\nOBJET : LA GUERRE DES SOUVERAINS\n\nMes investigations sont terminées.\n\nIl semblerait que notre cher souverain ait profité de mon absence pour convaincre certains de mes fidèles de se retourner contre moi.\n\nTreize sujets ont renié leur engagement. Treize individus qui devront désormais répondre de leur trahison.\n\nJe dois reconnaître à Nass une certaine persévérance. Il croit manifestement pouvoir reproduire mes méthodes et retourner mes propres ressources contre moi.\n\nQuelle prétention.\n\nPuisqu'il souhaite transformer cette succession en guerre, je lui accorderai ce privilège.\n\nLe protocole ANCRAGE étant pleinement opérationnel, j'ai procédé au déploiement de nos forces sur Terre-001.\n\nLes premiers affrontements sont déjà en cours.\n\nJe vous accorde exceptionnellement l'accès à mon réseau de surveillance tactique. Vous serez chargés de coordonner les unités disponibles et d'assurer le bon déroulement de nos opérations.\n\nConsidérez cette responsabilité comme une ultime démonstration de la confiance que je vous accorde.\n\nNe me donnez aucune raison de la regretter.\n\n— D.\n\n---\n\nSTATUT : ⟪OPÉRATION EN COURS⟫\n\nTHÉÂTRE D'OPÉRATION : TERRE-001\n\nACCRÉDITATION TACTIQUE : AUTORISÉE";
const TRANSMISSION_FIN = "\n\nRAPPORT : ⟪TERRE-001 — RÉSISTANCE REPLIÉE⟫\nSIGNATURE DÉTECTÉE : terminal_abandonne_N.sys";

// textes narratifs
const TEXTES = {
  ouverture: [['D.', 'Les forces sont en position. Coordonnez-les. Je surveille chacune de vos décisions.']],
  uk0Avant: [['D.', 'Coupez immédiatement ce canal.'], ['SYSTÈME', '[ERREUR] INTERRUPTION DE LA TRANSMISSION IMPOSSIBLE.'], ['D.', '...Évidemment.'], ['NASS', 'Éloignez toutes vos unités. Maintenant.'], ['D.', 'Tu comptes réellement abandonner tes forces en plein affrontement ?'], ['NASS', 'Tu sais aussi bien que moi ce qui arrivera si personne n’intervient.'], ['D.', 'Toujours aussi prisonnier de tes responsabilités.'], ['NASS', 'Il y a des choses plus importantes qu’un trône.'], ['D.', 'Voilà précisément pourquoi tu finiras par perdre le tien.']],
  retraite: [['NASS', 'À toutes les unités encore mobilisées. Cessez les affrontements. Regagnez vos positions de repli. Nous avons suffisamment perdu aujourd’hui. Je m’occupe du reste.']],
  victoire: [['D.', 'Ainsi s’achève la résistance de votre cher souverain. Vous avez rempli votre rôle.'], ['D.', 'Il semblerait toutefois que notre adversaire ait laissé derrière lui quelque chose d’intéressant.']],
  terminal: [['D.', 'Une signature électronique. Pas un combattant : un terminal. Le sien. Examinez-le.']],
  repli: "L'escouade se replie et laisse le secteur en l'état. Aucune perte, aucune victoire.",
};

module.exports = { OUVERTURE, TRANSMISSION, TRANSMISSION_FIN, SECTEURS, RESERVE, RECUPERATION, REPLIS_MAX, VICTOIRES_MIN, CAPACITE, EVENEMENTS, UK0_APRES, IMPREVUS, TEXTES };
