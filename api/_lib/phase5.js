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
  dialogue: [
    { q: 'N', t: "Alors c'était ça, ton véritable objectif..." },
    { q: 'D', t: 'Tu pensais que cette guerre avait pour but de te vaincre ?' },
    { q: 'D', t: "Je n'avais nul besoin de ta défaite. Seulement de ton absence." },
    { q: 'N', t: "UK0... L'appareil... Tu avais tout prévu ?" },
    { q: 'D', t: "Tu as choisi de sauver ton royaume. Je me suis contenté d'en prendre possession." },
    { q: 'N', t: "Ce n'est pas terminé." },
    { q: 'D', t: 'Non. Il me reste à me présenter devant mes sujets.' },
    { q: 'S', t: '[SYSTÈME] CONNEXION DE NASS INTERROMPUE.' },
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

module.exports = { OUVERTURE, ouvert, ouvertDate, eligible, acces, valide, ENIGME, INDICES, ADD_JOURNAL, ADD_COMM, INDEXATION, ARCHIVE_014, SEQUENCE };
