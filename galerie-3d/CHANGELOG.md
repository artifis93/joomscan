# Journal des changements — Galerie 3D

Du plus récent au plus ancien. Le détail technique de la migration est dans `MIGRATION.md`.

## 02/01/2027 — Navigateurs anciens, publication en TypeScript

- Sauvegarde automatique : si l'exposition ne peut pas être lue, l'auteur est prévenu (rien ne le disait) et la sauvegarde précédente reste entière.
- Sauvegarde automatique : si le navigateur coupe sa base (appareil mis en veille), elle est rouverte et la sauvegarde continue ; avant, plus rien n'était gardé jusqu'au rechargement.
- Sauvegarde automatique : si la sauvegarde précédente ne peut pas être lue à l'ouverture, elle n'est plus écrasée ; l'auteur est prévenu et la retrouve en rechargeant.
- Le navigateur est prié de ne pas effacer les sauvegardes quand l'appareil manque de place (il décide seul ; pas demandé sur Firefox, qui poserait une question).
- Enregistrer : un refus dit sa vraie cause ; il accusait toujours les images.
- Plan 2D : historique, arrondis et renfoncement en React, mêmes mesures à l'écran.
- « Annuler » ne garde plus en mémoire les images qu'aucun de ses pas ne montre.
- Traduction, repères, suivi des murs, géométrie et historique du plan 2D : calculs en TypeScript, comparés à l'ancien code.
- Corrigé : sur un appareil resté à Safari 15.3 ou avant, la galerie ne s'ouvrait plus. Les fonctions qui manquent à ces navigateurs sont maintenant ajoutées avant tout le reste (`core/application/anciens-navigateurs.ts`), avec deux oubliées : l'une sert à ouvrir un projet, l'autre à la vidéo.
- Corrigé : galerie posée dans une page de site, sur téléphone : le bouton ☰ est au bout de la barre du bas, comme en plein écran.
- Exporter en vidéo : polices, logos, bande-son, réglages et fabrication du fichier en TypeScript, testés à part ; fenêtre en React, identique à l’image près. La bande-son est la même, échantillon par échantillon.
- Publier sur un site : archive ZIP, images à part, codes à coller et mode d'emploi en TypeScript, fenêtre en React. Le dossier obtenu est le même.

## 02/01/2027 — Une allure propre au téléphone

- Édition : les onglets sont en bas, sous le pouce. Les réglages s'ouvrent dans une feuille que l'on monte, descend ou replie au doigt ; la salle reste visible au-dessus, redessinée à la bonne taille.
- Toucher un objet ouvre sa fiche dans la même feuille, à son nom ; un onglet la remplace.
- Menu : des tuiles en bas de l'écran, toutes visibles sans défiler. Champs en 16 points : l'iPhone ne zoome plus en les touchant.
- Visite : une seule barre en bas (recentrer, œuvre précédente, nom et rang, suivante, menu). Toucher le nom ouvre la fiche.
- Ordinateur, tablette et téléphone couché : rien ne change.

## 02/01/2027 — Réglages de la salle en React

- Les cinq onglets (Murs, Salle, Toit, Mobilier, Expo) sont en React et en TypeScript, avec les mêmes champs, les mêmes limites et les mêmes noms.
- Toit détaillé : le menu « Éclairage » montre les rails allumés (il affichait « Aucun »), et changer leur couleur ne les éteint plus.
- Carte « Ambiance & rendu photo » et réglages de la halle : mêmes cases et même palette de couleurs que les autres réglages.
- Mobilier : les 30 articles sont décrits dans un seul fichier.
- Contrôle automatique : aucun nom de réglage en double dans la page (un doublon corrigé dans la fiche du cube).

## 01/01/2027 — Regard arrêté net, onglet « Affichage 3D » en React

- Retour au départ, petit plan, bouton « centre », images de la vidéo : si l'on venait de faire tourner la vue, elle continuait d'environ 20 degrés. Elle s'arrête ; contre un mur, le regard reste libre.
- Toute la fiche d'un tableau est en React : onglet « Informations », audio, copier, coller, décrocher, supprimer. Image identique, sauf 8 pixels de vide retirés en bas de l'onglet.
- L'onglet « Affichage 3D » d'un tableau (épaisseur, couleur, passe-partout, transparence, échelle) est passé en React, image identique au pixel près. Deux anciens champs de couleur invisibles retirés.

## 01/01/2027 — Même allure sur tous les appareils

- Flèches à l'écran, touches Q et E, regard, hauteur des yeux et zoom suivent le temps, et non le nombre d'images : plus de visite trois fois trop lente sur un téléphone chargé, ni deux fois trop rapide sur un écran à 120 images par seconde.

## 01/01/2027 — Le visiteur s'arrête net

