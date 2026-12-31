# Cartographie — Galerie 3D v190

Refaite le 25/12/2026 après le découpage par thème (la précédente, faite sur `base.html` et
`real5` à `real9`, est dans l'historique git). Les tableaux des § 4 et 5 sont calculés à partir
de l'arbre syntaxique des sources.

## 1. Assemblage et démarrage

- `index.html` est **généré** par `sh src/build.sh` : ne pas le modifier à la main. La liste
  ordonnée des fichiers est dans `build.sh` ; un fichier oublié arrête l'assemblage.
- `src/page/page.html` reçoit `src/overlay.html` (écran de chargement et de panne) et les styles de `src/styles/*.css`, à la place marquée `{{styles/nom.css}}`.
- Le programme est dans `<script id="main" type="text/plain">`. `src/page/fin.html` charge
  Babylon.js 6.49.0 (trois adresses de secours), puis l'exécute. Ce bloc n'est ni inactif ni tronqué.
- Ordre : `commun/outils` (copie de la page d'origine, moteur) → scène → fonctions de
  construction → `rebuildAll()` → boucle de rendu (`rendu/repos.js`) → étapes de
  `page/chargement.js` → fin de l'écran de chargement → reprise de la sauvegarde automatique.
- Tous les fichiers partagent la même portée. Un module complète un autre par `APRES.<nom>`,
  `OUVRIR.apres` ou `PXC.dessin`, sans remplacer ses fonctions.

## 2. Données

Fichier de projet (`projet()`, `src/projet/projet.js`) : `v` (format), `S` (salle, plan, toit),
`SF` (matières des murs et du sol), `works`, `chairs`, `blocks`, `texts`. Les champs qui
commencent par `_` sont des objets 3D : jamais enregistrés.
États de travail non enregistrés : `GE` (géométrie des murs), `PX` (plan 2D), `TX` (textures),
`sel`, `selC`, `selB`, `selT` (sélections), `mode`.

## 3. Chaînes principales

| Action | Chaîne |
|---|---|
| Ouvrir un projet | `ouvrirFichier` → `loadProject` : `migrer` → `verifierFormat` → `chargerProjet` (`lireFormat`) → `rebuildAll` → `OUVRIR.apres` ; en cas d'échec, retour à l'exposition précédente |
| Enregistrer | `enregistrerProjet` → `texteAEnregistrer` → `saveAs` → `etapes('enregistre')` |
| Modifier le plan | souris → `S.rects` → `pxApply` (reconstruit la salle) → `pxFill`, `pxDraw` |
| Modifier le toit | champ → `applyRoofState` → `S.roof` → `buildRoof` (une fois par image au plus) |
| Publier | `telechargerDossier` → `optImgs` → `splitImgs` → `makeZip`, page `PRISTINE` |
| Erreur | `signale(sujet, erreur)` → console, compteurs, journal → `diagnostic()` |

## 4. Dépendances entre modules

Une ligne utilise des noms définis dans la colonne (nombre d'utilisations distinctes, par fichier).

| utilise → | commun | interface | mobilier | oeuvres | page | plan2d | projet | rendu | salle | toit | visite |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **commun** | — |  | 8 | 25 |  | 1 |  | 4 | 3 |  | 6 |
| **interface** | 9 | — |  | 13 |  | 3 |  | 5 | 1 |  | 5 |
| **mobilier** | 101 |  | — | 34 |  | 25 |  | 78 | 12 | 2 | 5 |
| **oeuvres** | 40 |  | 12 | — |  | 5 |  | 20 | 38 |  | 5 |
| **page** | 2 |  | 1 |  | — |  |  | 4 |  |  |  |
| **plan2d** | 65 |  | 26 | 55 |  | — | 4 | 40 | 29 |  | 17 |
| **projet** | 17 |  | 8 | 24 |  | 5 | — | 9 | 7 |  | 4 |
| **rendu** | 38 |  | 11 | 10 |  | 3 | 2 | — | 13 | 3 | 5 |
| **salle** | 44 |  | 19 | 49 |  | 10 |  | 36 | — | 1 | 7 |
| **toit** | 46 |  | 15 | 24 |  | 7 |  | 40 | 16 | — |  |
| **visite** | 21 |  | 7 | 37 |  | 1 |  | 6 | 11 |  | — |

Lecture : `commun`, `rendu` et `salle` forment le socle. Les dépendances en boucle
(`salle` ↔ `oeuvres`, `rendu` ↔ `mobilier`) sont le principal obstacle à des modules
étanches : un mur doit écarter ses tableaux, un tableau doit connaître son mur.
47 noms passent encore par `window.*`.

## 5. Noms globaux : 795, dont 587 fonctions

Aucun n'est inutilisé : chacun est lu ailleurs qu'à sa définition.
« Utilisé par » : autres modules seulement.

### commun — Outils partagés : nombres, géométrie, notifications, journal des erreurs, souris 3D

| Nom | Fichier:ligne | Taille | Utilisé par |
|---|---|---|---|
| `$` | outils.js:11 | 33 | interface, mobilier, oeuvres, plan2d, projet, rendu, salle, toit, visite |
| `notify` | outils.js:11 | 612 | mobilier, oeuvres, plan2d, projet, rendu, salle, toit |
| `esc` | outils.js:11 | 64 | interface, oeuvres, plan2d, projet, salle, visite |
| `signale` | outils.js:13 | 272 | interface, mobilier, oeuvres, page, plan2d, projet, rendu, salle, toit, visite |
| `diagnostic` | outils.js:20 | 1129 |  |
| `copierDiagnostic` | outils.js:24 | 396 | interface |
| `refusLecture` | outils.js:27 | 114 | oeuvres |
| `V` | outils.js:30 | 37 | mobilier, oeuvres, plan2d, rendu, salle, toit, visite |
| `col` | outils.js:30 | 54 | mobilier, plan2d, rendu, salle, toit |
| `ptIn` | outils.js:32 | 168 | plan2d, toit |
| `aireP` | outils.js:34 | 106 | plan2d, salle, toit |
| `mixP` | outils.js:35 | 53 | salle, toit |
| `coupeP` | outils.js:36 | 276 | toit |
| `decaleP` | outils.js:37 | 339 | salle |
| `inField` | outils.js:39 | 85 | mobilier, oeuvres, plan2d, visite |
| `pxAct` | outils.js:41 | 80 | mobilier, plan2d |
| `num` | outils.js:43 | 45 | mobilier, oeuvres, plan2d, salle, toit |
| `rd3` | outils.js:43 | 30 | plan2d |
| `imgOf` | outils.js:45 | 92 | projet |
| `badImg` | outils.js:45 | 104 |  |
| `lireFic` | outils.js:47 | 117 | mobilier |
| `lireImg` | outils.js:49 | 275 | oeuvres, projet, salle, toit |
| `fileImg` | outils.js:51 | 152 | mobilier, plan2d |
| `fitCv` | outils.js:53 | 256 | oeuvres, projet, toit |
| `pbr` | outils.js:54 | 119 | mobilier, oeuvres, rendu, salle, toit |
| `Box` | outils.js:55 | 55 | mobilier, oeuvres, rendu, salle, toit |
| `cnv` | outils.js:56 | 83 | mobilier, oeuvres, rendu, salle, toit |
| `nrm` | outils.js:57 | 442 | mobilier, rendu, salle, toit |
| `TT` | outils.js:61 | 137 | mobilier, oeuvres, rendu, salle, toit |
| `grain` | outils.js:62 | 323 | mobilier, rendu |
| `contour` | outils.js:64 | 483 | projet |

### interface — Menu du haut, onglets, couleurs, éditeur de texte

| Nom | Fichier:ligne | Taille | Utilisé par |
|---|---|---|---|
| `rtClean` | editeur-texte.js:2 | 1462 |  |
| `rtText` | editeur-texte.js:10 | 267 |  |
| `aboutHTML` | editeur-texte.js:11 | 79 |  |

### mobilier — Meubles, plantes, cubes, formes 3D importées, matières par partie

| Nom | Fichier:ligne | Taille | Utilisé par |
|---|---|---|---|
| `bkGrain` | banc.js:6 | 968 |  |
| `bkFine` | banc.js:14 | 127 |  |
| `bkMat` | banc.js:15 | 836 |  |
| `bkFrame` | banc.js:23 | 229 |  |
| `bkOak` | banc.js:24 | 113 |  |
| `bkRBox` | banc.js:26 | 1848 |  |
| `bkHex` | banc.js:40 | 67 |  |
| `bkThread` | banc.js:41 | 310 |  |
| `rzBenchK` | banc.js:42 | 1673 |  |
| `bkSel` | banc.js:66 | 459 |  |
| `rbox` | canapes.js:2 | 1128 |  |
| `sfMat` | canapes.js:7 | 1014 |  |
| `rzSofa` | canapes.js:12 | 2225 |  |
| `rzShadows` | chaises-bois.js:12 | 210 |  |
| `plate` | chaises-tables.js:1 | 711 |  |
| `tube` | chaises-tables.js:5 | 468 |  |
| `placeChair` | chaises-tables.js:8 | 65 | plan2d |
| `faTint` | chaises-tables.js:23 | 173 | salle |
| `pillow` | chaises-tables.js:25 | 1643 |  |
| `fabCv` | chaises-tables.js:36 | 1263 |  |
| `tex` | chaises-tables.js:43 | 78 | rendu |
| `neutCv` | chaises-tables.js:46 | 585 |  |
| `neutUrl` | chaises-tables.js:48 | 410 |  |
| `REPET` | chaises-tables.js:51 | 43 |  |
| `fmMat` | chaises-tables.js:53 | 1419 |  |
| `wtube` | chaises-tables.js:62 | 561 |  |
| `wball` | chaises-tables.js:64 | 175 |  |
| `FD` | chaises-tables.js:65 | 153 |  |
| `fauteuil` | chaises-tables.js:66 | 1499 |  |
| `tbMat` | chaises-tables.js:78 | 498 |  |
| `table` | chaises-tables.js:82 | 1083 |  |
| `buildChairs` | chaises-tables.js:89 | 51 | plan2d, rendu, salle, toit |
| `meubles` | chaises-tables.js:90 | 1634 |  |
| `etatMeuble` | chaises-tables.js:99 | 41 |  |
| `noterPoses` | chaises-tables.js:99 | 78 | toit |
| `meublesNouvelleSalle` | chaises-tables.js:100 | 349 | salle |
| `rayonAuSol` | chaises-tables.js:103 | 173 |  |
| `ramenerDansLaSalle` | chaises-tables.js:104 | 860 | salle |
| `defChairs` | chaises-tables.js:110 | 343 |  |
| `fillUI` | chaises-tables.js:112 | 522 | plan2d, projet, salle |
| `softCv` | depart.js:8 | 187 |  |
| `shMat` | depart.js:9 | 370 | salle |
| `sunList` | depart.js:12 | 329 | oeuvres, toit |
| `selChair` | deplacer.js:1 | 105 | commun, rendu |
| `groundPt` | deplacer.js:3 | 269 | commun |
| `moveChair` | deplacer.js:5 | 949 | commun |
| `glisserMeuble` | deplacer.js:11 | 417 |  |
| `rot` | deplacer.js:14 | 46 |  |
| `uvMetres` | deplacer.js:22 | 351 |  |
| `buildBlocks` | deplacer.js:24 | 47 | plan2d, salle, toit |
| `cubes` | deplacer.js:25 | 926 |  |
| `fillBlock` | deplacer.js:32 | 301 |  |
| `selBlock` | deplacer.js:33 | 151 | commun |
| `efF` | fauteuil.js:2 | 36 |  |
| `efLoad` | fauteuil.js:3 | 191 |  |
| `efApply` | fauteuil.js:4 | 80 |  |
| `efImg` | fauteuil.js:10 | 150 |  |
| `lounge` | fauteuils-chaises-v188.js:22 | 1090 |  |
| `shellChair` | fauteuils-chaises-v188.js:30 | 2723 |  |
| `canteen` | fauteuils-chaises-v188.js:50 | 513 |  |
| `woodTable` | fauteuils-chaises-v188.js:54 | 501 |  |
| `m3Loaders` | formes-importees.js:4 | 791 |  |
| `m3B64` | formes-importees.js:7 | 141 |  |
| `m3Parse` | formes-importees.js:8 | 3697 |  |
| `m3Load` | formes-importees.js:22 | 1134 |  |
| `m3Mat` | formes-importees.js:29 | 469 |  |
| `plModele` | formes-importees.js:32 | 1689 |  |
| `m3Import` | formes-importees.js:40 | 2005 |  |
| `m3Parse3ds` | formes-importees.js:54 | 2558 |  |
| `plForme` | formes-importees.js:72 | 777 |  |
| `rzMat` | objets.js:2 | 123 |  |
| `rzP` | objets.js:3 | 169 |  |
| `rzLeatherN` | objets.js:4 | 114 |  |
| `rzL` | objets.js:14 | 31 |  |
| `RZD` | objets.js:16 | 58 | plan2d, visite |
| `rzFrame` | objets.js:17 | 115 |  |
| `rzTube` | objets.js:18 | 413 |  |
| `rzMesh` | objets.js:20 | 275 |  |
| `rzCushion` | objets.js:22 | 1644 |  |
| `rzLeather` | objets.js:31 | 294 |  |
| `rzBench` | objets.js:32 | 691 |  |
| `rzMono` | objets.js:38 | 834 |  |
| `rzPlinth` | objets.js:42 | 2288 |  |
| `rzLeafTex` | objets.js:50 | 953 |  |
| `rzTree` | objets.js:54 | 2464 |  |
| `rzPosts` | objets.js:66 | 1071 |  |
| `rzDesk` | objets.js:71 | 1180 |  |
| `rzVitrine` | objets.js:77 | 725 |  |
| `pgAcc` | plantes-detaillees.js:4 | 41 |  |
| `pgMesh` | plantes-detaillees.js:5 | 300 |  |
| `pgBlade` | plantes-detaillees.js:7 | 587 |  |
| `pgTube` | plantes-detaillees.js:12 | 987 |  |
| `pgLathe` | plantes-detaillees.js:19 | 499 |  |
| `pgM` | plantes-detaillees.js:22 | 136 |  |
| `pgLeafTex` | plantes-detaillees.js:24 | 3186 | page |
| `pgStemM` | plantes-detaillees.js:39 | 267 |  |
| `pgPlant` | plantes-detaillees.js:49 | 7355 |  |
| `pgPotM` | plantes-detaillees.js:84 | 2081 |  |
| `pgPot` | plantes-detaillees.js:98 | 4523 |  |
| `rzPlant` | plantes-detaillees.js:119 | 680 |  |
| `pgTreeLeafMesh` | plantes.js:4 | 1110 |  |
| `pgTree` | plantes.js:9 | 3708 |  |
| `pgArbre` | plantes.js:28 | 201 |  |
| `tbF` | table.js:2 | 36 |  |
| `tbLoad` | table.js:3 | 544 |  |
| `tbApply` | table.js:5 | 80 |  |

### oeuvres — Tableaux, piles, emplacements, vidéos, textes, fiches

| Nom | Fichier:ligne | Taille | Utilisé par |
|---|---|---|---|
| `SL` | emplacements.js:1 | 908 | plan2d, projet, salle, toit, visite |
| `slotMatch` | emplacements.js:6 | 149 | plan2d, projet, salle, visite |
| `xmat` | emplacements.js:7 | 96 | commun, plan2d |
| `ON` | emplacements.js:9 | 45 | plan2d, visite |
| `autoOrder` | emplacements.js:10 | 468 |  |
| `winR` | emplacements.js:16 | 136 |  |
| `surMemeMur` | emplacements.js:18 | 120 |  |
| `winHit` | emplacements.js:19 | 198 |  |
| `hx` | emplacements.js:20 | 108 | interface, mobilier, plan2d, projet, rendu, salle, toit |
| `hits` | emplacements.js:21 | 215 | plan2d, projet, salle, visite |
| `freeA` | emplacements.js:22 | 439 | plan2d, projet, salle |
| `voisinsEcartes` | emplacements.js:26 | 690 |  |
| `taille` | emplacements.js:34 | 66 |  |
| `ajusterTaille` | emplacements.js:36 | 1483 |  |
| `freeSpot` | emplacements.js:49 | 559 | salle |
| `placeFree` | emplacements.js:52 | 438 | plan2d, projet, salle, visite |
| `dxBind` | emplacements.js:55 | 240 | salle |
| `dxDrop` | emplacements.js:56 | 292 | commun, salle |
| `iconMat` | emplacements.js:58 | 586 |  |
| `crossAct` | emplacements.js:60 | 293 | commun |
| `crossMatN` | emplacements.js:63 | 653 |  |
| `numMatN` | emplacements.js:67 | 545 |  |
| `lblY` | emplacements.js:72 | 127 |  |
| `placeLbl` | emplacements.js:73 | 476 |  |
| `buildCrosses` | emplacements.js:76 | 1265 | visite |
| `cur` | fiche.js:1 | 33 | mobilier, plan2d, salle, toit, visite |
| `place` | fiche.js:2 | 191 |  |
| `dragMove` | fiche.js:3 | 1229 | commun |
| `syncPanel` | fiche.js:9 | 49 | commun, mobilier, plan2d, projet, salle, toit, visite |
| `panneau` | fiche.js:10 | 986 |  |
| `select` | fiche.js:12 | 100 | commun, visite |
| `oterOeuvre` | fiche.js:13 | 100 | visite |
| `del` | fiche.js:14 | 48 | projet |
| `finTaille` | fiche.js:19 | 225 |  |
| `retailler` | fiche.js:22 | 69 |  |
| `pasteTo` | fiche.js:25 | 166 |  |
| `UN` | fiche.js:33 | 26 |  |
| `uv` | fiche.js:33 | 34 | mobilier, salle, toit |
| `SKH` | oeuvres.js:8 | 56 | mobilier, salle, toit |
| `applyPlinth` | oeuvres.js:9 | 789 | salle |
| `rich` | oeuvres.js:16 | 91 | visite |
| `updTitle` | oeuvres.js:17 | 44 | interface, mobilier, visite |
| `titre` | oeuvres.js:18 | 190 |  |
| `mkTex` | oeuvres.js:19 | 137 |  |
| `side` | oeuvres.js:20 | 399 | mobilier, plan2d, salle, toit |
| `buildWorks` | oeuvres.js:25 | 52 | commun, plan2d, projet, salle, toit, visite |
| `accrocher` | oeuvres.js:26 | 4541 |  |
| `updLights` | oeuvres.js:58 | 696 |  |
| `Bloc` | piles.js:6 | 1072 | plan2d |
| `blocs` | piles.js:27 | 355 | plan2d, salle |
| `bloc` | piles.js:31 | 147 | plan2d |
| `verifierPiles` | piles.js:33 | 276 | projet |
| `tenirPiles` | piles.js:38 | 625 |  |
| `oterReperes` | piles.js:44 | 236 | plan2d |
| `metres` | piles.js:45 | 66 |  |
| `changerPile` | piles.js:47 | 1172 |  |
| `empiler` | piles.js:60 | 518 |  |
| `echanger` | piles.js:66 | 139 |  |
| `sortirDePile` | piles.js:68 | 399 |  |
| `dessin` | superposer.js:7 | 1157 |  |
| `remplir` | superposer.js:15 | 1464 | projet |
| `IM` | textes.js:4 | 109 |  |
| `buildTexts` | textes.js:5 | 3136 | commun, interface, plan2d, salle, toit |
| `fillText` | textes.js:23 | 350 | commun, interface |
| `selText` | textes.js:24 | 85 | commun, interface |
| `viewTarget` | textes.js:26 | 399 | mobilier, rendu, salle |
| `newText` | textes.js:29 | 315 |  |
| `dupText` | textes.js:30 | 207 |  |
| `renderLines` | textes.js:44 | 24 | interface |
| `trMove` | textes.js:45 | 420 | commun |
| `fmt` | videos.js:2 | 84 | mobilier |
| `vidApply` | videos.js:3 | 369 |  |
| `vidOf` | videos.js:6 | 46 |  |
| `addVideos` | videos.js:7 | 1383 |  |
| `vpTick` | videos.js:21 | 1668 |  |
| `vidK` | videos.js:34 | 22 |  |
| `vidV` | videos.js:34 | 60 |  |
| `vidFrame` | videos.js:35 | 145 |  |

### page — Page HTML et styles, démarrage

| Nom | Fichier:ligne | Taille | Utilisé par |
|---|---|---|---|

### plan2d — Éditeur de plan `#plx` : dessin, souris, historique, cotes, menus

| Nom | Fichier:ligne | Taille | Utilisé par |
|---|---|---|---|
| `save` | barre-menus.js:24 | 341 | mobilier |
| `openFile` | barre-menus.js:28 | 380 |  |
| `build` | barre-menus.js:103 | 1036 |  |
| `trim` | barre-menus.js:110 | 59 |  |
| `hl` | barre-menus.js:111 | 336 | mobilier, salle, visite |
| `ouvrirMenu` | barre-menus.js:113 | 276 |  |
| `fermerMenu` | barre-menus.js:114 | 154 |  |
| `run` | barre-menus.js:115 | 258 |  |
| `help` | barre-menus.js:140 | 1415 |  |
| `pvFit` | barre-menus.js:166 | 717 |  |
| `pvCut` | barre-menus.js:170 | 320 |  |
| `rect` | barre-menus.js:171 | 465 |  |
| `placerApercu` | barre-menus.js:174 | 418 |  |
| `attach` | barre-menus.js:176 | 180 |  |
| `detach` | barre-menus.js:177 | 302 |  |
| `pvShow` | barre-menus.js:178 | 165 |  |
| `pvBig` | barre-menus.js:179 | 102 |  |
| `setTy` | barre-menus.js:230 | 311 |  |
| `gen` | barre-menus.js:233 | 1668 | rendu |
| `paint` | barre-menus.js:248 | 617 |  |
| `draw` | barre-menus.js:252 | 104 | salle |
| `live` | barre-menus.js:254 | 391 | interface |
| `create` | barre-menus.js:256 | 391 |  |
| `holePolys` | barre-menus.js:259 | 590 |  |
| `holes` | barre-menus.js:262 | 2040 | salle, toit |
| `showForms` | barre-menus.js:273 | 219 |  |
| `fmTabSet` | barre-menus.js:274 | 194 |  |
| `lyLoad` | champs.js:51 | 198 |  |
| `pxRestore` | champs.js:58 | 1187 |  |
| `pxEnter` | champs.js:72 | 347 |  |
| `echelleFormes` | champs.js:77 | 82 | salle |
| `colors3D` | modele.js:2 | 162 |  |
| `pxApply` | modele.js:3 | 1026 |  |
| `lieu` | modele.js:13 | 40 |  |
| `reperesAFaire` | modele.js:15 | 465 |  |
| `slotAdopt` | modele.js:17 | 875 | projet |
| `pxRemove` | modele.js:23 | 405 |  |
| `orLk` | modele.js:26 | 185 |  |
| `shLk` | modele.js:27 | 96 |  |
| `orMsg` | modele.js:28 | 296 |  |
| `pxDelete` | modele.js:29 | 264 |  |
| `pxCreate` | modele.js:30 | 133 |  |
| `remapEdges` | modele.js:33 | 242 |  |
| `baseRemap` | modele.js:35 | 351 |  |
| `addVertex` | modele.js:38 | 227 |  |
| `delVertex` | modele.js:39 | 299 |  |
| `pxPath` | modele.js:42 | 1040 |  |
| `pxAlign` | modele.js:48 | 1265 |  |
| `pxOri` | modele.js:56 | 51 |  |
| `pxNorm` | modele.js:56 | 56 |  |
| `pxRot` | modele.js:57 | 302 |  |
| `pxFlip` | modele.js:58 | 521 |  |
| `pxRep` | modele.js:61 | 492 |  |
| `pxDup` | modele.js:64 | 33 |  |
| `pxFit` | modele.js:65 | 463 |  |
| `zoomAt` | modele.js:68 | 171 |  |
| `rotQ` | orientation.js:11 | 437 |  |
| `fillR` | orientation.js:82 | 2042 |  |
| `thumb` | panneaux.js:5 | 319 |  |
| `pxLayers` | panneaux.js:6 | 1659 |  |
| `lyFill` | panneaux.js:15 | 362 |  |
| `polyArea` | panneaux.js:17 | 32 |  |
| `hexOk` | panneaux.js:19 | 189 |  |
| `toRGB` | panneaux.js:20 | 76 |  |
| `fromRGB` | panneaux.js:20 | 118 |  |
| `pxSetColor` | panneaux.js:21 | 245 |  |
| `colFill` | panneaux.js:22 | 450 |  |
| `ordFill` | panneaux.js:26 | 1091 |  |
| `ordMove` | panneaux.js:29 | 258 |  |
| `ordAfter` | panneaux.js:30 | 150 | oeuvres |
| `pxFill` | panneaux.js:31 | 46 | mobilier, projet |
| `pxFiche` | panneaux.js:32 | 1266 |  |
| `doorFill` | panneaux.js:44 | 567 |  |
| `slFill` | panneaux.js:47 | 788 |  |
| `pxMsg` | panneaux.js:57 | 157 | mobilier |
| `pxStatus` | panneaux.js:58 | 311 |  |
| `pxCursor` | panneaux.js:59 | 225 |  |
| `setTool` | panneaux.js:60 | 88 |  |
| `pdFinish` | panneaux.js:74 | 658 |  |
| `pxN` | plan.js:2 | 75 |  |
| `wallHolders` | plan.js:3 | 56 |  |
| `baseK` | plan.js:5 | 90 |  |
| `baseE` | plan.js:5 | 51 |  |
| `doorBegin` | plan.js:7 | 66 |  |
| `doorEnd` | plan.js:8 | 71 |  |
| `doorMut` | plan.js:9 | 51 |  |
| `pxState` | plan.js:11 | 231 |  |
| `pxSnap` | plan.js:11 | 13 |  |
| `rd2` | plan.js:14 | 28 | mobilier, salle |
| `fmN` | plan.js:14 | 58 |  |
| `W_` | plan.js:15 | 22 |  |
| `H_` | plan.js:15 | 23 |  |
| `sx` | plan.js:16 | 31 | mobilier, oeuvres, rendu, salle, toit |
| `sz` | plan.js:16 | 31 | commun, mobilier, oeuvres, projet, rendu, toit |
| `wx` | plan.js:16 | 31 | mobilier |
| `wz` | plan.js:16 | 32 | mobilier |
| `pxSize` | plan.js:17 | 134 |  |
| `shName` | plan.js:19 | 105 |  |
| `shapeBase` | plan.js:21 | 968 |  |
| `shapePoly` | plan.js:30 | 53 |  |
| `bboxOf` | plan.js:31 | 160 |  |
| `setPts` | plan.js:32 | 185 |  |
| `toPoly` | plan.js:33 | 59 |  |
| `newPoly` | plan.js:34 | 81 |  |
| `pxPt` | plan.js:37 | 87 | mobilier |
| `snapV` | plan.js:38 | 237 |  |
| `snapMove` | plan.js:40 | 421 |  |
| `selBox` | plan.js:43 | 188 |  |
| `pxHandles` | plan.js:44 | 226 | mobilier |
| `inPoly` | plan.js:46 | 31 |  |
| `segDist` | plan.js:47 | 176 |  |
| `pxHit` | plan.js:48 | 307 |  |
| `edgeHit` | plan.js:49 | 374 |  |
| `vtxHit` | plan.js:51 | 176 |  |
| `guideHit` | plan.js:52 | 149 |  |
| `pxCapOrig` | plan.js:54 | 295 |  |
| `lyImg` | plan.js:56 | 202 |  |
| `pathP` | plan.js:58 | 116 |  |
| `rulerSteps` | plan.js:60 | 126 |  |
| `pxRulers` | plan.js:61 | 1292 |  |
| `slotsNow` | plan.js:70 | 50 |  |
| `skm` | plan.js:70 | 74 |  |
| `slotMatches` | plan.js:71 | 122 |  |
| `slotPts` | plan.js:72 | 247 |  |
| `numeros` | plan.js:74 | 144 |  |
| `pxSlots` | plan.js:75 | 2118 |  |
| `slotHit` | plan.js:87 | 465 |  |
| `wallAt` | plan.js:89 | 332 |  |
| `slotSpread` | plan.js:93 | 3424 |  |
| `aRanger` | plan.js:118 | 187 |  |
| `slotCommit` | plan.js:119 | 639 |  |
| `slotAdd` | plan.js:120 | 226 |  |
| `slotDel` | plan.js:121 | 200 |  |
| `slotDepart` | plan.js:123 | 136 |  |
| `gardeDepart` | plan.js:125 | 321 |  |
| `slotStart` | plan.js:127 | 354 |  |
| `slotG` | plan.js:129 | 54 |  |
| `slotRows` | plan.js:130 | 199 |  |
| `slotApplyWall` | plan.js:131 | 436 |  |
| `slotApply` | plan.js:134 | 368 |  |
| `slotReorg` | plan.js:135 | 1433 |  |
| `slotSpaceSel` | plan.js:146 | 738 |  |
| `lumOf` | plan.js:150 | 162 |  |
| `doorSeg` | plan.js:151 | 509 |  |
| `pxDoorDraw` | plan.js:154 | 832 |  |
| `pxOrigDraw` | plan.js:158 | 840 |  |
| `pxEtapes` | plan.js:168 | 107 |  |
| `pxDraw` | plan.js:169 | 66 | mobilier, projet |
| `pxDessin` | plan.js:170 | 3967 |  |
| `pxRedraw` | plan.js:195 | 82 |  |
| `doorFromPoint2` | souris.js:3 | 368 |  |
| `doorClamp` | souris.js:4 | 142 |  |
| `doorFromPoint` | souris.js:5 | 472 |  |
| `pxMarquee` | souris.js:7 | 854 |  |

### projet — Enregistrer, ouvrir, migrer, sauvegarde automatique, publier

| Nom | Fichier:ligne | Taille | Utilisé par |
|---|---|---|---|
| `askName` | enregistrer-sous.js:3 | 1136 |  |
| `cleanName` | enregistrer-sous.js:8 | 113 |  |
| `inViewer` | enregistrer-sous.js:10 | 69 |  |
| `dlNS` | enregistrer-sous.js:11 | 122 |  |
| `dlSave` | enregistrer-sous.js:12 | 579 |  |
| `saveAs` | enregistrer-sous.js:16 | 118 | plan2d |
| `ecrire` | enregistrer-sous.js:17 | 1039 |  |
| `migrer` | projet.js:5 | 318 |  |
| `projet` | projet.js:7 | 186 |  |
| `projectText` | projet.js:7 | 40 |  |
| `texteAEnregistrer` | projet.js:9 | 564 |  |
| `enregistrerProjet` | projet.js:11 | 120 | plan2d |
| `ouvrirFichier` | projet.js:15 | 612 | plan2d |
| `sain` | projet.js:31 | 614 |  |
| `teinte` | projet.js:35 | 58 |  |
| `objet` | projet.js:35 | 52 |  |
| `sans` | projet.js:35 | 86 |  |
| `salleSaine` | projet.js:36 | 131 |  |
| `surfacesSaines` | projet.js:36 | 133 |  |
| `loadProject` | projet.js:37 | 270 |  |
| `chargerProjet` | projet.js:40 | 1875 |  |
| `tailleDepart` | projet.js:51 | 178 |  |
| `crc32` | publier.js:2 | 265 |  |
| `makeZip` | publier.js:3 | 1294 |  |
| `wpCode` | publier.js:9 | 1103 |  |
| `joCode` | publier.js:19 | 1069 |  |
| `optImgs` | publier.js:24 | 1287 |  |
| `splitImgs` | publier.js:35 | 679 |  |
| `htmlPublier` | publier.js:42 | 4048 |  |
| `modeEmploi` | publier.js:66 | 1399 |  |
| `telechargerDossier` | publier.js:68 | 2129 |  |

### rendu — Moteur Babylon.js : scène, matières, ombres, reflets, effets, qualité, repos, grandes photos

| Nom | Fichier:ligne | Taille | Utilisé par |
|---|---|---|---|
| `rzCenter` | ambiances.js:10 | 247 | mobilier, toit |
| `rzFree` | ambiances.js:11 | 261 | mobilier, toit |
| `rzAmb` | ambiances.js:12 | 1388 |  |
| `rzEnvRefresh` | ambiances.js:21 | 81 | toit |
| `rzUI` | ambiances.js:24 | 394 |  |
| `rzSet` | ambiances.js:27 | 71 |  |
| `rzSel` | ambiances.js:52 | 100 | mobilier |
| `rzChamps` | ambiances.js:53 | 593 |  |
| `rzRand` | photo.js:4 | 93 | mobilier, toit |
| `rzN` | photo.js:5 | 60 | mobilier, toit |
| `rzClamp` | photo.js:6 | 28 | mobilier, toit |
| `rzFloorGloss` | photo.js:53 | 73 |  |
| `rzFloor` | photo.js:54 | 1259 |  |
| `DEVQ` | photo.js:63 | 161 |  |
| `rzPipe` | photo.js:66 | 1448 |  |
| `rzEnv` | photo.js:79 | 1409 | page |
| `rzCove` | photo.js:87 | 167 |  |
| `rzGorge` | photo.js:88 | 1840 |  |
| `rzWeave` | photo.js:102 | 334 |  |
| `rzLeger` | photo.js:106 | 79 |  |
| `rzCanvases` | photo.js:107 | 732 |  |
| `laisseJour` | scene.js:13 | 150 | toit |
| `lumiereJour` | scene.js:14 | 170 | mobilier, toit |
| `sf` | scene.js:30 | 121 | mobilier, plan2d, salle, toit |
| `cp` | scene.js:31 | 82 | mobilier, oeuvres, salle, toit |
| `tnoise` | scene.js:40 | 551 |  |
| `fbm` | scene.js:43 | 318 |  |
| `toC` | scene.js:44 | 221 | mobilier, toit |
| `gry` | scene.js:45 | 93 | mobilier, toit |
| `wmat` | scene.js:59 | 119 | salle, toit |

### salle — Murs, sol, fenêtres, espaces proposés, géométrie des murs

| Nom | Fichier:ligne | Taille | Utilisé par |
|---|---|---|---|
| `spDraw` | choisir-espace.js:28 | 66 |  |
| `vignette` | choisir-espace.js:29 | 7988 | oeuvres |
| `sp3Pick` | choisir-espace.js:122 | 43 |  |
| `choisir` | choisir-espace.js:123 | 618 |  |
| `sp3Apply` | choisir-espace.js:127 | 85 |  |
| `poserEspace` | choisir-espace.js:128 | 1123 |  |
| `sp3Open` | choisir-espace.js:137 | 144 |  |
| `sp3Close` | choisir-espace.js:138 | 45 |  |
| `sprEngine` | choisir-espace.js:146 | 608 |  |
| `sprTex` | choisir-espace.js:149 | 1023 |  |
| `sprEar` | choisir-espace.js:155 | 567 |  |
| `sprMesh` | choisir-espace.js:158 | 805 |  |
| `sprPrism` | choisir-espace.js:163 | 505 |  |
| `sprBuild` | choisir-espace.js:167 | 5128 |  |
| `sprRender` | choisir-espace.js:206 | 406 |  |
| `sprPump` | choisir-espace.js:208 | 291 |  |
| `sprOne` | choisir-espace.js:209 | 2330 |  |
| `spPhoto` | choisir-espace.js:224 | 701 |  |
| `maquette` | choisir-espace.js:227 | 350 |  |
| `winFrameMat` | fenetres.js:2 | 47 |  |
| `winGlassMat` | fenetres.js:2 | 354 |  |
| `winFX` | fenetres.js:4 | 1002 |  |
| `winAdd` | fenetres.js:7 | 420 |  |
| `winUI` | fenetres.js:8 | 4433 | plan2d |
| `winRelocate` | fenetres.js:33 | 427 | plan2d |
| `HL` | geometrie.js:2 | 189 | plan2d, toit, visite |
| `PL` | geometrie.js:3 | 195 | mobilier, plan2d, toit |
| `nO` | geometrie.js:4 | 27 | oeuvres, visite |
| `pos` | geometrie.js:4 | 85 | mobilier, oeuvres, plan2d, rendu, toit, visite |
| `suiteMur` | geometrie.js:10 | 627 | oeuvres |
| `surSuite` | geometrie.js:15 | 94 | oeuvres |
| `calerSuite` | geometrie.js:16 | 156 | oeuvres |
| `bordMur` | geometrie.js:18 | 318 | oeuvres, plan2d, projet |
| `angleRentrant` | geometrie.js:22 | 378 |  |
| `tropEtroit` | geometrie.js:25 | 52 | plan2d |
| `creuxMur` | geometrie.js:27 | 468 | oeuvres |
| `inTri` | geometrie.js:30 | 185 |  |
| `tri` | geometrie.js:31 | 500 | toit |
| `poly` | geometrie.js:35 | 467 | plan2d, rendu, visite |
| `etapes` | geometrie.js:41 | 107 | mobilier, oeuvres, projet, visite |
| `applySurf` | geometrie.js:42 | 60 | rendu, toit |
| `habiller` | geometrie.js:43 | 1020 |  |
| `applyAll` | geometrie.js:50 | 92 | rendu |
| `fillSurf` | geometrie.js:51 | 244 | rendu |
| `loadSurf` | geometrie.js:53 | 300 |  |
| `spawn` | geometrie.js:54 | 392 | mobilier, projet, visite |
| `ish` | geometrie.js:55 | 178 | toit |
| `vaMesh` | geometrie.js:58 | 287 | rendu |
| `aoStrip` | geometrie.js:60 | 152 |  |
| `doorGlow` | geometrie.js:62 | 485 |  |
| `buildRoom` | murs-sol.js:1 | 45 | mobilier, plan2d |
| `prismeMur` | murs-sol.js:3 | 2380 |  |
| `lisserAngles` | murs-sol.js:18 | 734 |  |
| `poserFenetre` | murs-sol.js:25 | 2022 |  |
| `morceauMur` | murs-sol.js:37 | 2821 |  |
| `murArete` | murs-sol.js:50 | 1102 |  |
| `murRond` | murs-sol.js:60 | 863 |  |
| `aretes` | murs-sol.js:65 | 1263 | plan2d |
| `memeLigne` | murs-sol.js:74 | 110 |  |
| `surMur` | murs-sol.js:75 | 51 |  |
| `suivreCouleurs` | murs-sol.js:77 | 491 | plan2d |
| `suivreMurs` | murs-sol.js:81 | 629 | plan2d |
| `bornerY` | murs-sol.js:87 | 53 | oeuvres |
| `tenirObjet` | murs-sol.js:89 | 264 |  |
| `tenirTexte` | murs-sol.js:92 | 48 | oeuvres |
| `tenirSurMurs` | murs-sol.js:94 | 515 | plan2d |
| `reposerTexte` | murs-sol.js:98 | 316 |  |
| `salle` | murs-sol.js:100 | 2084 |  |
| `bakeFloor` | murs-sol.js:116 | 1550 |  |
| `linePts` | murs-sol.js:126 | 612 |  |
| `curvePts` | murs-sol.js:133 | 414 |  |
| `svgPlan` | murs-sol.js:136 | 2275 |  |
| `sk` | reglages.js:1 | 60 | toit |
| `ks` | reglages.js:2 | 91 | rendu |
| `wallName` | reglages.js:4 | 60 |  |
| `selWall` | reglages.js:6 | 167 | commun |
| `buildGuides` | reglages.js:9 | 514 | oeuvres |
| `buildSelGuides` | reglages.js:11 | 468 | oeuvres |
| `buildStartMarker` | reglages.js:14 | 732 | oeuvres |
| `buildWallLabels` | reglages.js:19 | 993 | oeuvres |
| `edgeM` | reglages.js:30 | 110 |  |
| `edgeCol` | reglages.js:31 | 57 |  |
| `weRe` | reglages.js:32 | 79 |  |
| `weSet` | reglages.js:33 | 266 |  |
| `planChanged` | reglages.js:45 | 709 |  |
| `poserPlan` | reglages.js:48 | 134 |  |
| `rebuildAll` | reglages.js:49 | 145 | projet, toit |
| `borner` | reglages.js:70 | 497 |  |

### toit — Formes de toit, plafonds, verrières, raccords, réglages (`applyRoofState`)

| Nom | Fichier:ligne | Taille | Utilisé par |
|---|---|---|---|
| `roofDetails` | formes-realistes.js:50 | 6140 |  |
| `ctConv` | plafonds-detailles.js:13 | 151 | mobilier |
| `ctMesh` | plafonds-detailles.js:14 | 986 |  |
| `ctOff` | plafonds-detailles.js:20 | 338 |  |
| `ctSlab` | plafonds-detailles.js:23 | 878 |  |
| `ctBeam` | plafonds-detailles.js:28 | 329 |  |
| `ctMat` | plafonds-detailles.js:29 | 75 |  |
| `ctPlaster` | plafonds-detailles.js:30 | 366 |  |
| `ctBlack` | plafonds-detailles.js:31 | 110 |  |
| `ctGlowM` | plafonds-detailles.js:32 | 296 |  |
| `ctSkies` | plafonds-detailles.js:34 | 1093 |  |
| `ctSpot` | plafonds-detailles.js:41 | 1472 |  |
| `ctLens` | plafonds-detailles.js:50 | 155 |  |
| `ctSpotBlack` | plafonds-detailles.js:51 | 163 |  |
| `ctScallopM` | plafonds-detailles.js:53 | 920 |  |
| `ctHaloM` | plafonds-detailles.js:57 | 708 |  |
| `ctLights` | plafonds-detailles.js:59 | 3083 |  |
| `ctRails` | plafonds-detailles.js:77 | 2129 |  |
| `ctLantern` | plafonds-detailles.js:90 | 2029 |  |
| `ctPlafond` | plafonds-detailles.js:100 | 2128 |  |
| `ctHalle` | plafonds-detailles.js:112 | 6893 |  |
| `toitRefuse` | raccord.js:8 | 1159 |  |
| `limiterToits` | raccord.js:17 | 858 |  |
| `raccord` | raccord.js:27 | 7065 |  |
| `applyRoofState` | reglages.js:5 | 238 |  |
| `roofPoly` | toit.js:3 | 501 |  |
| `clipHP` | toit.js:5 | 314 |  |
| `defStC` | toit.js:11 | 62 |  |
| `buildRoof` | toit.js:15 | 734 | rendu, salle |
| `champsToit` | toit.js:25 | 584 |  |
| `ombresPlafond` | toit.js:27 | 1736 |  |
| `lucarnesPlates` | toit.js:37 | 1055 |  |
| `toitPlat` | toit.js:44 | 1487 |  |
| `fermes` | toit.js:53 | 945 |  |
| `toitPentes` | toit.js:61 | 2157 |  |
| `toitVoute` | toit.js:75 | 1107 |  |
| `toitCaissons` | toit.js:81 | 1699 |  |
| `toitLanterne` | toit.js:90 | 656 |  |
| `toitPointe` | toit.js:96 | 947 |  |
| `dalleToit` | toit.js:102 | 1090 |  |
| `luminairesToit` | toit.js:110 | 5818 |  |
| `toitDeBase` | toit.js:142 | 6936 |  |

### visite — Visite guidée, langues, commandes tactiles, adaptation à l’appareil

| Nom | Fichier:ligne | Taille | Utilisé par |
|---|---|---|---|
| `devAuto` | appareils.js:3 | 211 |  |
| `setDev` | appareils.js:5 | 149 | projet |
| `fillCat` | visite.js:1 | 908 | oeuvres, plan2d |
| `tr` | visite.js:34 | 42 | interface, mobilier, salle |
| `applyLibelles` | visite.js:38 | 338 |  |
| `applyLang` | visite.js:40 | 298 |  |
| `solidHit` | visite.js:42 | 347 |  |
| `dansPoly` | visite.js:43 | 175 | salle |
| `inRoom` | visite.js:44 | 553 | commun, mobilier, plan2d, rendu, salle |
| `toWork` | visite.js:53 | 1490 | commun, oeuvres |
| `tour` | visite.js:62 | 46 | commun, plan2d |
| `visite` | visite.js:63 | 394 |  |
| `fsT` | visite.js:65 | 340 | projet |
| `fsAlt` | visite.js:69 | 551 |  |
| `showCard` | visite.js:74 | 465 | commun, oeuvres |
| `fillVL` | visite.js:78 | 383 | plan2d |
| `pickVisible` | visite.js:80 | 322 |  |
| `centerPoint` | visite.js:97 | 322 | plan2d |
| `freeNear` | visite.js:99 | 177 | plan2d |
| `jumpTo` | visite.js:100 | 178 |  |
| `updNav` | visite.js:103 | 293 | oeuvres, plan2d |
| `stepW` | visite.js:105 | 157 |  |
| `faceSurface` | visite.js:112 | 403 | salle |
| `ortho` | visite.js:114 | 476 | salle |
| `mmMap` | visite.js:118 | 289 |  |
