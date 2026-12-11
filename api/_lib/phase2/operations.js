// ================================================================
//  COMMANDEMENT TACTIQUE — 3 opérations définitives.
//  Les critères et les solutions restent côté serveur : seuls les textes sont envoyés au joueur.
//  Chaque solution est la seule composition qui remplit tous les critères (vérifié par énumération).
// ================================================================
module.exports = [
  {
    id: 'alpha', nom: 'ESCOUADE ALPHA', titre: 'Opération Faux Visage', taille: 4,
    mission: "Entrer dans le palais de Terre-001 sans déclencher la moindre alarme et ouvrir la salle des archives royales.",
    criteres: [
      { texte: "Un membre capable de prendre l'apparence de n'importe qui (nature : Métamorphe).", type: 'champ', champ: 'nature', valeur: 'Métamorphe', auMoins: 1 },
      { texte: "Un membre qui voit ce qui n'est pas encore arrivé (spécialisation : Clairvoyance).", type: 'champ', champ: 'specialisation', valeur: 'Clairvoyance', auMoins: 1 },
      { texte: "Un membre qui a déjà renversé des gouvernements (classe : Stratège).", type: 'champ', champ: 'classe', valeur: 'Stratège', auMoins: 1 },
      { texte: "Un membre choisi par un dieu, pour que la nuit couvre l'entrée (origine : Divine).", type: 'champ', champ: 'origine', valeur: 'Divine', auMoins: 1 },
      { texte: "Au moins deux membres ayant participé à l'Opération Rideau de fer.", type: 'histoire', id: 'AM-004', auMoins: 2 },
      { texte: 'Tous les membres ont une Vitesse de 4 ou plus.', type: 'stat', stat: 'vitesse', min: 4, auMoins: 4 },
      { texte: "Aucune Méfiance entre deux membres de l'escouade.", type: 'relationInterdite', relation: 'Méfiance' },
    ],
    solution: ['hoteruxiii', 'kaiser-mbe', 'foxeyssy', 'moonstoness'],
  },
  {
    id: 'beta', nom: 'ESCOUADE BÊTA', titre: 'Opération Rempart', taille: 4,
    mission: "Tenir la porte du palais face à la garde du faux roi pendant toute la durée de l'opération Alpha.",
    criteres: [
      { texte: 'Tous les participants du Banquet de Saint-Denis.', type: 'histoire', id: 'AM-001', auMoins: 3 },
      { texte: 'Un membre qui couvre la porte à distance (classe : Tireur).', type: 'champ', champ: 'classe', valeur: 'Tireur', auMoins: 1 },
      { texte: 'Au moins deux membres avec une Résistance de 6 ou plus.', type: 'stat', stat: 'resistance', min: 6, auMoins: 2 },
      { texte: "Au moins deux paires de membres liées par l'Amitié.", type: 'relationRequise', relation: 'Amitié', auMoins: 2 },
      { texte: "Aucune Rivalité entre deux membres de l'escouade.", type: 'relationInterdite', relation: 'Rivalité' },
    ],
    solution: ['bayek', 'yessiii', 'fujiwara', 'bennyuf'],
  },
  {
    id: 'gamma', nom: 'ESCOUADE GAMMA', titre: 'Opération Tempête', taille: 5,
    mission: "Ouvrir une brèche dans le dôme qui protège le Shaddapland et l'ouvrir assez longtemps pour que les deux autres escouades entrent et ressortent.",
    criteres: [
      { texte: 'Les membres du Conseil des Trois Doyens, sans exception.', type: 'histoire', id: 'AM-002', auMoins: 3 },
      { texte: 'Les deux survivants de la Carte Noire, pour trouver le chemin.', type: 'histoire', id: 'AM-006', auMoins: 2 },
      { texte: "Au moins trois membres avec une Projection d'énergie de 6 ou plus.", type: 'stat', stat: 'energie', min: 6, auMoins: 3 },
      { texte: 'Au moins trois paires de membres liées par la Fraternité.', type: 'relationRequise', relation: 'Fraternité', auMoins: 3 },
      { texte: "Aucune Rivalité entre deux membres de l'escouade.", type: 'relationInterdite', relation: 'Rivalité' },
    ],
    solution: ['zakenemaru', 'mickysh', 'oka', 'lacro', 'malcolm'],
  },
];
