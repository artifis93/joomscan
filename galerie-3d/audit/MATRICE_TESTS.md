# Matrice des tests — Galerie 3D v190

Audit fait le 21/12/2026. Aucun test n'a été modifié pour cet audit.

## 1. Inventaire

Tous les tests pilotent un vrai navigateur (Playwright + Chromium). Le
moteur 3D est rendu en logiciel (SwiftShader), donc lentement.

### 1.1 Suite principale : `tests/lancer-tests.sh` → `tests/suite.js`

Elle passe par 4 profils : ordinateur, téléphone, tablette (tactile
simulé), puis visiteur. Le profil visiteur ouvre le site publié (ZIP créé
par le test E14), servi par un petit serveur local. 54 contrôles en
Chromium.

| Code | Ce qui est vérifié |
|---|---|
| T01 | Chargement (animation, moteur 3D, nombre d'objets) |
| T02 | Ajout de 6 images JPG, accrochage automatique |
| T03 | Titre / artiste / année |
| T04–T06 | Viser un tableau ; œuvre suivante / précédente ; visite guidée |
| T07–T08 | Menu visiteur et aide ; À propos |
| M01–M04 | Gestes tactiles ; anticrénelage mobile ; fluidité mesurée |
| E01 | Passage édition ↔ visite |
| E02–E03 | Chaque espace du catalogue ; œuvres replacées |
| E04–E05 | Toutes les textures de murs ; image perso |
| E06 | Tous les types de toit |
| E07 | Canapés, bancs, fauteuils |
| E08 | Textes et affiches + éditeur de mise en page |
| E09–E10 | Plan 2D : rectangle, fenêtre, renfoncement, historique ; présence en 3D |
| E11–E12 | Enregistrer (.json) ; rouvrir (intégrité) |
| E13 | Sauvegarde automatique (navigateur) |
| E14 | Publier : ZIP (index.html + expo.json) |
| E15 | Plein écran |
| E16 | Bilan des erreurs JavaScript de toute la session |
| V01–V05 | Site publié : barre d'édition cachée, titre, œuvres de expo.json, pas d'éditeur ni de sauvegarde auto, fiche d'un tableau |

### 1.2 Tests ciblés : `tests/<dossier>/*.js`, lancés un par un

Cinq dossiers : `calculs` (sans navigateur), `ecran` (vue 3D, menus, mobilier, toits), `plan2d`,
`enregistrement` (ouvrir, enregistrer, publier) et `performances` (mémoire, fluidité, qualité d'image).

Commande, depuis `tests/` : `node dossier/X.js ../index.html`, ou `CIBLES="plan2d" SANS_SUITE=1 bash lancer-tout.sh` pour un dossier entier.

| Fichier | Contrôles | Domaine |
|---|---|---|
| calculs/unitaires-geometrie.js | 13 | Calculs seuls, sans navigateur : triangles, formes combinées, murs courbes, accrochage, piles |
| calculs/format-seul.js | 11 | Format des projets seul, sans navigateur : conversion, refus, réparation, aller-retour |
| ecran/murs-suivis.js | 29 | Ouverture déplacée, salle rétrécie, murs abaissés : tableaux, textes, croix, couleurs et noms suivent leur mur ; champs d'un tableau limités au mur |
| ecran/tableaux-ecartes.js | 27 | Tableau agrandi : il reste en place, les voisins s'écartent, message si la place manque, rien ne bouge à la réouverture |
| ecran/champs-limites.js | 68 | Champs chiffrés : limites appliquées (plan, toit, halle, œuvre, texte, cube, ouverture, plan 2D), champ vidé, frappe au clavier, règle propre de la plinthe gardée |
| ecran/piles.js | 46 | Tableaux superposés : menu, ordre, espace, alignement, refus si trop haut, glisser, fenêtre, mur abaissé, plan 2D, annuler, enregistrer et rouvrir, fichiers abîmés, visite, 400 actions au hasard |
| ecran/glisser-3d.js | 4 | Un tableau, puis une pile, suivent la souris pendant le geste ; aucune fonction du navigateur écrasée |
| ecran/murs-courbes.js | 10 | Salles rondes et pans courts : tableaux gardés, cadres hors du mur, pas de chevauchement, textes sur le mur |
| ecran/menu-haut.js | 25 | Menu du haut : chaque commande, clavier, six tailles d'écran, exposition publiée |
| ecran/commandes-visibles.js | 7 | Sept tailles d'écran : aucune commande cachée ni recouverte, fiches ouvertes comprises |
| ecran/matieres-objets.js | 16 | Les 100 modèles du catalogue, cube et table : couleur, 7 matières et image importée sur chaque partie ; réouverture ; mémoire ; noms de plantes |
| ecran/fiche-meubles.js | 16 | Fiche d'un meuble, matières, texture importée, cube dans le plan |
| ecran/lumiere-verrieres.js | 10 | Curseur « Lumière des verrières » : éteint = rendu inchangé, relief sans lampe en plus, gardé à l'enregistrement et au changement de toit |
| ecran/visiteur-langues.js | 5 | Infobulles, noms lus à voix haute et fiche ouverte dans la langue choisie |
| ecran/menu-bas.js | 8 | Menu du visiteur dans sept tailles de fenêtre : tout est atteignable |
| ecran/etat-toit.js | 6 | Réglages du toit : bonne valeur, une seule reconstruction, rien ne passe d'un projet à l'autre |
| ecran/mobilier-outils.js | 21 | Couleurs par famille, onglet Mobilier, petit plan, familles d'outils |
| ecran/nouveaux-meubles.js | 10 | Fauteuil lounge, chaise coque, tables : dimensions, posés au sol |
| ecran/formes-3d.js | 21 | Formes 3D importées : lecture de chaque format, pose sur socle, réouverture |
| ecran/linteaux.js | 15 | Avec un toit, 10 cm de mur gardés au-dessus de chaque ouverture |
| ecran/plinthes.js | 13 | Hauteur des plinthes : limites, enregistrement, réouverture |
| ecran/raccord-toit.js | 33 | Raccord entre les murs et le toit |
| ecran/video.js | 13 | Vidéos accrochées au mur : ajout, lecture, suppression sans reste en mémoire |
| ecran/touches.js | 12 | Clavier : rien derrière une fenêtre, raccourcis du navigateur laissés, touches relâchées |
| ecran/depot-et-reprise.js | 9 | Images glissées depuis l'ordinateur ; question de reprise posée devant l'éditeur |
| ecran/superposer-passe-partout.js | 5 | Onglet « Superposer » sur un tableau à passe-partout |
| ecran/copies.js | 7 | Copier ou dupliquer : copie complète, originale intacte, objet toujours dans la salle |
| ecran/signal-etat.js | 10 | Panneaux prévenus aussitôt d'un changement, sans minuterie |
| ecran/une-fiche.js | 9 | Vue 3D, vraie souris : un seul objet choisi à la fois, une seule fiche ouverte |
| plan2d/couleurs-barre.js | 15 | Nuancier TSL, couleur courante, barre du haut (meuble, forme, fenêtre), verrous |
| plan2d/emplacements-plan.js | 29 | Ouvrir le plan 2D ne déplace aucun tableau ni le départ de la visite ; espacement des emplacements avec cadre, marge et échelle ; rien ne bouge à la réouverture ; départ de visite sur un emplacement disparu refusé ; réorganiser sans superposer ni choisir un mur trop étroit ; espacement tapé sans effet avant « Appliquer » ; mur supprimé du plan ; largeur du plan gardée |
| plan2d/menu-plan.js | 28 | Barre de menus, clavier, Formes (créer, percer), aperçu 3D, aide, Ctrl+S |
| plan2d/mobilier-2d.js | 11 | Survol, déplacement, rotation, historique, verrou de la pièce |
| plan2d/onglets-plan.js | 17 | Panneaux du plan en onglets, mémorisation, Annuler / Rétablir |
| plan2d/rotation-arrondis.js | 18 | Orientation, rotation au coin, arrondis de coins, verrous |
| plan2d/selection-2d.js | 13 | Sélection au rectangle, déplacement groupé, verrous, cotes des fenêtres |
| plan2d/calque-pathfinder.js | 18 | Plan 2D : calque image (opacité, échelle, enregistrement) et Pathfinder |
| plan2d/toits-plan.js | 19 | Toits proposés selon la forme du plan |
| plan2d/fenetre-et-reperes.js | 6 | Fenêtre posée dans le plan : le tableau décalé garde son emplacement |
| enregistrement/import-images.js | 13 | Fichiers illisibles : l'import continue, message avec le nom ; œuvres, mur, plinthe, affiche, toit |
| enregistrement/sauvegarde-images.js | 15 | Sauvegarde automatique : images écrites une fois, relecture exacte, coupure, navigateur tué, deux onglets, ancien format, stockage bloqué |
| enregistrement/erreurs-muettes.js | 4 | Aucune erreur ignorée sans raison écrite ; une panne provoquée laisse une trace, une seule fois ; vidéo refusée ou illisible |
| enregistrement/cube-enregistrement.js | 12 | Cube : enregistrement, réouverture, déplacement 2D, historique, Suppr |
| enregistrement/enregistrer-fichier.js | 5 | Ctrl+S sur le même fichier, fichier devenu inaccessible, Ctrl+S depuis la 3D |
| enregistrement/fichier-incomplet.js | 8 | Ouverture de projets incomplets (8 cas) |
| enregistrement/mobilier-abime.js | 4 | 318 fichiers aux valeurs illisibles : le projet s'ouvre, l'objet est là, les valeurs correctes sont gardées |
| enregistrement/publication.js | 12 | Dossier publié ouvert comme un visiteur : même exposition, images présentes, tableaux non accrochés et lignes en attente absents |
| enregistrement/changer-salle.js | 12 | Changer d'espace, de forme, de largeur ou importer un plan SVG : meubles, cubes, textes et tableaux gardés, dans la salle, sans superposition |
| enregistrement/visiteur-pannes.js | 8 | Galerie publiée : exposition absente ou abîmée, réseau lent, moteur 3D bloqué : expliqué, avec « Réessayer » |
| enregistrement/diagnostic.js | 7 | Journal des erreurs, diagnostic copié sans contenu personnel, visiteurs épargnés |
| enregistrement/format-projet.js | 10 | Fichier numéroté et migré, réglages jamais repris du projet précédent, œuvres sans identifiant, messages d'ouverture et d'enregistrement, page publiée propre |
| enregistrement/fichier-piege.js | 4 | Projet piégé : HTML, police, image → rien ne s'exécute ; plan illisible refusé |
| enregistrement/reprise-auto.js | 11 | Sauvegarde automatique et reprise à la réouverture |
| enregistrement/chargements-croises.js | 8 | Pendant la lecture d'un fichier : image au bon endroit, avancement, annulation |
| enregistrement/ouvrir-sans-perdre.js | 10 | Ouvrir un projet : travail non enregistré protégé, bon nom proposé |
| enregistrement/autre-projet.js | 7 | Passer d'un projet à un autre : historique du plan remis à zéro, Ctrl+O et Ctrl+S pendant qu'une fenêtre est ouverte |
| performances/miroir-sol.js | 10 | Miroir du sol : seulement ce qui est dans son champ, image identique au pixel (128 vues, 4 toits) |
| performances/grandes-photos.js | 19 | Grandes photos : image identique au pixel près selon la distance, marche et départ vers une œuvre, format 3:2, fichier .jpg, œuvre ronde, original illisible, carte graphique réinitialisée |
| performances/reflets-salle.js | 6 | Image de reflets illisible : la salle sert de reflets, murs présents, bonne luminosité, aucune erreur graphique |
| performances/performances.js | 5 | Appels de dessin, triangles, textures et taille de page sous des limites ; durées affichées |
| performances/reflets-reseau.js | 6 | Image de reflets absente, présente ou en retard ; carte graphique interrompue puis revenue |
| performances/lissage-3d.js | 6 | Anticrénelage MSAA + FXAA, résolution à l'arrêt |
| performances/memoire-3d.js | 15 | Mémoire 3D stable quand on répète une opération |
| performances/rendu-repos.js | 8 | À l'arrêt, 4 images par seconde au plus ; tout geste ou changement réveille l'affichage |
| ecran/objets-souris.js | 11 | Vue 3D, vraie souris : un cube, un fauteuil ou une chaise ne traverse pas les murs ; Suppr efface l'objet choisi, jamais derrière le plan |
| ecran/catalogue.js | 6 | Tableau du catalogue déposé sur un emplacement : jamais par-dessus un autre, ni hors du mur ; plinthe, « Image perso » |
| ecran/textes-taille.js | 7 | Textes et affiches agrandis par la fiche, l'éditeur ou les poignées : jamais plus grands que leur mur |
| ecran/saisies-hors-limites.js | 12 | Fenêtre, cube et forme : valeurs absurdes ramenées ou refusées ; tailles lisibles ; coller sans effet derrière le plan 2D |
| ecran/marche-murs.js | 5 | Visite : contre un mur, le regard reste à sa hauteur et l'on longe le mur |
| plan2d/murs-sens.js | 12 | Murs tournés vers la salle, croisements refusés, couleurs et œuvres qui suivent leur mur |
| enregistrement/moteur-verifie.js | 7 | Moteur 3D et lecteur de formes 3D écrits dans la page, rien demandé à internet ; dossier `moteur/` oublié : site de secours, fichier modifié refusé |
| enregistrement/deux-onglets.js | 8 | Navigateur coupé avec deux onglets : les deux expositions sont proposées et se reprennent |
| enregistrement/salle-abimee.js | 8 | 22 réglages de salle abîmés : projet ouvert et utilisable ; plan 2D abîmé refusé sans rien changer, coins arrondis relus |
| ecran/navigateurs-anciens.js | 4 | Navigateur sans structuredClone, at, roundRect ni verrous : copier, superposer, sauvegarder |
| performances/ressources.js | 5 | Fichiers vidéo, images de l'historique et second moteur 3D rendus quand ils ne servent plus |
| enregistrement/liste-numerotee.js | 9 | Images numérotées : ordre des numéros, titres sans numéro, 40 tableaux, tableau déjà accroché, dates et années |
| plan2d/mobilier-et-murs.js | 16 | Plan : meubles et cubes retenus par les murs, écartés d'un pilier posé dessus, salle entière déplacée ; affiche : Annuler |
| plan2d/arrondis-et-murs-courts.js | 10 | Coins arrondis au maximum : visite possible ; salle rétrécie : tableaux ni tassés ni débordants |
| plan2d/arrondis-et-numeros.js | 11 | Forme arrondie, désarrondie, retaillée, supprimée, retournée : tableaux, repères et couleurs restent en place |
| ecran/fiche-suit-tableau.js | 16 | Étiquette et fiche d'un tableau : ne restent pas quand on passe à un autre ; en édition, le panneau suit le choix |
| ecran/visite-guidee.js | 9 | Visite guidée : s'arrête quand on ouvre un projet, édite ou entre dans le plan ; suit les tableaux accrochés |
| plan2d/apercu-3d.js | 25 | Aperçu 3D du plan : image visible, bouton à l'écran, gestes à un et deux doigts |
| ecran/couleur-espace.js | 15 | Choisir un espace : couleur des murs libre avec le sélecteur TSL |
| ecran/raccord-mur-toit.js | 10 | Raccord entre murs et toit : formes, couleur, menu des toits |
| ecran/fiches-excel.js | 18 | Feuille Excel importée, rechargée ou relue toute seule ; prix et langues ; feuille illisible |
| ecran/liste-oeuvres.js | 32 | Liste des tableaux : saisie immédiate, mise en page, lignes en attente, Excel aller et retour, fiche du visiteur, téléphone |
| plan2d/espacement-voisins.js | 18 | Plan 2D : même espace à gauche et à droite, aimant, petits tableaux voisins, téléphone |
| ecran/liste-deplacer.js | 21 | Liste des tableaux : déplacer une ligne change l'ordre et la place sur les murs ; tailles différentes, piles, place insuffisante, téléphone |
| ecran/vitrine.js | 20 | Vitrine : réglages, vitre, éclairage et objets posés dedans |
| enregistrement/noms-fichiers.js | 27 | Noms de fichiers : numéro, titre, année, taille et lieu rangés ; consignes affichées |
| ecran/visiteur-cadre.js | 10 | Galerie dans une page de site, sur téléphone : boutons aux bords du cadre, menu déplié compact |
| ecran/tableau-immobile.js | 18 | Cliquer un tableau (image, cadre, passe-partout) ne bouge ni la vue ni le tableau ; marcher remet les yeux à 1,70 m |
| ecran/boutons-actifs.js | 16 | Boutons choisis et actions principales en couleur, textes lisibles |
| ecran/luminaires-accroches | 25 | 16 toits × 4 éclairages : chaque fixation touche une vraie pièce ; lanterneau 0,7 m ; halle ; couleurs ; matières stables |
| ecran/reinitialiser-rendu | 5 | Bouton Réinitialiser : retour à la version enregistrée, sans effacer les autres modifications |
| enregistrement/dernier-projet | 7 | Fichier › Dernier projet : rouvert après fermeture de la page, question avant de perdre un travail |
| **Total (96 fichiers)** | **1301** | |

## 2. État réel, vérifié aujourd'hui

| Test | Résultat sur la dernière version | Remarque |
|---|---|---|
| Suite principale (Chromium) | 54 / 54 réussis aujourd'hui (versions intermédiaires) ; relance sur la toute dernière version en cours | Environ 40 à 60 min par passage |
| Firefox et WebKit | **Non exécutés** | Navigateurs non installés dans cet environnement ; le script les lance par défaut sur Mac |
| Tests ciblés | Tous réussis (relances de la journée) | Voir TESTS.md |

## 3. Fiabilité

| Problème | Constat | Effet |
|---|---|---|
| **Attentes fixes** | 167 attentes fixes (`waitForTimeout`) dans les tests ciblés, contre 20 attentes sur condition (`waitForFunction`) dans tous les tests | Échecs aléatoires sur machine lente ou chargée : vus aujourd'hui sur `fiche-meubles` lancé en parallèle et sur le délai de 5 s de Ctrl+S |
| **Tests « boîte blanche »** | Les tests lisent et appellent l'intérieur du programme : `S`, `PX`, `works`, `loadProject`, `pxDraw`, `_PXM`… | Toute refactorisation qui renomme ces éléments casse les tests, même si l'appli marche. **Risque n° 1 du plan.** |
| **Code de démarrage copié** | Les 14 tests ciblés recopient les mêmes ≈ 6 lignes : lancement, routage de babylon.js, attente de l'animation | À regrouper dans un `tests/outils.js` |
| **Tests ciblés hors de la suite** | `lancer-tests.sh` ne lance que `suite.js` | Un oubli de relance laisse passer une régression |
| **Pas de parallélisme possible** | Deux navigateurs en même temps faussent les mesures | Durée totale : ≈ 1 h 30 pour tout passer |
| **Messages de réussite** | Format homogène `OK` / `ÉCHEC` + code de sortie | Bon point |

## 4. Matrice de couverture

Légende :

- ● = couvert par au moins un contrôle direct ;
- ◐ = effleuré (l'élément est seulement chargé ou affiché, sans
  vérification de son comportement) ;
- ○ = non couvert.

| Fonctionnalité | Initialisation | Création | Modification | Suppression | Sauvegarde | Restauration | Interaction | Erreurs |
|---|---|---|---|---|---|---|---|---|
| Chargement / moteur 3D | ● T01 | – | – | – | – | – | – | ● E16 |
| Œuvres (images) | ● | ● T02 | ◐ | ○ | ● E11 | ● E12 | ● T04 | ● fichier-incomplet |
| Œuvres **vidéo** | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |
| Ordre des œuvres / visite guidée | ● | – | ○ ordre manuel | – | ○ | ○ | ● T05-T06 | – |
| Textes et affiches | ● | ● E08 | ● E08 | ○ | ◐ | ◐ | ◐ | ● fichier-piege |
| Présentation « À propos » | ● T08 | – | ○ éditeur riche | – | ◐ | ◐ | ● | ● fichier-piege |
| Espaces (catalogue) | ● E02 | ● | – | – | ◐ | ◐ | ● | ○ |
| Murs : textures, image perso | ● E04 | – | ● E05 | – | ◐ | ◐ | ● | ○ fichier illisible |
| Toits | ● E06 | ● | ○ réglages fins | – | ◐ | ◐ | – | ○ |
| Fenêtres / renfoncements | ● E09-E10 | ● | ● selection-2d | ○ | ◐ | ◐ | ● | – |
| Plan 2D : formes, outils | ● | ● E09, menu-plan | ● rotation-arrondis | ● | ◐ | ● historique | ● | ● trou refusé |
| Plan 2D : Pathfinder | – | ◐ (entaille) | ○ union / intersection | – | – | – | ○ | ● trou fermé |
| Plan 2D : calque image | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |
| Mobilier (chaises, canapés, tables) | ● | ● E07, nouveaux-meubles | ● fiche-meubles | ● mobilier-2d | ● | ● | ● | – |
| Cubes | ● | ● | ● | ● | ● cube-enregistrement | ● | ● | ● fichier-incomplet |
| Plantes / arbres | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | – |
| **Formes 3D importées** (OBJ, STL, 3DS, GLB…) | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |
| Fauteuil tapissé (effets, image) | ○ | ○ | ○ | – | ○ | ○ | ○ | ○ |
| Rendu : qualité, ombres, SSAO, reflets du sol | ◐ lissage-3d | – | ◐ | – | – | – | – | – |
| Historique du plan (annuler / rétablir) | ● | – | ● | – | – | ● | ● | ○ |
| Enregistrer / Enregistrer sous / Ouvrir | – | – | – | – | ● E11, enregistrer-fichier | ● E12 | ● Ctrl+S | ● fichier inaccessible, fichier-incomplet, fichier-piege |
| Sauvegarde automatique + **reprise** | ● E13 | – | – | – | ● | ○ boîte de reprise | ○ | ○ quota dépassé |
| Publier (ZIP, optimisation d'images) | – | ● E14 | – | – | ● | ● V01-V05 | – | ○ |
| Tactile / mobile | ● M01-M04 | – | – | – | – | – | ● | – |
| Aperçu 3D du plan | ● menu-plan | – | ● | – | – | – | ● | – |
| Mode iframe (galerie intégrée à une page) | ○ | – | – | – | – | – | ○ | – |

## 5. Trous de couverture, par risque

| Priorité | Élément non couvert | Pourquoi c'est sensible |
|---|---|---|
| 1 | Formes 3D importées (`m3Parse`, `m3Parse3ds`) | Lecture de fichiers binaires externes. Fonctions longues (3,6 et 2,6 Ko). Aucune vérification. |
| 1 | Reprise de la sauvegarde automatique (boîte « Exposition non enregistrée retrouvée ») | Perte de travail possible si elle casse |
| 1 | Œuvres vidéo (`VideoTexture`, lecteur flottant) | Ressources à libérer, lecture automatique |
| 2 | Calque image du plan, Pathfinder union / intersection, ordre manuel des œuvres | Fonctions d'édition courantes |
| 2 | Fauteuil tapissé (effets, image), plantes | Matériaux et textures créés dynamiquement |
| 2 | Fuites mémoire après reconstructions répétées | Mesurées stables pendant l'audit ; à transformer en test permanent pour la refactorisation |
| 3 | Mode iframe, réglages de rendu (ombres, SSAO, reflets) | Moins utilisés, mais visibles |

## 6. Tests complémentaires proposés

À écrire **avant** les refactorisations correspondantes, pour servir de
filet.

1. `tests/outils.js` : code de démarrage commun. Il remplace les 6 lignes
   copiées dans chaque test, sans changer ce que les tests vérifient.
2. `tests/lancer-cibles.sh` : lance les 14 tests ciblés à la suite et fait
   le bilan.
3. `tests/performances/memoire-3d.js` : compte les maillages, matériaux, textures et
   écouteurs avant et après 10 reconstructions (salle, toit, meubles,
   œuvres, ouverture de projet). Il échoue si les compteurs augmentent.
4. `tests/formes-importees.js` : un petit OBJ, un STL et un 3DS en
   fichiers de test ; dimensions, posé sur le socle, enregistrement /
   réouverture.
5. `tests/enregistrement/reprise-auto.js` : modifier, recharger la page, accepter la
   reprise ; puis le cas « Ignorer ».
6. `tests/ecran/video.js` : œuvre vidéo ; suppression → la texture vidéo est
   libérée.
7. `tests/plan-avance.js` : calque image, Pathfinder (union,
   intersection), ordre manuel des œuvres.
8. **Tests « boîte noire »** des parcours principaux : clics et clavier
   seulement, sans appel aux fonctions internes. Ce sont eux qui
   garantiront la non-régression pendant les renommages.

## Mise à jour du 21/12/2026 — étape 0.7 : attentes fixes

- **Remplacées : 17 attentes fixes** de 5 tests (couleurs-barre,
  fiche-meubles, formes-3d, menu-plan, mobilier-outils). Elles sont
  devenues des attentes sur condition, avec `attendre()` de
  `tests/outils.js`, 10 s au plus.
  - Le motif retenu : action, pause, puis contrôle d'un état que l'action
    doit produire (menu ouvert ou fermé, outil actif, onglet affiché, cube
    supprimé, aperçu 3D ouvert ou fermé…).
  - Le test attend maintenant cet état précis au lieu d'une durée.
- **Écartées volontairement : 8 attentes du même motif.**
  - Les contrôles de refus (« rien n'a changé »), qui sont vrais avant
    même l'action.
  - Un état qui pouvait rester d'un contrôle précédent (classe « bad »).
  - Les comparaisons faites hors de la condition, dont `_W.length`, déjà
    vrai avant un nouveau Ctrl+S.
- **Restent 157 attentes fixes**, classées par ce qui les précède :

  | Après… | Nombre | Pourquoi l'attente reste fixe |
  |---|---|---|
  | un appel de fonction dans la page | 62 | Reconstructions 3D et redessins sans signal de fin ; certaines servent de marge avant l'action suivante |
  | un clic ou une saisie | 26 | Historique du plan enregistré 60 à 120 ms après l'action, par une minuterie interne |
  | la souris | 24 | Idem, et glisser-déposer dont l'effet n'est pas observable seul |
  | le clavier | 20 | Idem (Ctrl+Z, flèches, Suppr) |
  | l'ouverture du plan 2D | 16 | L'historique se met à jour 350 ms après l'ouverture, sans signal |
  | le retour à la vue 3D | 6 | Reconstruction de la salle |
  | une attente sur condition | 2 | Petite marge après le chargement d'un fichier |
  | l'appui long | 1 | La durée de l'appui est ce qui est testé |

  Remplacer celles-ci demanderait un signal « terminé » dans
  l'application, par exemple un compteur d'enregistrements de
  l'historique. C'est une modification du code : elle est
  exclue de l'étape 0 et demandera votre accord le moment venu.
