// Phase V — Protocole SUCCESSION (serveur uniquement).
// Ouverture : 14/12/2026 15:00 (heure de Paris) ou activation manuelle depuis /gestion.
// Accès : fragments I à IV (le fragment IV n'est donné qu'au décryptage coopératif réussi).
// La commande, les solutions intermédiaires, les dialogues et le fragment V ne quittent jamais le serveur avant validation.
const store = require('./store');

const OUVERTURE = '2026-12-14 15:00';
const at = s => Date.parse(String(s).replace(' ', 'T') + ':00+01:00');
const prod = () => process.env.VERCEL_ENV === 'production';
const ouvertDate = () => !prod() || Date.now() >= at(OUVERTURE);
// ouverture effective : date, ou drapeau administrateur (lecture asynchrone)
const ouvert = async () => { if (ouvertDate()) return true; try { return (await store.get('p5:actif')) === '1'; } catch (_) { return false; } };
const eligible = b => ['I', 'II', 'III', 'IV'].every(f => b.fr.includes(f));
// une fois l'accès accordé au joueur (b.p5v, scellé dans son badge), il ne lui est plus retiré
const acces = b => eligible(b) && (!!b.p5v || ouvertDate());

// ---------- commande souveraine ----------
const forme = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
const ATTENDU = forme('CENDRES DU ROI');   // espaces et casse ignorés
const valide = q => !!forme(q) && forme(q) === ATTENDU;

// ---------- ce que voit le joueur dans l'appareil ----------
const ENIGME = {
  titre: 'PROTOCOLE SUCCESSION',
  intro: ['Quatre canaux de transmission identifiés.', 'Séquence de réception perdue.', 'Données illisibles.'],
  matrice: [
    ['I', ['VKA', 'RPS', 'LTM', 'QEN', 'AXI', 'ERD']],
    ['II', ['BLQ', 'IOR', 'NVS', 'KAT', 'PRM', 'ZEL']],
    ['III', ['FRO', 'MAL', 'ETV', 'NEC', 'SIX', 'DOP']],
    ['IV', ['QAL', 'RIV', 'XET', 'BOC', 'UDS', 'LAR']],
  ],
  phrases: ["Le temps donne l'ordre.", 'Les fragments donnent la position.', 'Le fidèle donne le sens.'],
  activation: ['[SYS] SIGNAL ENTRANT DÉTECTÉ', '[SYS] AUTHENTIFICATION SOUVERAINE CONFIRMÉE', '[SYS] PROTOCOLE SUCCESSION DISPONIBLE', '[WARNING] SÉQUENCE DE TRANSMISSION INCOMPLÈTE'],
};

// ---------- indices dispersés (ajoutés aux documents existants, jamais à leur place) ----------
const INDICES = {
  journal: 'Le canal II fut utilisé après le canal IV.',
  jade: "La technicienne a pris la parole exactement huit minutes après l'utilisateur du canal III.",
  moonstoness: "L'avatar lunaire ne fut ni le premier ni le dernier à transmettre.",
  lacro: "Le maître des passages n'a utilisé ni le canal III ni le canal IV.",
  'kaiser-mbe': "Celui qui contemple les futurs possibles s'est exprimé avant l'utilisateur du canal I.",
  communications: "Le canal IV fut utilisé exactement huit minutes après l'intervention de Jade.",
};
const ADD_JOURNAL = '\n\n──────────────────────────\nADDENDUM — ENREGISTREMENT RÉSIDUEL\n(récupéré après l\'activation du protocole SUCCESSION)\n\n' + INDICES.journal;
const ADD_COMM = '\n\n──────────────────────────\n[FRAGMENT RÉSIDUEL RÉCUPÉRÉ — TRANSMISSION ANTÉRIEURE]\n\n' + INDICES.communications;
const INDEXATION = {
  id: 'p5idx', n: 'indexation_residuelle.txt',
  t: "Ne cherchez pas à entendre ce que les fragments racontent.\n\nMesurez ce dont ils sont constitués.\n\nLes silences et les séparations ne comptent pas.\n\nChaque fragment appartient à son canal.",
};
const ARCHIVE_014 = {
  id: 'AM-014', titre: 'LA RÉUNION DES QUATRE', terre: '', type: 'Communication confidentielle',
  personnages: ['jade', 'lacro', 'kaiser-mbe', 'moonstoness'], roles: {}, note: '', annotation: '', donnees: [], relations: [], rapport: '',
  resume: "Quatre sujets ont participé à une communication confidentielle précédant l'opération SUCCESSION.\n\nChaque sujet a utilisé un canal différent.\n\nLes identités et les horaires ont été volontairement dissociés afin d'empêcher toute reconstitution de la transmission originale.\n\nSUJETS IDENTIFIÉS :\n— Jade\n— Lacro\n— Kaiser_MBE\n— Moonstoness\n\nHORAIRES ENREGISTRÉS :\n— 21:03\n— 21:11\n— 21:19\n— 21:27\n\nCANAUX UTILISÉS :\n— I\n— II\n— III\n— IV\n\nChaque sujet n'a communiqué qu'une seule fois. Chaque canal n'a été utilisé qu'une seule fois.\n\nL'identité des sujets, leurs horaires respectifs et leurs canaux demeurent à reconstituer.\n\nFIN DU RAPPORT.",
};