- Changé de place en marchant (plan, recentrage, autre exposition), le visiteur ne continue plus sur son élan.

## 01/01/2027 — Cadres des tableaux : 20 modèles

- Fiche d'un tableau, « Affichage 3D » : 10 cadres modernes et 10 anciens, en vraies moulures 3D, avec une vignette pour choisir.
- 16 finitions (ors, argents, bronzes, cuivre, laiton, acier, bois, laques, couleur libre) ; réglages des reflets, de la brillance, de la patine des creux et du relief des ornements ; largeur et profondeur comme avant.
- Un bouton met le cadre choisi à tous les tableaux. Copier / coller les paramètres reprend le cadre.
- Les projets existants gardent leur cadre simple, à l'identique.

## 01/01/2027 — Projecteurs : deux par tableau

- Rails : deux projecteurs en face de chaque tableau, tournés vers lui ; ils le suivent quand il est déplacé. Un tableau qu'aucun rail n'éclaire (cloison) reçoit son petit rail.
- Lumière sur le mur : lueur douce à la couleur du mur, au lieu des taches blanches. Les textes posés sur le mur ne sont plus effacés.
- Projecteurs bien inclinés, lentille allumée visible.

## 01/01/2027 — Ambiances : un menu, 10 de plus

- Les boutons d'ambiance deviennent un menu rangé par famille : claires, chaleureuses, industrielles, sombres. Il montre l'ambiance en place, tant que le décor n'est pas changé à la main.
- Dix ambiances de plus : Lumière du nord, Chêne clair, Maison japonaise, Salon parisien, Béton brut, Atelier en brique, Boîte noire, Bleu nuit, Vert de musée, Rouge des maîtres anciens.
- Une ambiance règle maintenant aussi la couleur de l'éclairage, l'exposition et les plinthes (sauf plinthes avec image). Curseur « Exposition » plus fin.

## 01/01/2027 — Galerie vide sans texte d'introduction

- Une galerie vide, ou un projet sans introduction, n'affiche plus celle de l'exposition d'origine, ni son titre. Seule cette exposition, enregistrée sans son texte, le retrouve.
- L'introduction du dernier projet ouvert ne reparaît plus au démarrage de l'édition. Les visiteurs d'une galerie publiée la voient toujours.

## 01/01/2027 — Ombres près d'un mur

- Corrigé : l'ombre d'un objet placé près d'un mur s'arrêtait net 22 cm avant lui. Elle se fond maintenant jusqu'au pied du mur, et s'arrête toujours derrière une cloison.

## 01/01/2027 — Ombres réalistes dans les anciens projets

- « Réalisme renforcé » est coché à l'ouverture d'un projet enregistré avant ce réglage. Décoché exprès, il le reste. Un site déjà en ligne ne change pas.

## 01/01/2027 — Téléphone : ombres et ouverture d'un projet

- Corrigé : en qualité Économique, choisie d'office sur téléphone, le bord des ombres était crénelé depuis le 31/12. Mêmes ombres que sur ordinateur.
- « Ouvrir un projet… » accepte tous les fichiers : un téléphone peut griser un projet qu'il ne reconnaît pas comme `.json`. Un fichier qui n'est pas un projet est refusé avec un message.

## 01/01/2027 — Assemblage par Vite et simplifications

- Rien ne change à l'écran : 316 combinaisons de toits, de meubles et de salles et 35 plantes ont exactement la même géométrie et les mêmes matières qu'avant.
- La page est assemblée par Vite ; elle reste un seul fichier, qui s'ouvre sans Internet.
- Calculs écrits une seule fois : pose des meubles, repère et caissons des toits, souris et emplacements du plan 2D, formes de salle, matières communes.
- Page allégée de 77 Ko, pour revenir sous la limite de 1,5 Mo dépassée avec React : textures mieux compressées (pixels identiques), module vidéo compacté dans la page.
- Fichiers découpés : `toit`, `choisir-espace`, `barre-menus`, `editeur-texte`. Code inutilisé retiré ; 35 noms globaux au lieu de 51.

## 01/01/2027 — Interface séparée de la 3D, premiers panneaux en React

- Rien ne change à l'écran : fenêtres du visiteur, fiches d'objets, catalogue et onglet « Superposer » comparés point par point, sur ordinateur et téléphone.
- L'interface (`packages/ui/`) n'appelle plus Babylon.js : elle demande à la scène, à la galerie ou à la navigation.
- En React : fenêtres et menu du visiteur, fiches du texte, du cube, du fauteuil, de la table et des meubles (un seul composant pour toutes), catalogue,
  listes de « Superposer ».
- Corrigé : une œuvre sans site montrait encore le bouton « Site » de l'œuvre vue juste avant.
- Pas encore en React : fiche d'un tableau (sauf « Superposer »), réglages de la salle et de l'exposition, liste en tableur, éditeur de texte, introduction, plan 2D.

