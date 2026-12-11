// ================================================================
//  PHASE II — PARAMÈTRES (jamais envoyés tels quels au navigateur)
// ================================================================
const PROD = process.env.VERCEL_ENV === 'production';

module.exports = {
  // Interrupteur général de la phase. En production : rester à false tant que tout n'est pas prêt.
  actif: !PROD,

  // Commande secrète (post-it du live). Valeur TEMPORAIRE à remplacer.
  // Majuscules, accents et espaces autour ignorés.
  commande: { mots: ['/Archive'], actif: true },

  // Transmission vidéo prioritaire
  transmission: {
    src: 'tx-13ccba0e111e.mp4',   // vidéo « 3 Opérations » (64 s, ré-encodée pour le web)
    dureeMin: 58,   // secondes minimales entre le lancement et la fin (vidéo de 64 s, marge pour le chargement)
  },

  // Commandement tactique : déverrouillage du fragment II
  escouades: {
    actif: !PROD,       // en production : true seulement quand les vraies missions sont configurées
    fragment: 'II',
    archive: 'phase3',  // archive (contenu.js) ouverte en même temps que le fragment II
    // retour affiché au joueur après « Authentifier »
    retour: { conditions: true, accepte: true, progression: true },
    essaisParMinute: 20,   // par adresse IP (plusieurs joueurs peuvent partager une IP)
    delaiEssai: 5,         // secondes minimales entre deux authentifications d'un même joueur (contrôlé côté serveur)
  },

  // Données de démonstration : uniquement hors production
  demo: false,  // données définitives en place : la démo n'est plus chargée
};
