// ================================================================
//  COMMANDEMENT TACTIQUE — opérations définitives (prochain prompt)
//  Les critères et les solutions restent côté serveur.
//
//  {
//    id: 'alpha', nom: 'ESCOUADE ALPHA', titre: '…', mission: '…', taille: 4,
//    criteres: [
//      { texte: 'Au moins deux membres avec une Force de 6 ou plus.', type: 'stat', stat: 'force', min: 6, auMoins: 2 },
//      { texte: '…', type: 'champ', champ: 'nature', valeur: 'Mutant', auMoins: 1 },   // nature | classe | origine | specialisation
//      { texte: '…', type: 'tag', valeur: 'vibranium', auMoins: 1 },                  // tags des dossiers
//      { texte: '…', type: 'histoire', id: 'AM-003', auMoins: 2 },                    // ont participé à cette histoire
//      { texte: '…', type: 'relationInterdite', relation: 'Rivalité' },               // aucune paire avec cette relation
//      { texte: '…', type: 'relationRequise', relation: 'Amitié', auMoins: 1 },       // au moins N paires liées
//      { texte: '…', type: 'inclut', ids: ['bayek'] },  { texte: '…', type: 'exclut', ids: ['wolf'] },
//    ],
//    solution: ['bayek', 'wolf', 'jade', 'oka'],   // facultatif : si présent, la composition doit être exactement celle-ci
//  }
// ================================================================
module.exports = [];