## 01/01/2027 — Gestes et déplacements

- Corrigé : un clic très bref sur un cube pouvait faire marcher le visiteur vers lui. Au doigt, tirer la poignée d'un texte ne fait plus bouger la vue.
- Visite, marche, fiche du visiteur, menu, langue et plan de situation ont chacun leur fichier. Cadrage, marche, recentrage, pincement, double toucher et déplacement
  des objets sont des modules typés et testés (`packages/interaction/`).

## 01/01/2027 — Calculs de la galerie en TypeScript

- Rien ne change à l'écran : 20 vues identiques au point près, et plus de 700 000 calculs comparés à l'ancien code sans différence.
- Murs, trous percés, formes du plan et leurs combinaisons, accrochage sans chevauchement, choix des toits, place des meubles et lecture des noms de
  fichiers sont des modules typés et testés sans navigateur (`packages/gallery/`, `packages/core/geometry/`, `packages/assets/`).
- La galerie n'appelle plus l'interface : elle annonce ce qui a changé, et les panneaux suivent.

## 01/01/2027 — Moteur 3D en TypeScript

- Rien ne change à l'écran : 20 vues comparées point par point à la version d'avant (fenêtres à reflets, sol, tableaux, trois qualités), aucune différence.
- Création du moteur, caméra, boucle d'affichage, lumières, matières calculées, reflets, vitres, effets d'image et ombres sont des modules typés et testés (`packages/render-engine/`).
- Trois réglages de netteté superposés n'en font plus qu'un ; les effets d'image ne sont plus créés deux fois au démarrage.

## 31/12/2026 — Cube et hauteur des murs dans le plan 2D

- **Cube** : c'est un meuble comme un autre. Dans le plan 2D, un seul outil pour tous : nom, poignée de rotation, choix à plusieurs, dimensions et orientation dans la barre du haut, ligne « Cubes » dans l'onglet Mobilier. En 3D : tourner de 15° (boutons, touche R) et dupliquer. Projets enregistrés inchangés.
- **Plan 2D** : hauteur des murs (extrusion) réglable dans la barre du haut ; Annuler et Rétablir la couvrent. Les murs ne descendent pas sous 2,4 m, ni sous l’objet le plus haut.

## 31/12/2026 — Format des projets en TypeScript

- Rien ne change à l'écran ni dans les fichiers : les projets s'ouvrent et s'enregistrent comme avant.
- La lecture, la réparation et l'écriture des projets sont maintenant en TypeScript strict (`packages/projects/serialization/format.ts`), avec les types
  communs dans `packages/core/types/projet.ts`. L'ancien `format.js` est retiré.
- Corrigé au passage : un champ nommé « constructor » ou « toString » dans un fichier était traité comme un nombre ou perdu.

## 31/12/2026 — Ombres : même rendu, moins de calculs, trois qualités

- **Rendu inchangé** : une version plus discrète des ombres a été essayée et comparée sur images ; le rendu d'avant a été préféré et gardé.
- **Verre** : la vitre d'une vitrine ne fait plus d'ombre opaque.
- **Qualité** (Murs → Ambiance & rendu photo) : Automatique, Économique, Élevée ou Ultra. Le mode automatique tient compte de l'appareil, et
  maintenant de la carte graphique : un ordinateur à carte intégrée ancienne passe en Élevée au lieu d'Ultra.
- **Moins de calculs** : marcher, cliquer ou taper ne recalcule plus les ombres ; seul un objet ou une lumière qui change le fait.
- Les réglages et les calculs sont réunis dans `packages/render-engine/lighting/` (TypeScript), avec leurs tests. Scène d'essai : `tests/scene-ombres.js`.

## 31/12/2026 — Salle saisie aussi par l'extérieur, fenêtres neuves transparentes

- **Plan 2D** : la salle a maintenant des points sur le bord extérieur de ses murs, comme sur le bord intérieur. Flèche blanche : coin ou mur
  entier ; flèche noire : poignées ; plume : ajouter ou retirer un point. L'épaisseur du mur reste de 20 cm : les deux bords bougent ensemble.
  Vu de très loin, seuls les points intérieurs s'affichent. Le cadenas « Plan 3D d'origine » protège toujours la salle.
- **Fenêtres** : une fenêtre neuve est transparente à 90 % (avant : 0 %, donc vitre blanche). Celles des projets enregistrés ne changent pas.
- **Vitres** : reflet un peu moins fort de face (38 % au lieu de 50 %), pour mieux voir dehors.
- `audit/AUDIT_OMBRES.md` : audit des ombres et plan proposé. Le code des ombres n'est pas modifié par cette version.

