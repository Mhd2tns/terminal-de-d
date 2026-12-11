// ================================================================
//  DONNÉES DE DÉMONSTRATION — chargées UNIQUEMENT hors production.
//  Contenu provisoire pour tester l'affichage. Ce n'est pas du lore définitif.
// ================================================================
module.exports = {
  personnages: {
    bayek: {
      nomCode: '[DÉMO] NOM DE CODE', nature: 'Humain', classe: 'Combattant', origine: 'Entraînement', specialisation: 'Corps à corps', statut: 'Recrutement en cours',
      stats: { intelligence: 4, force: 7, vitesse: 5, resistance: 6, energie: 1, combat: 7, magie: 1 },
      capacites: {
        principaux: ['[DÉMO] Capacité principale de test.'],
        secondaires: ['[DÉMO] Capacité secondaire de test.'],
        techniques: ['[DÉMO] Technique spéciale de test.'],
        equipements: ['[DÉMO] Équipement de test.'],
        limitations: ['[DÉMO] Vulnérabilité de test.'],
      },
      historique: "[DÉMO] Texte d'historique provisoire. Un passage ████████ sert à tester l'affichage de la ███████ dans une phrase.",
      relations: [{ id: 'fujiwara', type: 'Respect mutuel' }],
      tags: ['demo-poing'],
      annotation: '[DÉMO] Annotation provisoire de D.',
    },
    jade: {
      nomCode: '[DÉMO] NOM DE CODE', nature: 'Inconnue', classe: 'Scientifique', origine: '████████', specialisation: 'Analyse', statut: '',
      stats: { intelligence: 7, force: '?', vitesse: 'inconnu', resistance: 'classifié', energie: 'corrompu', combat: 2, magie: 'incommensurable' },
      capacites: { principaux: ['[DÉMO] Statistiques inconnues pour test.'], secondaires: [], techniques: [], equipements: [], limitations: [] },
      historique: '[DÉMO] Dossier de test avec statistiques inconnues.',
      relations: [],
      tags: ['demo-science'],
      annotation: '[DÉMO] Annotation provisoire de D.',
    },
    fujiwara: {
      nomCode: '[DÉMO] NOM DE CODE', nature: 'Humain', classe: 'Soutien', origine: 'Héritage', specialisation: 'Logistique', statut: 'Corruption nécessaire',
      stats: { intelligence: 5, force: 3, vitesse: 4, resistance: 4, energie: 3, combat: 4, magie: 2 },
      capacites: { principaux: ['[DÉMO] Capacité de test.'], secondaires: ['[DÉMO] Capacité secondaire.'], techniques: [], equipements: ['[DÉMO] Équipement.'], limitations: ['[DÉMO] Faiblesse.'] },
      historique: '[DÉMO] Dossier de test avec plusieurs relations.',
      relations: [{ id: 'bayek', type: 'Amitié' }, { id: 'leiman', type: 'Collaboration' }, { id: 'wolf', type: 'Rivalité', note: '[DÉMO] relation asymétrique' }],
      tags: ['demo-cuisine'],
      annotation: '[DÉMO] Annotation provisoire de D.',
    },
    leiman: {
      nomCode: '[DÉMO] NOM DE CODE', nature: 'Humain', classe: 'Mage', origine: 'Magie', specialisation: 'Prisons dimensionnelles', statut: '',
      stats: { intelligence: 6, force: 2, vitesse: 3, resistance: 4, energie: 6, combat: 3, magie: 7 },
      capacites: { principaux: ['[DÉMO] Capacité de test.'], secondaires: [], techniques: [], equipements: [], limitations: [] },
      historique: '[DÉMO] Dossier de test.',
      relations: [],
      tags: ['demo-magie'],
      annotation: '[DÉMO] Annotation provisoire de D.',
    },
    wolf: {
      nomCode: '[DÉMO] NOM DE CODE', nature: 'Mutant', classe: 'Éclaireur', origine: 'Mutation', specialisation: 'Approvisionnement', statut: '',
      stats: { intelligence: 4, force: 5, vitesse: 6, resistance: 5, energie: 2, combat: 5, magie: 1 },
      capacites: { principaux: ['[DÉMO] Capacité de test.'], secondaires: [], techniques: [], equipements: [], limitations: [] },
      historique: '[DÉMO] Dossier de test.',
      relations: [],
      tags: [],
      annotation: '[DÉMO] Annotation provisoire de D.',
    },
  },
  histoires: [
    {
      id: 'DEMO-001', titre: '[DÉMO] Archive de test à plusieurs personnages', personnages: ['leiman', 'nass', 'fujiwara', 'bayek'], terre: 'Terre-████', type: 'Sauvetage',
      resume: "[DÉMO] Résumé court de test. Nass intervint en utilisant le ████████ afin de ███████████ les ████████ encore présents dans la salle.",
      donnees: [['Durée', '[DÉMO] 3 heures'], ['Bilan', '[DÉMO] aucun blessé'], ['Relevé énergétique (Nass)', '██████']],
      relations: [{ a: 'fujiwara', b: 'leiman', type: 'Collaboration' }],
      rapport: "[DÉMO] Rapport intégral de test.\n\nAlors que Leïman maintenait ses prisons dimensionnelles, Nass intervint en utilisant le ████████ afin de ███████████ les ████████ encore présents dans la salle.\n\nLes témoins rapportèrent que son ████████ avait commencé à ██████ avant que les ███████████ ne disparaissent.\n\nFujiwara demanda à Leïman si le ████████ de Nass était toujours capable de ███████████. Ce dernier refusa de répondre.",
      annotation: '« Les informations manquantes ont été retirées sur mon ordre. »',
    },
    {
      id: 'DEMO-002', titre: '[DÉMO] Seconde archive de test', personnages: ['bayek', 'wolf'], terre: 'Terre-1037', type: 'Affrontement',
      resume: '[DÉMO] Second résumé court de test.',
      donnees: [['Issue', '[DÉMO] match nul']],
      relations: [{ a: 'bayek', b: 'wolf', type: 'Respect mutuel' }],
      rapport: '',
      annotation: '[DÉMO] Annotation provisoire de D.',
    },
  ],
  operations: [
    { id: 'alpha', nom: 'ESCOUADE ALPHA', titre: '[DÉMO] Opération de test Alpha', mission: '[DÉMO] Mission de test.', taille: 4,
      criteres: [
        { texte: '[DÉMO] Au moins un membre avec une Force de 7.', type: 'stat', stat: 'force', min: 7, auMoins: 1 },
        { texte: '[DÉMO] Au moins un Mage.', type: 'champ', champ: 'classe', valeur: 'Mage', auMoins: 1 },
        { texte: "[DÉMO] Aucune paire de membres en Rivalité.", type: 'relationInterdite', relation: 'Rivalité' },
      ] },
    { id: 'beta', nom: 'ESCOUADE BÊTA', titre: '[DÉMO] Opération de test Bêta', mission: '[DÉMO] Mission de test.', taille: 4,
      criteres: [{ texte: '[DÉMO] Au moins un Mutant.', type: 'champ', champ: 'nature', valeur: 'Mutant', auMoins: 1 }] },
    { id: 'gamma', nom: 'ESCOUADE GAMMA', titre: '[DÉMO] Opération de test Gamma', mission: '[DÉMO] Mission de test.', taille: 5,
      criteres: [{ texte: '[DÉMO] Cinq membres, sans autre condition.', type: 'inclut', ids: [] }] },
  ],
};
