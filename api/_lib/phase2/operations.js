// ================================================================
//  COMMANDEMENT TACTIQUE — 3 opérations définitives fournies par l'organisateur.
//  Seuls nom, titre, type, mission, taille, textes des conditions et annotation partent au navigateur.
//  Les critères (identifiants, archives, seuils) restent ici, côté serveur.
//  Aucune solution codée en dur : la validation calcule les critères.
//  Bêta admet volontairement deux compositions isolément ; l'interdiction des doublons
//  entre escouades rend la solution globale unique (vérifié par énumération).
// ================================================================
module.exports = [
  {
    id: 'alpha', nom: 'ESCOUADE ALPHA', titre: 'Opération Faux Visage', type: 'Infiltration et renseignement', taille: 4,
    mission: "Infiltrer les archives royales de Terre-001 et récupérer les renseignements nécessaires à la préparation du renversement du souverain. Notre présence ne doit pas être détectée.",
    annotation: "« Une forteresse ne tombe pas toujours sous les coups d'une armée. Parfois, il suffit qu'elle ignore avoir déjà été conquise. »",
    criteres: [
      { texte: "Un sujet capable d'emprunter l'apparence d'un autre individu.", type: 'inclut', ids: ['hoteruxiii'] },
      { texte: "Un sujet capable d'observer des événements qui ne se sont pas encore produits.", type: 'inclut', ids: ['kaiser-mbe'] },
      { texte: "Un sujet choisi par une divinité et spécialisé dans les interventions nocturnes.", type: 'inclut', ids: ['moonstoness'] },
      { texte: "Au moins deux sujets ayant participé à une opération compromise par un scanner biologique.", type: 'histoire', id: 'AM-008', auMoins: 2 },
      { texte: "Aucun membre ne doit posséder une statistique de projection d'énergie supérieure à 4. Les quatre valeurs doivent être connues.", type: 'stat', stat: 'energie', min: 0, max: 4, auMoins: 4 },
    ],
  },
  {
    id: 'beta', nom: 'ESCOUADE BÊTA', titre: 'Opération Point de rupture', type: 'Stabilisation dimensionnelle', taille: 4,
    mission: "Une instabilité dimensionnelle menace l'un de nos futurs points de passage vers Terre-001. Déployez un dispositif de stabilisation et garantissez l'évacuation de nos sujets en cas d'échec.",
    annotation: "« La science et la magie ne sont pas incompatibles. Seuls les esprits incapables de maîtriser les deux prétendent le contraire. »",
    criteres: [
      { texte: "Un sujet capable de concevoir une technologie dimensionnelle sans recourir à la magie.", type: 'inclut', ids: ['jade'] },
      { texte: "Un sujet spécialisé dans l'ouverture et la cartographie de passages dimensionnels par les arts mystiques.", type: 'inclut', ids: ['lacro'] },
      { texte: "Au moins un membre possédant une résistance de niveau 7.", type: 'stat', stat: 'resistance', min: 7, max: 7, auMoins: 1 },
      { texte: "Au moins trois membres ayant déjà survécu ensemble à une catastrophe au cours de laquelle ils ne disposaient que de 47 secondes.", type: 'histoire', id: 'AM-010', auMoins: 3 },
    ],
  },
  {
    id: 'gamma', nom: 'ESCOUADE GAMMA', titre: 'Opération Arche', type: 'Sauvetage, protection et reconstruction', taille: 5,
    mission: "Une succession d'incursions menace plusieurs populations dont le potentiel pourrait servir mon futur royaume. Assurez leur évacuation, établissez un refuge et protégez-le contre les entités issues des fractures.",
    annotation: "« Ne confondez pas cette opération avec un acte de charité. Un royaume ne se construit pas uniquement avec des territoires, mais avec ceux qui les peuplent. »",
    criteres: [
      { texte: "Un sujet capable de communiquer avec la faune marine.", type: 'inclut', ids: ['jeddzeh-remi'] },
      { texte: "Un sujet capable de voler grâce à l'énergie solaire.", type: 'inclut', ids: ['yomsito'] },
      { texte: "Un sujet capable d'amplifier les pouvoirs des autres membres.", type: 'inclut', ids: ['fujiwara'] },
      { texte: "Un sujet capable de reconstruire des infrastructures en réorganisant directement la matière non vivante.", type: 'inclut', ids: ['nawarma'] },
      { texte: "Au moins quatre membres ayant déjà participé ensemble à l'établissement d'un refuge permanent pour des populations déplacées entre les réalités.", type: 'histoire', id: 'AM-011', auMoins: 4 },
    ],
  },
];
