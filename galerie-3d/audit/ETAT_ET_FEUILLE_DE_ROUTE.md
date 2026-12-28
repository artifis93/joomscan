# État du logiciel et feuille de route — 25/12/2026

Réponse point par point à la mission « Audit technique et professionnalisation ». Les détails
sont dans les autres documents du dossier `audit/`.

## 1. Où en est chaque demande

| Demande | État | Où le voir |
|---|---|---|
| Audit, cartographie, dépendances, doublons | Fait, cartographie refaite le 25/12/2026 | AUDIT_TECHNIQUE, CARTOGRAPHIE_FONCTIONS, DETECTION_DOUBLONS, AUDIT_BABYLON |
| Fonctions inutilisées | Aucune : 795 noms globaux, tous lus ailleurs qu'à leur définition | CARTOGRAPHIE § 5 |
| Tests fonctionnels Playwright | Fait : suite de 78 contrôles et 87 tests ciblés | MATRICE_TESTS, `tests/lancer-tout.sh` |
| Tests unitaires de géométrie | Fait : `unitaires-geometrie.js`, 2 secondes, sans navigateur | `tests/` |
| Tests d'enregistrement et de restauration | Fait : `format-seul`, `format-projet`, `reprise-auto`, `sauvegarde-images`, `enregistrer-fichier`, `fichier-incomplet`, `mobilier-abime` | `tests/` |
| Tests de performances | Fait pour ce qui ne dépend pas de la machine : `performances.js`, `memoire-3d.js` | § 3 |
| Modules indépendants | Partiel : un dossier par thème, livrable en un seul fichier. Les modules partagent encore la même portée | § 5 |
| Rendu : PBR, reflets, ombres, occlusion, couleurs | Fait, qualité inchangée par les derniers lots | AUDIT_BABYLON |
| Qualité adaptée aux performances mesurées | Fait : la résolution baisse pendant les mouvements si l'image ralentit, et revient à l'arrêt | `tests/performances/lissage-3d.js` |
| Erreurs centralisées, journal | Fait : `signale()`, puis Fichier › Copier le diagnostic | `tests/enregistrement/diagnostic.js` |
| Validation des données, versions des projets | Fait : fichier numéroté, migré, réparé ou refusé avec la raison | `src/projet/` |
| Récupération après interruption | Fait : sauvegarde automatique, perte de la carte graphique annoncée et réparée | `reprise-auto`, `reflets-reseau` |
| Libération des ressources | Fait : comptes stables après rechargements répétés | `memoire-3d`, `grandes-photos`, `video` |
| Préparation SaaS | Pas commencée | § 6 |

## 2. Correspondance avec les modules demandés

| Demandé | Dossier |
|---|---|
| Core | `commun`, `page` |
| Moteur Babylon.js, éclairage, rendu, matériaux | `rendu` (matières propres aux meubles dans `mobilier`) |
| Salles | `salle`, `toit` |
| Plan 2D | `plan2d` |
| Œuvres | `oeuvres` |
| Mobilier | `mobilier` |
| Sauvegarde, import, export, publication | `projet` |
| Interface | `interface`, `visite` |

## 3. Performances

Exposition de référence : 24 tableaux de 1600 px, 12 meubles, toit vitré, fenêtre 800 × 500.

| Mesure | Avant les lots du 25/12 | Après |
|---|---|---|
| Appels de dessin par image, au plus | 239 | 239 |
| Triangles par image, au plus | 23 810 | 23 810 |
| Mémoire des textures | 227 Mo | 219 Mo |
| Page | 1,16 Mo | 1,17 Mo |
| Constructions du toit pour 20 pas de curseur | 20 | 1 |

Ces chiffres sont modestes pour une carte graphique actuelle. **La fluidité réelle n'a pas été
mesurée** : le rendu se fait ici sur processeur.

## 4. Problèmes restants

| Problème | Conséquence | Gravité |
|---|---|---|
| Firefox et le moteur de Safari (WebKit) essayés une seule fois, sur Mac, avec la v175 | Défauts possibles, surtout sur iPhone et iPad | **Haute avant une vente** |
| Aucun essai sur de vrais appareils tactiles ni sur de vraies cartes graphiques | Fluidité et gestes non garantis | **Haute avant une vente** |
| ~~La galerie charge Babylon.js depuis des serveurs tiers~~ Réglé : moteur dans la page, ou dans le dossier publié | Reste : une forme 3D importée et compressée (Draco, KTX2) demande un outil de lecture au site de Babylon.js | Faible |
| Projet enregistré en un seul fichier avec ses images | Limite de taille du navigateur (un message l'explique) | Moyenne |
| Portée commune à tous les modules, 47 passages par `window.*` | Les modules ne sont pas étanches ; `build.sh` refuse déjà deux fonctions du même nom | Moyenne |
| 157 attentes fixes dans les tests | Échecs possibles sur une machine très chargée | Faible |

## 5. Architecture : la suite conseillée

1. ~~Remplacer les minuteries par un signal « état modifié », un panneau à la fois.~~ Fait (`APRES.etat`, `tests/ecran/signal-etat.js`).
2. Passer les échanges par `window.*` à des objets nommés par module.
3. Seulement ensuite, envisager des modules ES6. Avant, le risque de régression dépasse le gain.

## 6. Feuille de route vers la vente

| Étape | Contenu | Il faut |
|---|---|---|
| **A. Fiabilité prouvée** | Essais sur iPhone, iPad, Android, Firefox, Safari, Windows avec carte modeste ; correction des écarts | Vos appareils ou un service d'essai |
| **B. Autonomie** | Fait : la galerie et le dossier publié ne demandent rien à un autre site. Reste : images à part du fichier de projet | Rien |
| **C. Cadre légal** | Voir ci-dessous | Un juriste |
| **D. Vente simple** | Licence, page de présentation, démonstration, aide en ligne, adresse d'assistance (le diagnostic est prêt) | Vos choix de prix et de nom |
| **E. Service en ligne** | Comptes, stockage des expositions, paiement, sauvegardes, RGPD | Un serveur : c'est un second projet |

**À régler avant toute vente :**

- Le dépôt GitHub est **public** et porte la licence **GPL v3**, car c'est une copie d'un autre
  projet (`joomscan`), sans rapport avec la galerie. Le code de la galerie devrait vivre dans son propre
  dépôt privé, avec la licence de votre choix. Faire valider ce point par un juriste.
- Vérifier les droits des images de textures et des modèles de meubles inspirés de créations
  connues.
- Babylon.js est sous licence Apache 2.0 et l'image des reflets sous licence CC BY 4.0 : usage commercial permis, avec leur mention
  (elle est dans la page et dans le LISEZMOI.txt du dossier publié ; ne pas la retirer).

**Conseil :** faire A, B et C avant toute nouvelle fonctionnalité. E ne vaut la peine qu'une fois
les premiers clients trouvés avec D.