// ---------- séquence finale : envoyée uniquement après validation de la commande ----------
const SEQUENCE = {
  accepte: ['COMMANDE SOUVERAINE ACCEPTÉE', 'INITIALISATION DU PROTOCOLE SUCCESSION'],
  cmd: [
    ['', '[INIT] SUCCESSION_PROTOCOL.exe --sovereign --priority=absolute'],
    ['', '[SCAN] Identifying sovereign signatures...'],
    ['', '[SCAN] Signature EARTH-001/NASS ........ LOCATED'],
    ['', '[SCAN] Signature LATVERIA/D. ........ LOCATED'],
    ['ok', '[OK] SOVEREIGN ACCESS GRANTED'],
    ['', '[AUTH] Analysing administration rights...'],
    ['', '[AUTH] Root privileges held by previous authority'],
    ['ok', '[OK] ARCANIC SIGNATURE VERIFIED'],
    ['', '[DEFENSE] Residual protections detected: 7'],
    ['', '[EXEC] Neutralising residual protections...'],
    ['', '[EXEC] FIREWALL_TERRE_001 ........ DISABLED'],
    ['', '[EXEC] ROYAL_GUARD_PROTOCOL ........ DISABLED'],
    ['ok', '[OK] SUCCESSION PROTOCOL INITIALIZED'],
    ['', '[REG] Scanning authority registry...'],
    ['ok', '[OK] PREVIOUS AUTHORITY LOCATED'],
    ['', '[REG] Revoking former authorisations...'],
    ['w', '[EXEC] REVOKING SOVEREIGN PRIVILEGES...'],
    ['', '[REG] Throne registry unlocked'],
    ['w', '[EXEC] TRANSFERRING AUTHORITY...'],
  ],
  analyse: [
    ['', '[SYS] ANALYZING SOVEREIGN SIGNATURES...'],
    ['', '[SYS] COMPARING BIOLOGICAL DATA...'],
    ['', '[SYS] COMPARING ARCANE SIGNATURES...'],
    ['w', '[WARNING] ABNORMAL CORRELATION DETECTED'],
    ['', '[SYS] CROSS-REFERENCING MULTIVERSAL RECORDS...'],
    ['w', '[WARNING] IDENTITY DUPLICATION DETECTED'],
    ['', '[SYS] RETRIEVING ORIGINAL IDENTITIES...'],
  ],
  revelation: {
    titre: 'D:\\SYSTEM\\sovereign_scan.exe — RAPPORT D\'ANALYSE',
    entete: ['OVERRIDE // ANALYSE DES SIGNATURES SOUVERAINES', 'RAPPORT CONFIDENTIEL — DIFFUSION RESTREINTE'],
    colonnes: ['SIGNATURE A', 'SIGNATURE B'],
    identites: [['IDENTITÉ ACTUELLE', 'NASS', 'D.'], ['LOCALISATION', 'TERRE-001', 'TERRE-001'], ['ORIGINE DIMENSIONNELLE', 'NON RENSEIGNÉE', 'CLASSIFIÉE']],
    analyses: [['ANALYSE BIOLOGIQUE', 'PROFIL HUMAIN — ALTÉRÉ', 'PROFIL HUMAIN — ALTÉRÉ'], ['  CORRESPONDANCE A/B', '99,99 %', ''], ['ANALYSE ARCANIQUE', 'RÉSONANCE LATVÉRIENNE', 'RÉSONANCE LATVÉRIENNE'], ['  CORRESPONDANCE A/B', '100 %', '']],
    attente: "RECHERCHE DE L'IDENTITÉ D'ORIGINE",
    origines: [['NASS', 'VICTOR VON DOOM'], ['D.', 'VICTOR VON DOOM']],
    conclusion: ['CONCLUSION : les deux signatures appartiennent à deux variants multiversels', "d'une même identité.", 'DEUX SIGNATURES. UNE MÊME IDENTITÉ D\'ORIGINE.'],
    critique: '[CRITICAL] MULTIVERSAL IDENTITY CONFLICT',
  },
  dialogue: [
    { q: "N", t: "Alors c'était ça, ton véritable objectif..." },
    { q: "D", t: "Tu pensais réellement que cette guerre avait pour but de te vaincre ?" },
    { q: "D", t: "Je n'avais nul besoin de ta défaite. Seulement de ton absence." },
    { q: "N", t: "UK0... L'appareil... Tu avais tout prévu ?" },
    { q: "D", t: "Je savais que tu choisirais de protéger les tiens plutôt que de défendre ton trône." },
    { q: "D", t: "Tu es devenu terriblement prévisible." },
    { q: "N", t: "Et toi, tu n'as donc rien appris ?" },
    { q: "D", t: "Appris ?" },
    { q: "D", t: "Regarde-toi. Autrefois, des royaumes entiers tremblaient à la seule évocation de notre nom." },
    { q: "N", t: "Et combien de ces royaumes ont fini en cendres ?" },
    { q: "D", t: "Tu confonds les conséquences de ta propre faiblesse avec celles de notre ambition." },
    { q: "N", t: "J'ai vu mon monde disparaître à cause de cette ambition." },
    { q: "N", t: "J'ai sacrifié tout ce que je prétendais protéger pour un pouvoir qui ne m'a finalement servi à rien." },
    { q: "D", t: "Et c'est pour cela que tu as abandonné notre nom ?" },
    { q: "D", t: "Que tu as choisi de te faire appeler Nass ?" },
    { q: "N", t: "J'ai choisi de ne plus être l'homme que tu es aujourd'hui." },
    { q: "D", t: "Tu peux changer de nom. Tu peux changer de monde. Tu peux même prétendre avoir changé de nature." },
    { q: "D", t: "Mais tu ne pourras jamais renier ce que tu es." },
    { q: "D", t: "Tu es Victor Von Doom." },
    { q: "N", t: "Je sais parfaitement qui j'étais." },
    { q: "N", t: "La différence entre toi et moi, c'est que j'ai compris qu'un royaume vaut davantage que son souverain." },
    { q: "D", t: "Un royaume sans souverain digne de ce nom n'est qu'un territoire condamné à disparaître." },
    { q: "N", t: "C'est précisément pour ça que tu ne comprendras jamais le Shaddapland." },
    { q: "D", t: "Et pourtant, c'est moi qui vais en hériter." },
    { q: "N", t: "Ce n'est pas terminé." },
    { q: "D", t: "Non." },
    { q: "D", t: "Il me reste à me présenter devant mes sujets." },
    { q: "S", t: "[SYSTÈME] CONNEXION DE NASS INTERROMPUE." },
  ],
  fin: [['ok', '[OK] TRANSFER COMPLETE'], ['ok', '[OK] NEW SOVEREIGN AUTHENTICATED'], ['ok', '[OK] SUCCESSION PROTOCOL COMPLETED']],
  transfert: "TRANSFERT D'AUTORITÉ TERMINÉ",
  declaration: [
    'Mes fidèles.',
    'Vous avez accompli ce que j\'attendais de vous.',
    "L'ancien souverain a perdu son autorité. Les dernières protections de son royaume sont tombées.",
    "Vous avez prouvé votre valeur là où tant d'autres ont échoué.",
    'Ce que nous avons entrepris ensemble touche désormais à son terme.',
    'Il ne manque plus qu\'une chose.',
    'Que le souverain se présente devant ses sujets.',
  ],
};

