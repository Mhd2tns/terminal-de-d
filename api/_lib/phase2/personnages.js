// ================================================================
//  DOSSIERS CONFIDENTIELS DÉFINITIFS — 31 sujets (Nass reste fixe dans index.js).
//  Clé = identifiant stable (slug du pseudo de liste_des_fideles.txt).
//  Statistiques sur 7. Valeurs spéciales : '?', 'inconnu', 'classifié', 'corrompu', 'incommensurable'.
//  Censure : les blocs █ sont écrits directement ici. Aucune version non censurée n'existe.
// ================================================================
module.exports = {
  bayek: {
    nomCode: 'LE DERNIER POING', nature: 'Humain', classe: 'Combattant', origine: 'Entraînement', specialisation: 'Combat à mains nues', statut: 'Corruption nécessaire',
    stats: { intelligence: 4, force: 7, vitesse: 6, resistance: 7, energie: 2, combat: 7, magie: 1 },
    capacites: {
      principaux: ["A vaincu à mains nues Shang-Chi, Daredevil, Deadpool, Iron Fist, Captain America, Hulk et le Soldat de l'Hiver."],
      secondaires: ["Comprend le style d'un adversaire après un seul échange.", 'Encaisse sans reculer.'],
      techniques: ['Les Sept Chutes : un enchaînement pour chaque héros tombé.'],
      equipements: ['Des bandes de boxe. Rien d\'autre.'],
      limitations: ['Refuse toute arme.', 'Ne frappe jamais un adversaire à terre.'],
    },
    historique: "Terre-1037 avait ses héros. Un par un, Bayek les a provoqués en duel, sans armure, sans pouvoir, sans témoin. Aucun ne s'est relevé.\n\nLe dernier combat, contre Hulk, a duré ██ heures. Les relevés sismiques de la ville ont été classés.\n\nDepuis, plus personne ne porte de costume sur Terre-1037. Bayek, lui, continue de s'entraîner. Il dit qu'il attend un adversaire digne.\n\nShang-Chi a été le premier. Il a tenu onze rounds. Bayek a gardé l'un de ses anneaux, posé sur une étagère vide.\n\nOn raconte qu'il a refusé une place chez les Vengeurs d'une autre Terre. Il a répondu qu'il ne rejoignait pas les gens qu'il avait déjà battus.",
    relations: [
      { id: 'fujiwara', type: 'Amitié', note: "Il n'a jamais refusé une assiette." },
      { id: 'yessiii', type: 'Respect mutuel', note: 'Le seul mur qu\'il n\'a pas fait tomber.' },
      { id: 'skull', type: 'Rivalité', note: 'Méprise les armes. Méprise surtout la batte.' },
    ],
    tags: ['corps-a-corps', 'terrain'],
    annotation: "Il cherche un adversaire digne. Je lui en offrirai un : le faux roi.",
  },

  mhd: {
    nomCode: "L'OBJECTIF", nature: 'Humain (pacte infernal)', classe: "Chasseur d'âmes", origine: 'Pacte (Méphisto)', specialisation: "Capture d'âmes", statut: 'PREMIER FIDÈLE · BRAS DROIT DE D.',
    stats: { intelligence: 6, force: 5, vitesse: 6, resistance: 6, energie: 7, combat: 6, magie: 7 },
    capacites: {
      principaux: ["Chaque cliché arrache l'âme de son sujet. Aucune n'a jamais résisté."],
      secondaires: ["Devient plus fort à chaque âme capturée."],
      techniques: ["Surexposition : un flash qui fige une armée entière."],
      equipements: ["Un boîtier noir offert par Méphisto."],
      limitations: ["Ne peut rien capturer sans lumière."],
    },
    historique: "Sur Terre-0666, MHD a signé un pacte avec Méphisto. Son appareil capture des âmes, et chacune le rend plus fort.\n\nC'est pour cette puissance que je l'ai recruté avant tous les autres. Il est devenu mon bras droit.",
    relations: [
      { id: 'wassko', type: 'Allié' },
      { id: 'akumae', type: 'Allié' },
    ],
    tags: ['fidele', 'pacte', 'bras-droit'],
    annotation: "Le premier. Le plus puissant. Mon bras droit.",
  },

  wassko: {
    nomCode: 'ARCHITECTE DU RÉEL', nature: 'Humain', classe: 'Scientifique', origine: "Pierre de l'Infini", specialisation: 'Manipulation de la réalité', statut: 'DEUXIÈME FIDÈLE · DÉJÀ À MOI',
    stats: { intelligence: 7, force: 3, vitesse: 4, resistance: 5, energie: 'incommensurable', combat: 3, magie: 6 },
    capacites: {
      principaux: ['Porte la Pierre de la Réalité.', 'Peut réécrire la matière, les lois physiques et les souvenirs.'],
      secondaires: ['Calcule les conséquences avant de modifier quoi que ce soit. Presque toujours.'],
      techniques: ['Réécriture locale : une pièce, un objet, une personne.'],
      equipements: ['La Pierre de la Réalité, sertie dans une bague.'],
      limitations: ['Chaque modification est définitive.', 'Ne se souvient plus de ce qu\'était Terre-0000 avant.'],
    },
    historique: "Wassko a trouvé la Pierre de la Réalité par accident, en cherchant autre chose. Il a voulu corriger un détail de son monde. Puis un autre.\n\nAu matin, Terre-0000 n'avait plus rien de commun avec ce qu'elle était la veille. Il n'existe aucun relevé de l'ancienne version. Lui-même ne s'en souvient pas.\n\nIl ne touche plus à la Pierre sans mon accord.\n\nIl garde un carnet de toutes ses modifications. La première page porte une seule ligne, raturée. Il ne se souvient pas de l'avoir écrite.\n\nQuand on lui demande s'il regrette, il répond que le monde d'avant n'existe plus pour personne. Donc personne ne peut le regretter.",
    relations: [
      { id: 'mhd', type: 'Allié' },
      { id: 'jade', type: 'Rivalité', note: 'Elle calcule le monde. Lui le réécrit.' },
      { id: 'malcolm', type: 'Rivalité', note: 'Deux façons de tordre la réalité. Une de trop.' },
    ],
    tags: ['fidele', 'pierre', 'realite'],
    annotation: "Le jour où je m'assiérai sur le trône, il n'aura qu'à le faire apparaître.",
  },

  akumae: {
    nomCode: "L'HÉRITIER DU BARON", nature: 'Humain', classe: 'Nécromancien', origine: 'Pacte (Baron Samedi)', specialisation: 'Contrôle de la mort', statut: 'TROISIÈME FIDÈLE · DÉJÀ À MOI',
    stats: { intelligence: 5, force: 5, vitesse: 5, resistance: 7, energie: 7, combat: 6, magie: 7 },
    capacites: {
      principaux: ['Marche entre les vivants et les morts.', 'Décide qui reste et qui part.'],
      secondaires: ['Peut relever une armée de défunts pour une nuit.', 'Ne craint ni les poisons ni les maladies.'],
      techniques: ['La Croisée : il ouvre un passage vers l\'autre côté et le referme derrière ses ennemis.'],
      equipements: ['Le chapeau et la canne du Baron.'],
      limitations: ['Ne peut rien contre ceux que la mort a déjà refusés.', 'Chaque relevé lui coûte une année de vie.'],
    },
    historique: "Le Baron Samedi ne choisit pas d'héritier. Pourtant, une nuit de 1804, il a laissé son chapeau sur la tombe d'un ancêtre d'Akumae.\n\nAkumae l'a ramassé. Depuis, les morts lui obéissent et les vivants le saluent avec prudence.\n\nIl est venu à moi de lui-même. Il dit qu'il a vu mon nom sur une liste, de l'autre côté.\n\nLes habitants de son île laissent une bouteille de rhum sur le pas de leur porte quand il passe. Ceux qui oublient ne se réveillent pas toujours.\n\nIl parle aux morts comme on parle à des voisins. Certains lui doivent encore un service.",
    relations: [
      { id: 'mhd', type: 'Allié' },
      { id: 'bisaac', type: 'Méfiance', note: 'Sept fois la mort l\'a laissé partir. Akumae n\'aime pas ça.' },
      { id: 'moonstoness', type: 'Méfiance', note: 'La nuit ne peut pas avoir deux maîtres.' },
    ],
    tags: ['fidele', 'pacte', 'mort'],
    annotation: "Une armée qui ne meurt pas. Il me l'a promise. Je la lui réclamerai le 16.",
  },

  fujiwara: {
    nomCode: 'LA MARMITE', nature: 'Humain', classe: 'Soutien', origine: 'Héritage familial', specialisation: 'Gastronomie stratégique', statut: 'Corruption nécessaire',
    stats: { intelligence: 4, force: 3, vitesse: 2, resistance: 4, energie: 2, combat: 2, magie: 3 },
    capacites: {
      principaux: ['Son rougail saucisse fait déposer les armes. Littéralement.'],
      secondaires: ['Nourrit une armée entière avec une seule marmite.', 'Désamorce les conflits autour d\'une table.'],
      techniques: ['Le Piment de la Paix : une cuillère, et la colère retombe.'],
      equipements: ['La marmite de sa grand-mère, en fonte, jamais lavée au savon.'],
      limitations: ['La recette n\'a jamais été écrite.', 'Refuse de cuisiner sans piment.'],
    },
    historique: "Sur Terre-974, des rois se sont agenouillés pour une assiette. Des guerres se sont arrêtées le temps d'un repas et ne sont jamais reprises.\n\nLa recette se transmet de bouche à oreille dans la famille Fujiwara depuis ███ générations. Plusieurs services secrets ont tenté de la voler. Aucun n'a réussi à la reproduire.\n\nIl cuisine pour qui il veut. Pour l'instant, il cuisine encore pour le Shaddapland.\n\nPendant le siège de Saint-Pierre, il a nourri les deux armées en même temps. La bataille ne s'est jamais terminée : tout le monde est rentré dormir.\n\nIl affirme que la recette tient en sept ingrédients. Personne n'en a jamais identifié plus de cinq.",
    relations: [
      { id: 'bayek', type: 'Amitié' },
      { id: 'yessiii', type: 'Amitié', note: 'Son meilleur client.' },
    ],
    tags: ['soutien', 'cuisine'],
    annotation: "Celui qui contrôle la marmite contrôle le monde. Je ne plaisante qu'à moitié.",
  },

  lacro: {
    nomCode: 'LE CARTOGRAPHE', nature: 'Humain', classe: 'Éclaireur', origine: 'Dimension Noire', specialisation: 'Navigation dimensionnelle', statut: 'Corruption nécessaire',
    stats: { intelligence: 5, force: 2, vitesse: 5, resistance: 3, energie: 4, combat: 3, magie: 5 },
    capacites: {
      principaux: ['Connaît des chemins entre les dimensions que personne d\'autre n\'a tracés.'],
      secondaires: ['Ne se perd jamais.', 'Sent une brèche dimensionnelle avant qu\'elle s\'ouvre.'],
      techniques: ['Le Raccourci : il plie deux points de l\'espace l\'un sur l\'autre.'],
      equipements: ['Des cartes encrées dans la Dimension Noire.'],
      limitations: ['Les cartes brûlent si quelqu\'un les copie.', 'Ne peut emmener que quatre personnes à la fois.'],
    },
    historique: "Lacro est entré dans la Dimension Noire pour y chercher quelqu'un. Il n'a jamais dit qui. Il en est ressorti seul, ██ jours plus tard, avec un carnet rempli de cartes.\n\nStephen Strange a demandé à les voir. Lacro a refusé.\n\nCertains chemins tracés dans ce carnet mènent à des endroits qui n'existent pas encore.\n\nSes cartes ne montrent pas des lieux mais des passages. Certaines pages changent pendant qu'on les regarde.\n\nIl porte toujours le carnet contre lui. La seule fois où on le lui a volé, le voleur a disparu entre deux portes. Le carnet est revenu seul.",
    relations: [
      { id: 'malcolm', type: 'Collaboration', note: 'Il l\'a guidé à travers la Dimension Noire.' },
    ],
    tags: ['dimension', 'eclaireur'],
    annotation: "J'ai besoin de ses chemins. Surtout de ceux qui n'existent pas encore.",
  },

  jade: {
    nomCode: 'LA PREMIÈRE', nature: 'Humaine', classe: 'Scientifique', origine: 'Génie', specialisation: 'Ingénierie urbaine', statut: 'Corruption nécessaire',
    stats: { intelligence: 'incommensurable', force: 1, vitesse: 2, resistance: 2, energie: 3, combat: 1, magie: 1 },
    capacites: {
      principaux: ['Ses équations ont bâti des cités entières.', 'Résout en une nuit ce que Reed Richards abandonne en un an.'],
      secondaires: ['Repère la faille d\'une structure en un regard.'],
      techniques: ['Calcul de charge : elle sait exactement ce qui va tomber, et quand.'],
      equipements: ['Un carnet. Un crayon. Pas de calculatrice.'],
      limitations: ['Aucune résistance physique.', 'Ne travaille jamais pour une cause qu\'elle juge stupide.'],
    },
    historique: "Sur Terre-1961, Reed Richards a publié un article pour corriger une de ses démonstrations. Il a dû le retirer une semaine plus tard : c'était elle qui avait raison.\n\nDepuis, il prend des notes quand elle parle. Les tours de sa ville tiennent grâce à des calculs que personne d'autre ne comprend entièrement.\n\nElle a refusé deux fois de travailler pour moi. La troisième proposition sera différente.\n\nElle a conçu un pont capable de se réparer seul après une incursion. Il a tenu trois fois. Les autres ponts de la ville sont tombés.\n\nOn dit qu'elle dort quatre heures par nuit, et qu'elle passe la cinquième à corriger les erreurs des autres.",
    relations: [
      { id: 'wassko', type: 'Rivalité' },
      { id: 'wolf', type: 'Collaboration', note: 'Il fournit le métal. Elle fournit les plans.' },
    ],
    tags: ['science', 'genie'],
    annotation: "Un esprit pareil ne doit pas rester du côté de l'ancien roi. Je refuse de le perdre.",
  },

  nawarma: {
    nomCode: 'PATIENT ZÉRO', nature: 'Mutant', classe: 'Leader', origine: 'Mutation', specialisation: 'Influence mutante', statut: 'Corruption nécessaire',
    stats: { intelligence: 6, force: 4, vitesse: 4, resistance: 6, energie: 6, combat: 5, magie: 2 },
    capacites: {
      principaux: ['Premier porteur connu du gène X.', 'Réveille le gène X dormant chez ceux qu\'il touche.'],
      secondaires: ['Toute une lignée mutante descend de lui et l\'écoute.'],
      techniques: ['L\'Éveil : il déclenche une mutation à distance, une seule fois par personne.'],
      equipements: [],
      limitations: ['Ne contrôle pas la forme que prend la mutation.'],
    },
    historique: "Avant Xavier, avant Magneto, le gène X s'est réveillé à Beyrouth. Nawarma avait ██ ans.\n\nTous les mutants de Terre-961 portent une trace de sa signature génétique. Ils l'appellent le Patient Zéro, sans ironie.\n\nIl a présidé le Sommet de Beyrouth. Les mutants de trois Terres y ont envoyé un représentant.\n\nChaque année, des milliers de mutants viennent à Beyrouth pour lui serrer la main. Certains découvrent leur pouvoir à ce moment-là.\n\nIl refuse le titre de roi. Il dit qu'un peuple n'a pas besoin de couronne, seulement de mémoire.",
    relations: [
      { id: 'yomsito', type: 'Alliance', note: 'Deux peuples mutants, une seule voix.' },
      { id: 'catlair', type: 'Protection', note: 'Il a tenté de le faire sortir de sa cachette.' },
    ],
    tags: ['mutant', 'leader'],
    annotation: "Le convaincre, c'est convaincre un peuple entier. Je commencerai par la tête.",
  },

  yessiii: {
    nomCode: 'LE MUR', nature: 'Altéré', classe: 'Colosse', origine: 'Rayons cosmiques', specialisation: 'Défense', statut: 'Corruption nécessaire',
    stats: { intelligence: 3, force: 7, vitesse: 3, resistance: 'incommensurable', energie: 1, combat: 6, magie: 1 },
    capacites: {
      principaux: ['Peau de pierre quasi indestructible.', 'Encaisse des coups capables de pulvériser une montagne.'],
      secondaires: ['Force colossale.'],
      techniques: ['Le Rempart : il plante ses pieds dans le sol, et plus rien ne passe.'],
      equipements: [],
      limitations: ['Lent.', 'Coule à pic dans l\'eau.'],
    },
    historique: "Sur Terre-241, la Chose n'est pas née à New York mais au Gabon. Les rayons cosmiques ont transformé Yessiii en roche vivante.\n\nIl a encaissé un coup de poing de Bayek sans reculer d'un centimètre. Bayek dit que c'est la seule fois où sa main a eu mal.\n\nIl ne garde rien. Il se tient là, et ça suffit.\n\nIl a porté un immeuble entier sur ses épaules pendant une heure, le temps d'évacuer les habitants. Il n'a jamais dit s'il avait eu mal.\n\nLes enfants de Libreville grimpent sur lui comme sur un rocher. Il les laisse faire.",
    relations: [
      { id: 'bayek', type: 'Respect mutuel' },
      { id: 'fujiwara', type: 'Amitié' },
    ],
    tags: ['defense', 'colosse'],
    annotation: "Un mur pareil devant mon trône, et plus personne ne passe.",
  },

  shadi: {
    nomCode: 'ERR0R', nature: 'C0RR0MPU', classe: '████', origine: 'Inconnue', specialisation: 'C0rrupt10n', statut: 'C0RRUPT1ON AU D3SSUS DE 3451%',
    stats: { intelligence: 'corrompu', force: 'corrompu', vitesse: '?', resistance: 'corrompu', energie: 'corrompu', combat: 'corrompu', magie: 'corrompu' },
    capacites: {
      principaux: ['C0RR0MPT TOUT CE QU\'IL T0UCHE.', '█████████'],
      secondaires: ['Les capteurs fondent à son approche.'],
      techniques: ['[DONNÉE ILLISIBLE]'],
      equipements: [],
      limitations: ['?', 'ERR0R'],
    },
    historique: "S̷u̷r̷ Terre-3451, les relevés explosent. Indice de corruption : 3451 %.\n\nTrois sondes envoyées. Trois sondes perdues. La quatrième est revenue. Elle n'a pas été rouverte.\n\nJe ne sais pas s'il est déjà corrompu ou s'il corrompt tout ce qu'il touche. ██████ ████ ███ ██████████. D0SS1ER 1LL1S1BLE.\n\nLes rares images récupérées montrent une silhouette qui ne projette pas d'ombre. Ou qui en projette trop.\n\nLes fichiers de cette section se réécrivent seuls. Chaque fois que je rouvre ce dossier, une phrase a changé. ████ ███ ████ █████ ████████.",
    relations: [
      { id: '4r1j0ng', type: 'Interférence', note: 'Les deux signaux se brouillent mutuellement.' },
    ],
    tags: ['corrompu', 'anomalie'],
    annotation: "Si je le corromps, je ne saurai jamais qui a corrompu qui.",
  },

  taobigz: {
    nomCode: 'LE SURVIVANT', nature: 'Humain', classe: 'Tacticien', origine: 'Royaume de l\'Entité', specialisation: 'Pièges et évasion', statut: 'Corruption nécessaire',
    stats: { intelligence: 5, force: 3, vitesse: 5, resistance: 6, energie: 2, combat: 4, magie: 2 },
    capacites: {
      principaux: ['Connaît chaque piège de l\'Entité.', 'A tenu les deux rôles : chasseur et proie.'],
      secondaires: ['Repère une issue dans n\'importe quel lieu clos.'],
      techniques: ['Le Dernier Générateur : il garde toujours une sortie de secours en réserve.'],
      equipements: ['Une trousse de soins rafistolée. Une lampe.'],
      limitations: ["Marqué par l'Entité : elle peut le rappeler à tout moment."],
    },
    historique: "Sur Terre-2016, l'Entité enferme les âmes dans des épreuves sans fin. TaoBigz y a été envoyé ███ fois. Il en est ressorti chaque fois.\n\nIl a été survivant. Il a été tueur. Il connaît le brouillard par cœur.\n\nIl a rencontré Bisaac de l'autre côté. Ils sont sortis ensemble.\n\nIl reconnaît le bruit d'un générateur à l'autre bout d'une carte. Il sait combien de secondes il reste avant chaque piège.\n\nLes tueurs de l'Entité le connaissent par son nom. Certains changent de chemin quand ils le voient.",
    relations: [
      { id: 'bisaac', type: 'Respect mutuel', note: 'Ils ont échappé ensemble au brouillard.' },
    ],
    tags: ['survie', 'pieges'],
    annotation: "Il ne tombera jamais dans mes pièges. Alors il les posera avec moi.",
  },

  wolf: {
    nomCode: 'LE RECELEUR', nature: 'Humain', classe: 'Contrebandier', origine: 'Marché noir', specialisation: 'Trafic de vibranium', statut: 'Corruption nécessaire',
    stats: { intelligence: 5, force: 3, vitesse: 4, resistance: 3, energie: 1, combat: 4, magie: 1 },
    capacites: {
      principaux: ['Tout le vibranium de Downtown passe par ses mains.'],
      secondaires: ['Un réseau de revendeurs dans chaque quartier.', 'Personne ne sait d\'où vient son métal.'],
      techniques: ['La Filière : une livraison, nulle part, en moins d\'une heure.'],
      equipements: ['Des gants doublés de vibranium.'],
      limitations: ['Recherché par le Wakanda.', 'Ne livre jamais à crédit.'],
    },
    historique: "Sur Terre-1210, le Wakanda a perdu le contrôle de son métal. Wolf a été le premier à comprendre ce que ça voulait dire.\n\nIl revend le vibranium rue par rue, au gramme. Le Dora Milaje a mis sa tête à prix : ██████ unités.\n\nIl a fourni Jade et Foxeyssy. Il ne fait pas de politique. Il fait des affaires.\n\nIl ne garde jamais la marchandise plus d'une nuit. Le métal tourne, l'argent aussi.\n\nOn le croise dans les sous-sols de Downtown, entouré de caisses sans étiquette. Il salue tout le monde. Il ne serre la main de personne.",
    relations: [
      { id: 'jade', type: 'Collaboration' },
      { id: 'foxeyssy', type: 'Client' },
      { id: 'skull', type: 'Méfiance', note: 'L\'adamantium est un concurrent.' },
    ],
    tags: ['vibranium', 'contrebande'],
    annotation: "Avec lui, mon armure n'aura plus aucune limite. Il me fera un prix.",
  },

  yomsito: {
    nomCode: 'LA VOIX', nature: 'Mutant', classe: 'Diplomate', origine: 'Mutation', specialisation: 'Représentation mutante', statut: 'Corruption nécessaire',
    stats: { intelligence: 5, force: 2, vitesse: 3, resistance: 3, energie: 5, combat: 2, magie: 2 },
    capacites: {
      principaux: ['Sa voix porte jusqu\'au dernier rang d\'une foule.', 'Quand il parle, l\'île entière se lève.'],
      secondaires: ['Apaise ou enflamme une foule à volonté.'],
      techniques: ['L\'Appel : un discours, et chaque mutant de l\'île répond présent.'],
      equipements: ['Un micro. Il n\'en a pas besoin.'],
      limitations: ['Son pouvoir ne fonctionne pas sur quelqu\'un qui ne l\'écoute pas.'],
    },
    historique: "Sur Terre-972, les mutants de Martinique ne se cachent pas. Ils ont élu un représentant. C'est Yomsito.\n\nAu Sommet de Beyrouth, il a pris la parole après Nawarma. La salle s'est levée avant la fin de sa première phrase.\n\nSadek, lui, est resté assis.\n\nQuand un ouragan a frappé l'île, il a parlé une seule fois à la radio. Toute la population a été évacuée en une heure, sans panique.\n\nLes gouvernements de la région le consultent avant de prendre une décision sur les mutants. Ils n'osent pas faire autrement.",
    relations: [
      { id: 'nawarma', type: 'Alliance' },
      { id: 'sadek', type: 'Rivalité', note: 'Deux voix. Une salle.' },
    ],
    tags: ['mutant', 'voix'],
    annotation: "Qu'il parle pour moi, et les Caraïbes suivront.",
  },

  zakenemaru: {
    nomCode: 'LE BENJAMIN', nature: 'Élémentaire', classe: 'Doyen', origine: 'Héritage élémentaire', specialisation: 'Hydrokinésie', statut: 'Corruption nécessaire',
    stats: { intelligence: 6, force: 4, vitesse: 5, resistance: 5, energie: 7, combat: 5, magie: 6 },
    capacites: {
      principaux: ["Commande l'eau sous toutes ses formes."],
      secondaires: ['Les rivières se taisent quand il passe.', 'Respire sous l\'eau.'],
      techniques: ['Le Silence des Eaux : il immobilise tout liquide dans un rayon de cent mètres.'],
      equipements: [],
      limitations: ['Le plus jeune des trois Doyens. Les deux autres ont le dernier mot.'],
    },
    historique: "Sur Terre-0333, trois Doyens gardent les éléments. Zakenemaru est le benjamin. Le plus calme. Les anciens disent : le plus dangereux.\n\nIl ne s'est jamais emporté en public. La seule fois où quelqu'un l'a vu en colère, un fleuve a ███████████.\n\nLes trois Doyens ne se séparent jamais. Ce qu'on demande à l'un, on le demande aux trois.\n\nIl passe ses journées au bord du lac du temple, sans bouger. Les poissons viennent se poser contre ses pieds.\n\nOn dit que la pluie s'arrête quand il réfléchit. Sur Terre-0333, les paysans prient pour qu'il ne réfléchisse pas trop longtemps.",
    relations: [
      { id: 'mickysh', type: 'Fraternité' },
      { id: 'oka', type: 'Fraternité' },
      { id: 'jeddzeh-remi', type: 'Rivalité', note: 'Deux maîtres de l\'eau. La mer n\'a pas choisi.' },
    ],
    tags: ['doyen', 'eau', 'element'],
    annotation: "Le plus jeune est souvent le plus facile à convaincre. C'est par lui que je commencerai.",
  },

  'kaiser-mbe': {
    nomCode: 'OMEGA', nature: 'Mutant', classe: 'Observateur', origine: 'Mutation', specialisation: 'Clairvoyance', statut: 'Corruption nécessaire',
    stats: { intelligence: 7, force: 2, vitesse: 4, resistance: 3, energie: 7, combat: 3, magie: 5 },
    capacites: {
      principaux: ['Champ de vision de niveau OMEGA : passé, présent, et ce qui vient.'],
      secondaires: ['Aucun mouvement ne lui échappe dans un rayon de plusieurs kilomètres.'],
      techniques: ['La Ligne : il annonce une trajectoire avant qu\'elle existe.'],
      equipements: [],
      limitations: ['Ne voit rien de ce qui concerne UK0.', 'Les visions de l\'avenir lui coûtent le sommeil.'],
    },
    historique: "Sur Terre-Ω, Kaiser_MBE a vu l'incursion de Terre-001 trois jours avant qu'elle ait lieu. Il a prévenu tout le monde. Personne ne l'a cru.\n\nIl guide les tirs de BennyUF à des kilomètres de distance.\n\nIl y a un seul endroit qu'il ne parvient pas à regarder. Quand il essaie, il ne voit que ███.\n\nIl parle souvent au passé de choses qui ne sont pas encore arrivées. Ceux qui l'écoutent ont appris à prendre des notes.\n\nIl a annoncé la date de sa propre mort. Il refuse de dire laquelle.",
    relations: [
      { id: 'bennyuf', type: 'Collaboration', note: 'Il voit. L\'autre tire.' },
      { id: 'uk0', type: 'Angle mort' },
    ],
    tags: ['vision', 'renseignement'],
    annotation: "S'il est avec moi, personne ne me surprendra jamais. Pas même le faux roi.",
  },

  skull: {
    nomCode: 'LA BATTE', nature: 'Humain', classe: 'Combattant', origine: 'Rue', specialisation: 'Frappe lourde', statut: 'Corruption nécessaire',
    stats: { intelligence: 3, force: 7, vitesse: 5, resistance: 6, energie: 1, combat: 7, magie: 1 },
    capacites: {
      principaux: ['Brise des boucliers réputés indestructibles.'],
      secondaires: ['Ne recule jamais.', 'Caracas tremble encore à son nom.'],
      techniques: ['Le Home Run : un seul coup, plein élan.'],
      equipements: ['La première batte en adamantium jamais forgée.'],
      limitations: ['Sans sa batte, il n\'est qu\'un bagarreur.'],
    },
    historique: "Sur Terre-58, l'adamantium n'a pas servi à fabriquer des griffes. Le premier lingot a été taillé en batte, et c'est _Skull qui l'a gardée.\n\nIl a brisé ██ boucliers que leurs propriétaires disaient indestructibles. Il garde un éclat de chacun.\n\nIl ne parle pas beaucoup. Il n'en a pas besoin.\n\nChaque éclat de bouclier est accroché au mur de son garage, avec le nom de son ancien propriétaire. Il reste de la place.\n\nLes gangs de Caracas ont signé une trêve le jour où il est sorti dans la rue avec sa batte. Elle tient toujours.",
    relations: [
      { id: 'bayek', type: 'Rivalité', note: 'Un poing contre une batte. La question n\'est pas réglée.' },
      { id: 'bennyuf', type: 'Respect mutuel' },
    ],
    tags: ['corps-a-corps', 'adamantium'],
    annotation: "Une batte. De l'adamantium. Aucun regret. Il me faut ce genre d'argument.",
  },

  bennyuf: {
    nomCode: 'VISÉE ABSOLUE', nature: 'Humain', classe: 'Tireur', origine: 'Entraînement', specialisation: 'Précision', statut: 'Corruption nécessaire',
    stats: { intelligence: 5, force: 3, vitesse: 6, resistance: 3, energie: 1, combat: 7, magie: 1 },
    capacites: {
      principaux: ['Ne manque jamais sa cible. Flèche, balle ou pièce lancée.'],
      secondaires: ['Calcule le vent, la distance et le mouvement sans y penser.'],
      techniques: ['Le Tir Impossible : il touche une cible qu\'il ne voit pas, si quelqu\'un la voit pour lui.'],
      equipements: ['Un arc, un fusil, une poignée de pièces.'],
      limitations: ['Inutile au corps à corps.'],
    },
    historique: "Sur Terre-180, Hawkeye a raccroché son arc le jour où BennyUF a touché une pièce lancée à ███ mètres, de dos.\n\nAvec Kaiser_MBE comme observateur, il atteint des cibles situées de l'autre côté d'une ville.\n\nIl n'a jamais raté. Il dit qu'il ne sait pas ce que ça fait.\n\nIl s'entraîne en tirant sur des gouttes de pluie. Il ne compte que celles qu'il coupe en deux.\n\nLe dernier arc de Hawkeye est accroché chez lui. Hawkeye le lui a offert le jour de sa retraite, sans un mot.",
    relations: [
      { id: 'kaiser-mbe', type: 'Collaboration' },
      { id: 'skull', type: 'Respect mutuel' },
    ],
    tags: ['distance', 'tireur'],
    annotation: "Un tireur comme lui sur mes remparts, et le siège est fini avant d'avoir commencé.",
  },

  bisaac: {
    nomCode: 'SEPT FOIS', nature: 'Mutant', classe: 'Explorateur', origine: 'Mutation', specialisation: 'Chance et survie', statut: 'Corruption nécessaire',
    stats: { intelligence: 5, force: 3, vitesse: 4, resistance: 5, energie: 3, combat: 4, magie: 4 },
    capacites: {
      principaux: ['Premier mutant à avoir accompli sept Dead Gods.', 'Aucune malédiction ne tient sur lui.'],
      secondaires: ['Aucun donjon ne lui résiste.', 'Trouve toujours l\'objet qu\'il lui faut.'],
      techniques: ['La Huitième Tentative : il recommence là où il est tombé.'],
      equipements: ['Une collection d\'objets qu\'il refuse de décrire.'],
      limitations: ['Sa chance est réelle. Elle n\'est pas illimitée.'],
    },
    historique: "Sur Terre-777, sept fois Bisaac a affronté la mort. Sept fois elle a perdu.\n\nIl a été aspiré dans le royaume de l'Entité au cours d'une incursion. Il y a trouvé TaoBigz. Ils en sont sortis ensemble.\n\nAkumae dit que son nom n'apparaît sur aucune liste, de l'autre côté. Ça l'inquiète.\n\nChaque Dead God l'a laissé avec une cicatrice différente. Il les numérote.\n\nIl affirme qu'il existe un huitième donjon, plus profond que les autres. Il dit qu'il l'a déjà vu. Il dit qu'il y retournera.",
    relations: [
      { id: 'taobigz', type: 'Respect mutuel' },
      { id: 'akumae', type: 'Méfiance' },
    ],
    tags: ['chance', 'survie', 'mutant'],
    annotation: "Je veux sa chance. Ou au moins qu'elle cesse de jouer contre moi.",
  },

  catlair: {
    nomCode: 'LA FALAISE', nature: 'Mutant', classe: 'Inclassable', origine: 'Mutation', specialisation: '████████', statut: 'Corruption nécessaire',
    stats: { intelligence: 4, force: '?', vitesse: 4, resistance: 5, energie: 'classifié', combat: 4, magie: 2 },
    capacites: {
      principaux: ['██████████████████'],
      secondaires: ['Se fond dans le brouillard des côtes bretonnes.'],
      techniques: ['[CLASSIFIÉ]'],
      equipements: [],
      limitations: ['Refuse tout contact avec les autorités.', 'Son pouvoir se déclenche quand il ███████.'],
    },
    historique: "Sur Terre-29, un mutant trop dangereux s'est réfugié entre les falaises bretonnes. Les autorités ont arrêté de le chercher après l'incident de ██████████.\n\nNawarma a tenté de le faire sortir de sa cachette pour le Sommet de Beyrouth. Il est venu. Il est reparti avant la fin.\n\nMoi, je sais où il se trouve.\n\nLes pêcheurs de la côte parlent d'une lumière qui apparaît au sommet des falaises les nuits de tempête. Aucun n'est jamais monté voir.\n\nLes seuls rapports officiels s'arrêtent tous à la même date. Les pages suivantes ont été arrachées.",
    relations: [
      { id: 'nawarma', type: 'Méfiance', note: 'On ne le protège pas. On le surveille.' },
    ],
    tags: ['mutant', 'danger'],
    annotation: "Reste à le convaincre que le monde a besoin de lui. À mes côtés.",
  },

  foxeyssy: {
    nomCode: 'LE FONDATEUR', nature: 'Humain', classe: 'Stratège', origine: 'Militaire', specialisation: "Coups d'État", statut: 'Corruption nécessaire',
    stats: { intelligence: 6, force: 2, vitesse: 4, resistance: 3, energie: 1, combat: 4, magie: 1 },
    capacites: {
      principaux: ['A fondé Overwatch. Pas pour sauver le monde.', 'Chaque mission est un coup d\'État.'],
      secondaires: ['Planifie une prise de pouvoir en moins d\'une nuit.'],
      techniques: ['Le Rideau : couper une capitale du monde extérieur, puis frapper.'],
      equipements: ['Le réseau Overwatch. Une liste de gouvernements tombés.'],
      limitations: ['Ne sait pas garder le pouvoir. Seulement le prendre.'],
    },
    historique: "Sur Terre-0076, Overwatch n'est pas une équipe de héros. C'est le groupe fondé par Foxeyssy, et chacune de ses missions renverse un gouvernement.\n\nL'Opération Rideau de fer a fait tomber ███ capitales en une seule nuit. HoteruXIII y a joué le premier rôle. Wolf a fourni le métal.\n\nIl ne garde jamais le pouvoir. Il passe au suivant.\n\nIl dessine ses plans à la main, sur du papier qu'il brûle ensuite. Aucun de ses coups n'a laissé de trace écrite.\n\nPlusieurs gouvernements ont tenté de le recruter. Il a renversé deux d'entre eux pour leur répondre.",
    relations: [
      { id: 'hoteruxiii', type: 'Collaboration' },
      { id: 'wolf', type: 'Fournisseur' },
    ],
    tags: ['strategie', 'coup-d-etat'],
    annotation: "Il sait renverser des gouvernements. Il saura m'aider à renverser un roi.",
  },

  'jeddzeh-remi': {
    nomCode: 'LE TRAITÉ', nature: 'Mutant', classe: 'Élémentaire', origine: 'Mutation', specialisation: 'Contrôle marin', statut: 'Corruption nécessaire',
    stats: { intelligence: 5, force: 6, vitesse: 5, resistance: 6, energie: 7, combat: 5, magie: 3 },
    capacites: {
      principaux: ["Contrôle l'eau et tous les animaux marins."],
      secondaires: ['Coule des flottes sans lever la main.'],
      techniques: ['La Marée Montante : la mer avance jusqu\'où il le décide.'],
      equipements: ['Le traité de paix signé par Namor.'],
      limitations: ['Son pouvoir faiblit loin de la côte.'],
    },
    historique: "Sur Terre-0071, Namor a déclaré la guerre à la surface. Jeddzeh lui a retiré ses armées : les animaux marins ont changé de camp en une nuit.\n\nNamor a signé un traité de paix. C'est le seul document qu'il ait jamais signé.\n\nQuand Zakenemaru a voulu calmer la mer de Terre-0071, Jeddzeh l'a pris comme une provocation.\n\nLes baleines de Terre-0071 chantent son nom. Les marins l'entendent la nuit, à travers la coque.\n\nIl vit sur une île qui n'apparaît sur aucune carte. La mer décide qui a le droit d'y accoster.",
    relations: [
      { id: 'zakenemaru', type: 'Rivalité' },
    ],
    tags: ['eau', 'mer', 'mutant'],
    annotation: "Mes ennemis ne fuiront pas par la mer.",
  },

  malcolm: {
    nomCode: "L'ÉLÈVE", nature: 'Humain', classe: 'Mage', origine: 'Magie du Chaos', specialisation: 'Altération de la réalité', statut: 'Corruption nécessaire',
    stats: { intelligence: 7, force: 2, vitesse: 4, resistance: 4, energie: 7, combat: 3, magie: 'incommensurable' },
    capacites: {
      principaux: ['Réécrit la réalité d\'un geste, sans en payer le prix.'],
      secondaires: ['Formé par Wanda Maximoff, qui n\'a jamais eu d\'autre élève.', 'Lit les grimoires dans toutes les langues.'],
      techniques: ['L\'Hexagramme : il enferme un lieu dans une réalité de son choix.'],
      equipements: ['Un fragment du Darkhold, qu\'il dit ne jamais lire.'],
      limitations: ['Sa magie ne fonctionne pas sur les êtres qu\'il ne comprend pas.'],
    },
    historique: "Sur Terre-229, Wanda Maximoff n'a pris qu'un seul élève : un sorcier béninois nommé Malcolm. Il a dépassé son maître en ███ ans.\n\nIl a traversé la Dimension Noire guidé par Lacro, pour y chercher un sort que personne n'avait lu depuis des siècles. Il l'a trouvé.\n\nIl ne dit jamais ce qu'il a fait de ce sort.\n\nIl a appris la magie dans les marchés de Cotonou bien avant de rencontrer Wanda. C'est lui qui lui a appris certains sorts, et pas l'inverse.\n\nIl porte un collier de perles qui change de couleur selon la réalité dans laquelle il se trouve.",
    relations: [
      { id: 'lacro', type: 'Collaboration' },
      { id: 'wassko', type: 'Rivalité' },
    ],
    tags: ['magie', 'realite'],
    annotation: "La magie qui manque à mon armure, c'est lui.",
  },

  mickysh: {
    nomCode: "L'AÎNÉ", nature: 'Élémentaire', classe: 'Doyen', origine: 'Héritage élémentaire', specialisation: 'Électrokinésie', statut: 'Corruption nécessaire',
    stats: { intelligence: 5, force: 5, vitesse: 7, resistance: 5, energie: 7, combat: 6, magie: 6 },
    capacites: {
      principaux: ['La foudre dans les veines.', 'Fend le ciel en deux quand il s\'énerve.'],
      secondaires: ['Se déplace à la vitesse de l\'éclair sur de courtes distances.'],
      techniques: ['Le Jugement : un seul éclair, une seule cible.'],
      equipements: [],
      limitations: ['Colérique.', 'Son pouvoir s\'épuise par temps sec.'],
    },
    historique: "Sur Terre-0333, MickySH est le plus ancien des trois Doyens. Quand il parle, les deux autres l'écoutent.\n\nLe Conseil des Trois Doyens ne se réunit qu'à son appel. La dernière fois, l'orage a duré ███ jours.\n\nIl n'a jamais quitté Terre-0333 sans ses deux frères.\n\nLes deux autres Doyens l'appellent simplement « le Grand ». Il ne s'est jamais plaint de ce surnom.\n\nQuand il dort, des éclairs silencieux traversent le ciel au-dessus du temple. Les paysans disent qu'il rêve.",
    relations: [
      { id: 'zakenemaru', type: 'Fraternité' },
      { id: 'oka', type: 'Fraternité' },
    ],
    tags: ['doyen', 'foudre', 'element'],
    annotation: "Le convaincre, c'est gagner les trois.",
  },

  moonstoness: {
    nomCode: "L'ÉLUE DE KHONSHU", nature: 'Humaine', classe: 'Justicière', origine: 'Divine', specialisation: 'Combat nocturne', statut: 'Corruption nécessaire',
    stats: { intelligence: 5, force: 6, vitesse: 6, resistance: 6, energie: 5, combat: 7, magie: 6 },
    capacites: {
      principaux: ['Choisie par Khonshu, le dieu de la lune.', 'Frappe ceux qui marchent la nuit.'],
      secondaires: ['Sa force augmente avec la pleine lune.', 'Invisible dans l\'obscurité totale.'],
      techniques: ['Le Croissant : une lame d\'argent lancée qui revient toujours.'],
      equipements: ['Une cape blanche. Des croissants d\'argent.'],
      limitations: ['Affaiblie en plein jour.', 'Khonshu peut lui retirer ses pouvoirs à tout moment.'],
    },
    historique: "Sur Terre-2828, Khonshu a délaissé Marc Spector pour une nouvelle élue. Personne ne sait pourquoi. Elle non plus.\n\nElle a mené la traque de Nuit sans lune aux côtés de Leïman. NiRM a fait sauter la moitié du quartier. Elle ne lui a pas pardonné.\n\nLa nuit lui appartient. Elle ne la partage avec personne.\n\nElle ne parle jamais de Marc Spector. Lui ne parle jamais d'elle. Khonshu parle aux deux.\n\nChaque nuit de pleine lune, la ville éteint ses lumières. Les criminels restent chez eux.",
    relations: [
      { id: 'leiman', type: 'Collaboration' },
      { id: 'nirm', type: 'Rancune' },
      { id: 'akumae', type: 'Méfiance' },
    ],
    tags: ['nuit', 'divin'],
    annotation: "Mon coup d'État se fera dans l'ombre. J'ai besoin de la nuit.",
  },

  nirm: {
    nomCode: 'DÉTONATEUR', nature: 'Altéré', classe: 'Démolisseur', origine: 'Morsure', specialisation: 'Explosifs biologiques', statut: 'Corruption nécessaire',
    stats: { intelligence: 3, force: 5, vitesse: 7, resistance: 4, energie: 7, combat: 5, magie: 1 },
    capacites: {
      principaux: ['Chaque toile est une charge explosive.', 'Chaque saut est un détonateur.'],
      secondaires: ['Agilité et réflexes d\'araignée.'],
      techniques: ['La Toile Rouge : un filet entier qui explose en chaîne.'],
      equipements: [],
      limitations: ['Ne contrôle pas toujours la puissance de ses charges.', 'Personne ne veut être à côté de lui.'],
    },
    historique: "Sur Terre-0451, l'araignée qui a mordu NiRM n'était pas radioactive. Elle était explosive.\n\nLors de la traque de Nuit sans lune, il a fait tomber ███ immeubles pour arrêter un seul suspect. Le suspect s'en est sorti.\n\nIl s'excuse beaucoup. Ça n'aide pas.\n\nIl a tenté de rejoindre plusieurs équipes de héros. Chaque entretien s'est terminé par une évacuation.\n\nIl vit seul, dans un entrepôt blindé, au milieu de toiles qu'il n'ose pas toucher.",
    relations: [
      { id: 'moonstoness', type: 'Rancune', note: 'Elle ne lui adresse plus la parole.' },
      { id: 'leiman', type: 'Méfiance' },
    ],
    tags: ['explosif', 'araignee'],
    annotation: "Personne ne veut être à côté de lui. Moi, si. De loin.",
  },

  oka: {
    nomCode: 'LE CADET', nature: 'Élémentaire', classe: 'Doyen', origine: 'Héritage élémentaire', specialisation: 'Pyrokinésie', statut: 'Corruption nécessaire',
    stats: { intelligence: 3, force: 6, vitesse: 5, resistance: 5, energie: 7, combat: 6, magie: 5 },
    capacites: {
      principaux: ['Commande le feu.', 'Ne réfléchit pas : il embrase.'],
      secondaires: ['Insensible à la chaleur.'],
      techniques: ['La Cendre : il brûle une zone entière, puis éteint tout d\'un geste.'],
      equipements: [],
      limitations: ['Impulsif.', 'Zakenemaru peut l\'éteindre.'],
    },
    historique: "Sur Terre-0333, Oka est le cadet des trois Doyens. Il commande le feu.\n\nAu Conseil des Trois Doyens, il a mis le feu à la salle avant la fin du premier tour de parole. Zakenemaru l'a éteint. MickySH a repris là où il s'était arrêté.\n\nIl ne se bat jamais sans ses frères.\n\nIl a appris à contrôler le feu en brûlant la moitié du temple à six ans. MickySH a reconstruit le temple. Zakenemaru a éteint l'incendie. Oka a recommencé le lendemain.\n\nIl dit qu'il n'a jamais eu froid de sa vie.",
    relations: [
      { id: 'mickysh', type: 'Fraternité' },
      { id: 'zakenemaru', type: 'Fraternité' },
    ],
    tags: ['doyen', 'feu', 'element'],
    annotation: "Placé au bon endroit, il réduira en cendres ce qu'il reste du vieux royaume.",
  },

  leiman: {
    nomCode: 'LE BOURREAU', nature: 'Humain', classe: 'Exécuteur', origine: 'Héros déchu', specialisation: 'Sentences', statut: 'Corruption nécessaire',
    stats: { intelligence: 5, force: 6, vitesse: 5, resistance: 7, energie: 6, combat: 7, magie: 5 },
    capacites: {
      principaux: ['A tué Hydaelyn de ses propres mains.', 'Distribue les timeouts comme des sentences.'],
      secondaires: ['Plus de cent sentences à son actif.'],
      techniques: ['Le Marteau : une sentence, sans appel.'],
      equipements: ['Le marteau.'],
      limitations: ['Ne gracie jamais.'],
    },
    historique: "Sur Terre-14, le Héros de la Lumière est tombé. Leïman a tué Hydaelyn. Puis il a pris le marteau.\n\nDepuis, il rend des sentences. Plus de cent. Aucune n'a été contestée, ou du moins personne ne l'a fait à voix haute.\n\nIl a participé à la traque de Nuit sans lune. C'est lui qui a prononcé la sentence finale.\n\nIl tient un registre de toutes ses sentences, écrit à la main. Le registre ne contient aucune rature.\n\nOn raconte qu'un seul condamné a osé faire appel. Le marteau est retombé une seconde fois.",
    relations: [
      { id: 'moonstoness', type: 'Collaboration' },
      { id: 'nirm', type: 'Méfiance' },
    ],
    tags: ['sentence', 'executeur'],
    annotation: "Un bourreau aussi efficace doit travailler pour moi.",
  },

  '4r1j0ng': {
    nomCode: '▒▒▒▒▒▒', nature: '?', classe: '▒▒▒', origine: '[DONNÉES CORROMPUES]', specialisation: '?', statut: 'SUJET INSTABLE · NE PAS APPROCHER',
    stats: { intelligence: '?', force: '?', vitesse: '?', resistance: '?', energie: '?', combat: 'inconnu', magie: '?' },
    capacites: {
      principaux: ['?'],
      secondaires: [],
      techniques: [],
      equipements: [],
      limitations: ['Chaque tentative d\'analyse fait planter le terminal.'],
    },
    historique: "Terre-[DONNÉES CORROMPUES].\n\nAnalyse n° 1 : interrompue. Analyse n° 2 : interrompue. Analyse n° 3 : ████████████████████.\n\nNe pas approcher. Ne pas tenter de le corrompre. Ne pas tenter de le comprendre.\n\nLe dernier fragment récupéré contient une seule phrase, répétée sur des centaines de lignes : ████ ██ ███ ████████.\n\nLe terminal a redémarré seul trois fois pendant la rédaction de ce dossier.",
    relations: [
      { id: 'shadi', type: 'Interférence' },
    ],
    tags: ['anomalie', 'instable'],
    annotation: "S̶U̶J̶E̶T̶ ̶I̶N̶S̶T̶A̶B̶L̶E̶. Je n'écrirai rien de plus.",
  },

  hoteruxiii: {
    nomCode: 'TREIZE VISAGES', nature: 'Métamorphe', classe: 'Espion', origine: 'Mutation', specialisation: 'Infiltration', statut: 'Corruption nécessaire',
    stats: { intelligence: 5, force: 3, vitesse: 4, resistance: 3, energie: 3, combat: 3, magie: 2 },
    capacites: {
      principaux: ['Devient qui il veut : homme, femme, ennemi.'],
      secondaires: ['Imite la voix et les habitudes de sa cible après quelques minutes.'],
      techniques: ['Le Treizième Visage : celui qu\'il ne montre jamais.'],
      equipements: [],
      limitations: ['Ne peut pas copier ce qu\'il n\'a jamais vu.'],
    },
    historique: "Sur Terre-1313, Spider-Man ne s'est jamais relevé. Personne ne sait ce que HoteruXIII y a fait, ni sous quel visage.\n\nPendant l'Opération Rideau de fer, il a pris la place de ███ chefs d'État dans la même nuit. Les gardes du corps n'ont rien remarqué.\n\nPersonne ne connaît son vrai visage. Il dit qu'il ne s'en souvient plus.\n\nOn dit qu'il garde treize masques dans une valise. Douze correspondent à des personnes réelles. Le treizième est vide.\n\nIl a assisté à son propre enterrement sous les traits d'un autre. Il a trouvé la cérémonie trop courte.",
    relations: [
      { id: 'foxeyssy', type: 'Collaboration' },
    ],
    tags: ['espion', 'infiltration'],
    annotation: "Un espion qui peut devenir n'importe qui. Même moi. Je garderai un œil sur lui.",
  },

  sadek: {
    nomCode: 'LE SILENCE', nature: 'Inhumain', classe: 'Artiste', origine: 'Brumes terrigènes', specialisation: 'Voix destructrice', statut: 'Corruption nécessaire',
    stats: { intelligence: 4, force: 3, vitesse: 3, resistance: 5, energie: 'incommensurable', combat: 3, magie: 1 },
    capacites: {
      principaux: ['Un murmure suffit à raser un quartier.'],
      secondaires: ['Communique par gestes. Il ne parle plus.'],
      techniques: ['[N\'A JAMAIS ÉTÉ UTILISÉE EN PUBLIC]'],
      equipements: ['Un micro, rangé dans un étui. Jamais ressorti.'],
      limitations: ['Ne peut pas parler sans détruire.'],
    },
    historique: "Sur Terre-0093, Sadek était une star du rap. Les brumes terrigènes l'ont transformé pendant un concert. Le dernier couplet a ███████████.\n\nIl s'est tu depuis. Au Sommet de Beyrouth, il est resté assis pendant le discours de Yomsito. Il n'a rien eu besoin de dire.\n\nIl garde son micro dans un étui fermé.\n\nSes anciens fans organisent encore des écoutes de ses albums, en silence, une fois par an.\n\nIl écrit toujours des textes, sur des carnets qu'il ne montre à personne. Une seule page a fuité. Elle a fait trembler les vitres de l'éditeur.",
    relations: [
      { id: 'yomsito', type: 'Rivalité' },
    ],
    tags: ['inhumain', 'voix'],
    annotation: "Je veux être là le jour où il reprendra le micro.",
  },

  uk0: {
    nomCode: '/!\\ CLASSIFIÉ', nature: 'classifié', classe: 'classifié', origine: 'Terre-████', specialisation: 'classifié', statut: '/!\\ TERREUR MAXIMALE · APPELEZ DES RENFORTS /!\\',
    stats: { intelligence: 'incommensurable', force: 'incommensurable', vitesse: 'classifié', resistance: 'incommensurable', energie: 'incommensurable', combat: 'classifié', magie: 'classifié' },
    capacites: {
      principaux: ['███████████████████████'],
      secondaires: ['████████████'],
      techniques: ['[CLASSIFIÉ]'],
      equipements: ['[CLASSIFIÉ]'],
      limitations: ['Aucune connue.'],
    },
    historique: "Terre-████. Aucune donnée fiable. Chaque tentative d'observation a mal fini.\n\nKaiser_MBE ne parvient pas à le voir. Les sondes envoyées ne sont jamais revenues. Lors de l'incursion de Terre-001, ██████████████████████████.\n\nJe déteste l'admettre, mais pour celui-là, j'aurai besoin de Reed Richards.\n\nLes rares survivants des tentatives d'observation refusent d'en parler. L'un d'eux a seulement dit : ███ ██████ ███.\n\nLe dossier a été ouvert vingt-deux fois. Il a été refermé vingt-deux fois avant la fin de la lecture.",
    relations: [
      { id: 'kaiser-mbe', type: 'Hors de portée' },
    ],
    tags: ['classifie', 'menace'],
    annotation: "Même moi, je n'irai pas seul. Et même à deux, ça ne suffira peut-être pas.",
  },
};