## 31/12/2026 — Ombres dirigées, reflets retrouvés, ouvertures transparentes dans le plan 2D

- **Ombres des meubles** (avec « Réalisme renforcé ») : plus de rond sous les pieds. L'ombre part à l'opposé de la lumière (fenêtres,
  ouvertures, projecteurs des tableaux), sombre au pied, de plus en plus floue et claire en s'éloignant.
- Avec beaucoup de meubles, ces ombres se calculent par petits lots, pour ne pas bloquer l'écran : elles peuvent apparaître un instant après les meubles.
- **Vitres** : les reflets reviennent, nets et bien visibles, sans voile blanc ni triangle de lumière ; on voit toujours dehors.
- **Plan 2D** : une ouverture ne cache plus le meuble posé dedans ou devant.

## 31/12/2026 — Mur coupé, vitres claires, pieds des meubles

- **Mur coupé par une fenêtre ou une ouverture** : plus de bande plus claire ou plus sombre entre les morceaux du mur. Les projecteurs
  des tableaux éclairent maintenant tous les morceaux à leur portée, et la texture continue de l'un à l'autre (elle était posée en miroir).
- **Vitres** (réglage « Transparence ») : on voit vraiment dehors. La vitre était un miroir presque opaque ; le triangle de lumière qui la
  blanchissait est retiré, le reflet reste net mais discret. À 0 %, la vitre reste blanche, comme avant.
- Le reflet garde son lissage quand la fenêtre du navigateur change de taille.
- **Meubles près d'une ouverture** : le bas de leurs pieds ne devient plus blanc.

## 31/12/2026 — Refonte, étape 2 : rangement

- Aucun changement dans la galerie : page identique à l'octet près.
- Le code quitte `src/` pour `packages/`, un dossier par domaine ; les bibliothèques officielles vont dans `vendor/`, la page dans `apps/web/`.
- Assemblage : `npm run assembler`. Tests rangés en `unit`, `integration`, `e2e`, `e2e-plan2d` et `performance`.

## 31/12/2026 — Refonte, étape 1 : outils

- Aucun changement dans la galerie : page identique à l'octet près.
- TypeScript, ESLint et Vitest installés à versions fixes. Une commande, `npm run verifier`, lance tous leurs contrôles.
- Les liens entre les fichiers de `src/` sont mesurés et ne peuvent plus augmenter (`outils/verifier-page.mts`).
- Documentation de départ dans `docs/`.

## 31/12/2026 — Ombres douces, reflets et tableaux nets

- **Ombres** (avec « Réalisme renforcé ») plus claires et fondues : meubles, cadres, soleil, pied des murs.
- **Défauts corrigés** : ombres déchirées au sol près des murs, pointillé au pied des plinthes, trait horizontal au sol.
- **Vitres** : reflet à la résolution de l'écran, sans pixels visibles.
- **Tableaux** : plus de voile blanc sur les tableaux éclairés ; cadres noirs vraiment noirs, même de loin.
- **Mémoire** : l'ombre d'origine d'un cube modifié est libérée.

## 31/12/2026 — Ombres réalistes

- **« Réalisme renforcé » coché par défaut** dans une exposition neuve. Un projet enregistré sans ce réglage garde son rendu.
- **Meubles ancrés au sol** (avec « Réalisme renforcé ») : l'ombre de contact est calculée d'après la forme de chaque meuble,
  sombre au pied, douce sous un plateau. Avant : une tache ronde identique pour tous.
- **Ombre portée réparée** : elle était calculée mais invisible (marge de précision de 6 m). Douce sous un plafond ; nette sous
  une verrière, dont la structure se dessine au sol.
- **Cadres** : ombre sous le tableau et sur les côtés. Taches des projecteurs aux bords fondus.
- Lumière d'ambiance et reflet du sol réduits, car ils effaçaient les ombres. Sans la case, rien ne change.

## 31/12/2026 — Babylon.js 9.40.0 dans l'artefact

- **Nouveau** : case « Réalisme renforcé » (avec « Rendu photo »), décochée par défaut. Ombres de contact
  plus marquées dans les angles, soleil plus franc, lumière d’ambiance plus faible, reflet du sol plus visible,
  métaux et surfaces lisses qui renvoient davantage la salle (bois, textiles, murs et verres inchangés).
  Décochée, la galerie est identique à avant.
- **Moteur 3D** : passage de Babylon.js 6.49.0 à 9.40.0. Aucune fonction supprimée. La page passe
  d'environ 9,6 à 14,4 millions d'octets.
- **Tests** : deux tests adaptés à la 9.40.0 (version affichée dans le diagnostic, clic tremblé).

## Avant

L'historique des versions 175 à 190 est dans `TESTS.md` et dans l'historique git.