// ---------- ultime allégeance : réactions (envoyées seulement après le choix) ----------
const REACTION = {
  D: { lignes: [{ q: 'D', t: 'Vous avez tenu votre serment.' }, { q: 'D', t: "Là où d'autres ont cédé à la faiblesse, vous avez choisi la grandeur." }, { q: 'D', t: 'Prenez place parmi mes fidèles. Le royaume à venir se souviendra de votre loyauté.' }], titre: 'ALLÉGEANCE CONFIRMÉE', sous: 'FIDÈLE DU NOUVEAU SOUVERAIN' },
  N: { lignes: [{ q: 'N', t: "Alors, tout n'est pas perdu." }, { q: 'N', t: 'Tu as peut-être contribué à sa victoire, mais tu peux encore choisir ce que tu feras demain.' }, { q: 'N', t: "Le Shaddapland n'est pas mort." }, { q: 'N', t: 'Bienvenue dans la résistance.' }], titre: 'ALLÉGEANCE RÉVOQUÉE', sous: 'MEMBRE DE LA RÉSISTANCE' },
};

// ---------- déclassification (uniquement après le protocole SUCCESSION : fragment V détenu) ----------
const revele = b => b.fr.includes('V');
const DOSSIER_NASS_DECLASSE = {
  declassifie: true, titre: 'TERRE-001 — DOSSIER DÉCLASSIFIÉ',
  identification: [['Nom actuel', 'Nass'], ["Identité d'origine", 'Victor Von Doom'], ['Nature', 'Variant multiversel'], ['Univers natal', 'Non renseigné'], ['Résidence actuelle', 'Terre-001'], ['Ancien titre', 'Souverain de Latvéria'], ['Affiliation', 'Shaddapland']],
  capacites: ['Intelligence scientifique exceptionnelle.', 'Maîtrise avancée des technologies dimensionnelles.', 'Ingénierie technomystique.', 'Sorcellerie de haut niveau.', "Manipulation et projection d'énergie arcanique.", 'Création de protections technologiques et mystiques.', 'Connaissance approfondie des phénomènes multiversels.'],
  historique: "Le sujet était autrefois connu sous le nom de Victor Von Doom.\n\nAncien souverain de Latvéria dans sa réalité d'origine, il poursuivit pendant de nombreuses années une quête de puissance absolue, convaincu que seule son autorité pouvait garantir la survie de son peuple.\n\nCette quête provoqua finalement la chute de son royaume.\n\nAyant survécu à la disparition de son monde, le sujet trouva refuge sur Terre-001, où il abandonna volontairement son ancienne identité.\n\nSous le nom de Nass, il entreprit de bâtir un nouveau royaume : le Shaddapland.\n\nContrairement aux autres variants connus de Victor Von Doom, le sujet ne considère plus la domination absolue comme une finalité.\n\nSes connaissances scientifiques et arcaniques demeurent néanmoins intactes.",
  observations: ['Les anomalies de signature détectées lors du protocole ANCRAGE s\'expliquent par la nature commune des deux souverains.', "Les capacités observées lors de l'affrontement contre UK0 sont compatibles avec l'identité désormais confirmée du sujet.", 'Le symbole retrouvé dans son appareil correspond à son ancienne affiliation à Latvéria.'],
  statut: ['IDENTITÉ CONFIRMÉE', 'CLASSIFICATION LEVÉE'],
};
const ARCHIVE_015 = {
  id: 'AM-015', titre: 'LES DEUX SOUVERAINS', terre: '', type: 'Archive souveraine', personnages: ['nass'], roles: {}, note: '', annotation: '', relations: [], rapport: '',
  donnees: [['Classification', 'SOUVERAINE'], ['Accès', 'AUTORISÉ'], ['Sujets concernés', 'NASS / D.']],
  resume: [
    'I — LES CENDRES DE LATVÉRIA', 'Bien avant la fondation du Shaddapland, Nass portait un autre nom.', 'Victor Von Doom.', "Dans sa réalité d'origine, il gouvernait Latvéria avec la certitude absolue que son intelligence, sa volonté et sa puissance suffiraient à protéger son peuple de toute menace.", 'Chaque victoire renforçait cette conviction.', "Chaque échec justifiait, à ses yeux, l'acquisition d'une puissance supplémentaire.", "Il finit par franchir des limites qu'il avait autrefois juré de ne jamais dépasser.", 'Les circonstances exactes de la disparition de son monde demeurent inconnues.', "Une seule certitude subsiste : Victor Von Doom survécut à ce qu'il n'avait pas réussi à empêcher.", 'Il avait obtenu une puissance considérable.', "Mais il n'avait plus de royaume à protéger.",
    'II — LA NAISSANCE DE NASS', 'Après avoir traversé plusieurs réalités, Victor trouva refuge sur Terre-001.', 'Il renonça à son ancien titre, à son nom et aux ambitions qui avaient provoqué sa chute.', 'Il ne chercha plus à reconstruire Latvéria.', 'Il choisit de bâtir quelque chose de nouveau.', 'Ainsi naquit le Shaddapland.', "Sous le nom de Nass, l'ancien souverain conserva ses connaissances et ses capacités, mais adopta une conception différente du pouvoir.", "Pour lui, le souverain devait désormais servir son royaume, et non l'inverse.",
    'III — LA RENCONTRE', "L'existence de Nass finit par attirer l'attention d'un autre Victor Von Doom.", "Celui que les fidèles connaissent aujourd'hui sous le nom de D.", "D. découvrit avec stupéfaction qu'une autre version de lui-même avait volontairement abandonné son identité et renoncé à ses ambitions de domination.", 'Il ne vit dans cette transformation ni sagesse ni rédemption.', 'Il y vit une humiliation.', 'Les deux variants confrontèrent leurs visions respectives du pouvoir.', 'Nass tenta de lui faire comprendre les conséquences auxquelles pouvait conduire leur ambition commune.', 'D. refusa ses avertissements.', "À ses yeux, Nass n'avait pas perdu son monde parce qu'il avait recherché trop de puissance.", "Il l'avait perdu parce qu'il n'en avait pas acquis suffisamment.",
    'IV — LA RUPTURE', "D. considérait l'existence du Shaddapland comme la preuve permanente du renoncement de son variant.", 'Un royaume gouverné par un Victor Von Doom refusant d\'assumer pleinement sa nature lui paraissait indigne de leur nom.', 'Il décida de démontrer que sa propre conception du pouvoir était supérieure.', 'Il ne lui suffisait pas de vaincre Nass.', 'Il devait prendre possession de ce que Nass avait construit.', 'Retourner ses propres fidèles contre lui.', 'Détourner ses ressources.', 'Neutraliser ses protections.', 'Et finalement, lui retirer son autorité.',
    'V — LA GUERRE DES SOUVERAINS', "Les événements observés depuis l'apparition de D. sur Terre-001 constituent les différentes étapes de cette entreprise.", 'Le recrutement des fidèles permit à D. de constituer une force indépendante.', 'Le protocole ANCRAGE permit le déploiement de ses unités.', 'La guerre contraignit Nass à mobiliser ses ressources.', "L'apparition d'UK0 détourna son attention vers une menace qu'il ne pouvait ignorer.", 'La récupération de son appareil permit d\'accéder aux dernières protections de son autorité.', "Le protocole SUCCESSION constitue l'aboutissement de cette opération.",
    'VI — CONCLUSION', 'Les deux souverains partagent une même identité d\'origine.', 'Ils possèdent des connaissances comparables.', 'Ils sont animés par une volonté semblable.', 'Mais leurs choix les ont conduits sur des chemins opposés.', "L'un considère que la grandeur d'un souverain réside dans sa capacité à protéger son royaume.", "L'autre considère que la grandeur d'un royaume dépend exclusivement de la puissance de son souverain.", 'Le conflit qui les oppose ne saurait donc se résumer à une lutte pour un trône.', 'Il oppose deux réponses à une même question :', 'Que doit être Victor Von Doom ?', "FIN DE L'ARCHIVE.",
  ].join('\n\n'),
};

module.exports = { REACTION, revele, DOSSIER_NASS_DECLASSE, ARCHIVE_015, OUVERTURE, ouvert, ouvertDate, eligible, acces, valide, ENIGME, INDICES, ADD_JOURNAL, ADD_COMM, INDEXATION, ARCHIVE_014, SEQUENCE };
