# Cartographie des fonctions — Galerie 3D v190

Audit fait le 21/12/2026. Aucun code n'a été modifié pour cet audit.

## 1. Comment le programme est assemblé

- `index.html` (1,1 Mo) est **généré** par `src/build.sh`. Il ne faut pas
  le modifier à la main.
- `src/base.html` : page, CSS (≈ 33 Ko) et 2 530 lignes de script.
  - `src/overlay.html` est collé au début du `<body>`.
  - `src/ins_block.js` est collé au milieu du script, avant le bloc « v136 :
    hauteur des murs ».
  - `src/real5.js` à `real9.js` sont collés à la suite, à la fin du script.
- Le script principal est dans `<script id="main" type="text/plain">` :
  il n'est **pas** exécuté directement. Un petit chargeur essaie
  successivement 3 CDN de Babylon.js 6.49 (cdnjs, jsdelivr,
  cdn.babylonjs.com). Dès que `BABYLON` existe, il recopie le texte du
  script dans une vraie balise `<script>`.
- Deux autres petits scripts tournent avant :
  - l'écran de chargement (`__ldr`, `__ldrDone`, et une sortie forcée au
    bout de 45 s) ;
  - la classe d'appareil (`dev-phone`, `dev-tablet` ou `dev-desktop`).
- **Pas de Three.js, pas de Tailwind, pas de Lucide.** Moteur Babylon.js,
  CSS et icônes SVG écrits à la main. Une seule autre ressource externe,
  optionnelle : la carte d'environnement `environmentSpecular.env`
  (assets.babylonjs.com).

## 2. Séquence de démarrage

1. Chargeur, puis Babylon.js, puis exécution du script principal.
2. `base.html:365` : `eng = new BABYLON.Engine(#c)` et
   `scene = new BABYLON.Scene(eng)`. Ensuite : aides communes (`col`,
   `num`, `ptIn`, `pbr`, `imgOf`, `fitCv`, `notify`, `esc`…), caméra
   `cam` (UniversalCamera), lumières.
3. État par défaut `S`, puis définition de toutes les fonctions de
   construction.
4. `rebuildAll()` → `buildRoom` (qui lance `buildRoof` en différé) →
   `buildChairs` → `buildBlocks` → `buildTexts` → `buildWorks` → `fillUI`.
5. `base.html:2378` : `eng.runRenderLoop(() => scene.render())`, l'unique
   boucle de rendu de la galerie.
6. `real5.js` à `real9.js` s'exécutent ensuite et **remplacent** des
   fonctions déjà définies (voir DETECTION_DOUBLONS § 3).
7. La sauvegarde automatique (real8 § 29) attend la fin de l'animation
   d'ouverture, puis propose de reprendre une exposition non enregistrée.

Un second moteur Babylon, hors écran, sert aux vignettes des espaces
(`sprEngine`, base.html:1263). Il crée et détruit une scène par vignette.

## 3. Modèle de données

L'exposition enregistrée (`projectText`, base.html:1648) contient
6 éléments :

| Clé | Type | Contenu |
|---|---|---|
| `S` | objet | Réglages de la salle et de l'expo. Clés les plus utilisées : `rects` (formes du plan, 93 accès), `door`, `crosses`, `solid`, `layer`, `plan`, `roof`, `win`, `start`, `pb`, `title`, `guides`, `rm`, `holes`, `about`/`aboutH`, `wh` (hauteur des murs), `weW`… |
| `SF` | objet | Réglages des matières des murs et du sol |
| `works` | tableau | Œuvres : `img` (data-URL), `w`, `h` en cm, `wall`, `a` (position sur le mur), `y`, cadre `f` / `m` / `fc`, `cont` (contour détouré), `video` |
| `chairs` | tableau | Mobilier : `k` (type), `x`, `z`, `ry`, `mo` (matières par partie)… Le maillage `_n` n'est pas enregistré. |
| `blocks` | tableau | Cubes : `w`, `h`, `d` en cm, `x`, `z`, `ry`, `c` |
| `texts` | tableau | Textes et affiches : `kind`, `text`, `font`, `size`, `color`, `bg`, `wall`, `a`, `y` |

États de travail non enregistrés :

- `PX` : état du plan 2D (vue, sélection, outil…) ;
- `TX` : cache des textures de murs ;
- `GE` : géométrie calculée des murs ;
- `sel`, `selC`, `selB`, `selT` : sélections en 3D ;
- `mode` : `'visit'` ou `'edit'`.

**Points de vigilance :**

- **Pas de point d'entrée unique pour modifier l'état.** Il est modifié
  directement par plus de 300 endroits, ce qui explique les 11 minuteries
  qui relisent l'état pour rafraîchir l'interface.
- **Pas de numéro de version de format** dans le fichier enregistré. La
  compatibilité ascendante repose sur des valeurs par défaut dispersées.

## 4. Chaînes d'appels principales

| Action | Chaîne |
|---|---|
| Ouvrir un projet | `#jf` change, Ctrl+O (`openFile`, real9) ou reprise auto → `loadProject` ×5 couches : base (normalise, `rebuildAll`), base:2877 `rzSet`, real8 § 29 (état « enregistré »), real8 (contrôle des tableaux), real9 (réouvre le plan si visible) |
| Enregistrer | bouton `#sv` → `saveAs()` directement ; menu Fichier et Ctrl+S → `save()` (real9), qui réutilise le fichier choisi, → `saveAs()` (base:2449) ×2 couches (real8 : marque l'état enregistré) → `showSaveFilePicker` (enveloppé par real9) ou téléchargement |
| Modifier le plan 2D | pointeur sur `#pxc` → outils (`PX.tool`) → `S.rects` modifié → `pxApply()` (reconstruit la salle 3D) → `pxFill()` ×4 (panneaux) → `pxDraw()` ×9 (dessin). Historique : `_PXH` (real8 § 31) enregistre un instantané au relâchement du pointeur. |
| Ajouter une œuvre | `#f` change → `imgOf` → `fitCv` → `contour` → `works.push` → `placeFree` → `buildWorks` ×3 |
| Changer d'espace | `sp3Pick` ×2 → `sp3Apply` ×2 → `S.rects` / `S.roof`… → `rebuildAll` |
| Publier | `pb_zip` → `projectText` → `optImgs` (facultatif) → `splitImgs` → ZIP |

## 5. Index des fonctions de niveau principal

751 fonctions nommées au niveau principal ou dans les blocs `{…}` de
premier niveau. Il y a 1 045 fonctions nommées en tout ; les 294 autres
sont internes à d'autres fonctions.

Colonnes :

- **Zone** : domaine fonctionnel. Pour `base.html`, découpage fait à la
  main d'après le contenu (ses commentaires sont des notes de version,
  pas des titres). Pour `real*.js`, dernier titre de section `/* ===== … */`
  ou `/* -- … */` qui précède la fonction.
- **Taille** : en caractères.
- **Réf.** : nombre de références au nom dans tout le script, hors
  déclaration. 0 = jamais appelée ; un nom court partagé par plusieurs
  portées est compté globalement.
- **Redéf.** : nombre de remplacements par une surcharge ultérieure.
- **Effets** (repérés automatiquement dans le corps de la fonction) :
  - `S`, `works`, `chairs`, `blocks`, `texts`, `PX` : modifie ces données ;
  - `3D+` : crée des objets Babylon ;
  - `3D−` : libère des objets Babylon ;
  - `DOM` : modifie la page ;
  - `stockage` : localStorage ou IndexedDB.

**Limite** : les rôles et les appelants détaillés sont donnés au § 4 pour
les fonctions centrales. Pour les autres, la section d'origine indique le
rôle. Une liste exhaustive des appelants de 751 fonctions serait illisible.




### base.html

| Fonction | Ligne | Zone | Taille | Param. | Réf. | Redéf. | Effets |
|---|---|---|---|---|---|---|---|
| `$` | 364 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 31 | 1 | 687 |  |  |
| `notify` | 364 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 594 | 1 | 36 |  | DOM |
| `esc` | 364 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 60 | 1 | 57 |  |  |
| `V` | 367 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 35 | 3 | 252 |  | 3D+ |
| `col` | 367 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 50 | 1 | 84 |  |  |
| `ptIn` | 369 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 163 | 3 | 16 |  |  |
| `inField` | 371 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 77 | 1 | 12 |  |  |
| `pxAct` | 373 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 51 | 1 | 6 |  |  |
| `num` | 375 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 41 | 1 | 14 |  |  |
| `rd3` | 375 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 26 | 1 | 7 |  |  |
| `imgOf` | 377 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 86 | 1 | 5 |  |  |
| `badImg` | 377 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 97 | 1 | 4 |  |  |
| `fileImg` | 379 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 238 | 4 | 3 |  |  |
| `fitCv` | 381 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 250 | 2 | 4 |  |  |
| `pbr` | 382 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 115 | 3 | 31 |  | 3D+ |
| `Box` | 383 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 51 | 2 | 52 |  | 3D+ |
| `cnv` | 384 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 79 | 2 | 40 |  |  |
| `nrm` | 385 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 442 | 2 | 20 |  |  |
| `TT` | 389 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 134 | 3 | 60 |  | 3D+ |
| `grain` | 390 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 323 | 4 | 10 |  |  |
| `contour` | 392 | Utilitaires communs (DOM, nombres, couleurs, images, matériaux de base) | 483 | 1 | 2 |  |  |
| `sf` | 414 | Matières des murs et du sol (textures procédurales) | 118 | 1 | 24 |  |  |
| `cp` | 415 | Matières des murs et du sol (textures procédurales) | 79 | 1 | 21 |  |  |
| `tnoise` | 424 | Matières des murs et du sol (textures procédurales) | 551 | 4 | 1 |  |  |
| `fbm` | 427 | Matières des murs et du sol (textures procédurales) | 318 | 5 | 14 |  |  |
| `toC` | 428 | Matières des murs et du sol (textures procédurales) | 217 | 2 | 25 |  |  |
| `gry` | 429 | Matières des murs et du sol (textures procédurales) | 89 | 4 | 24 |  |  |
| `wmat` | 443 | Matières des murs et du sol (textures procédurales) | 114 | 1 | 11 |  |  |
| `HL` | 458 | Matières des murs et du sol (textures procédurales) | 186 | 0 | 7 |  |  |
| `PL` | 459 | Matières des murs et du sol (textures procédurales) | 192 | 0 | 11 |  |  |
| `nO` | 460 | Matières des murs et du sol (textures procédurales) | 24 | 1 | 4 |  |  |
| `pos` | 460 | Matières des murs et du sol (textures procédurales) | 81 | 3 | 75 |  |  |
| `inTri` | 461 | Matières des murs et du sol (textures procédurales) | 185 | 4 | 1 |  |  |
| `tri` | 462 | Matières des murs et du sol (textures procédurales) | 500 | 1 | 12 |  |  |
| `poly` | 466 | Matières des murs et du sol (textures procédurales) | 467 | 4 | 22 |  | 3D+ |
| `applySurf` | 469 | Surfaces, point de départ, aides du toit | 1021 | 1 | 15 | 2 | 3D+ 3D− |
| `applyAll` | 476 | Surfaces, point de départ, aides du toit | 83 | 0 | 2 |  |  |
| `fillSurf` | 477 | Surfaces, point de départ, aides du toit | 244 | 0 | 2 |  | DOM |
| `loadSurf` | 479 | Surfaces, point de départ, aides du toit | 300 | 0 | 8 |  |  |
| `spawn` | 480 | Surfaces, point de départ, aides du toit | 342 | 0 | 6 |  |  |
| `ish` | 481 | Surfaces, point de départ, aides du toit | 174 | 2 | 1 |  |  |
| `vaMesh` | 484 | Surfaces, point de départ, aides du toit | 287 | 5 | 3 |  | 3D+ |
| `aoStrip` | 486 | Surfaces, point de départ, aides du toit | 152 | 3 | 2 |  |  |
| `doorGlow` | 488 | Surfaces, point de départ, aides du toit | 485 | 2 | 1 |  |  |
| `roofPoly` | 495 | Surfaces, point de départ, aides du toit | 501 | 3 | 7 |  | 3D+ |
| `clipHP` | 497 | Surfaces, point de départ, aides du toit | 314 | 2 | 6 |  |  |
| `defStC` | 503 | Surfaces, point de départ, aides du toit | 55 | 1 | 4 |  |  |
| `buildRoof` | 504 | Toits et éclairage du plafond | 25104 | 0 | 23 | 5 | 3D+ 3D− |
| `winFrameMat` | 644 | Fenêtres | 35 | 1 | 1 |  |  |
| `winGlassMat` | 644 | Fenêtres | 342 | 1 | 1 |  | 3D+ |
| `winFX` | 646 | Fenêtres | 996 | 0 | 1 |  | 3D+ |
| `winAdd` | 649 | Fenêtres | 413 | 3 | 2 |  | 3D+ |
| `winUI` | 650 | Fenêtres | 4423 | 0 | 8 |  | S DOM |
| `winRelocate` | 675 | Fenêtres | 340 | 0 | 1 |  | works |
| `buildRoom` | 676 | Salle : murs, sol, plan SVG, ombres | 14153 | 0 | 14 | 1 | 3D+ 3D− |
| `bakeFloor` | 759 | Salle : murs, sol, plan SVG, ombres | 1550 | 3 | 1 |  | 3D+ 3D− |
| `linePts` | 769 | Salle : murs, sol, plan SVG, ombres | 612 | 1 | 1 |  |  |
| `curvePts` | 776 | Salle : murs, sol, plan SVG, ombres | 414 | 1 | 1 |  |  |
| `svgPlan` | 779 | Salle : murs, sol, plan SVG, ombres | 2352 | 1 | 1 |  |  |
| `softCv` | 802 | Salle : murs, sol, plan SVG, ombres | 180 | 4 | 3 |  |  |
| `shMat` | 803 | Salle : murs, sol, plan SVG, ombres | 364 | 1 | 4 |  | 3D+ |
| `sunList` | 806 | Salle : murs, sol, plan SVG, ombres | 321 | 0 | 8 |  |  |
| `SL` | 807 | Salle : murs, sol, plan SVG, ombres | 905 | 0 | 45 |  | S |
| `slotMatch` | 811 | Salle : murs, sol, plan SVG, ombres | 73 | 2 | 18 |  |  |
| `xmat` | 812 | Salle : murs, sol, plan SVG, ombres | 91 | 0 | 12 |  | S |
| `ON` | 814 | Œuvres : ordre, place libre, emplacements (croix) | 42 | 1 | 3 |  |  |
| `autoOrder` | 815 | Œuvres : ordre, place libre, emplacements (croix) | 391 | 0 | 1 |  | works |
| `winR` | 821 | Œuvres : ordre, place libre, emplacements (croix) | 70 | 1 | 2 |  |  |
| `winHit` | 822 | Œuvres : ordre, place libre, emplacements (croix) | 198 | 4 | 1 |  |  |
| `hx` | 823 | Œuvres : ordre, place libre, emplacements (croix) | 108 | 1 | 78 |  |  |
| `hits` | 824 | Œuvres : ordre, place libre, emplacements (croix) | 230 | 4 | 8 |  |  |
| `freeA` | 825 | Œuvres : ordre, place libre, emplacements (croix) | 455 | 5 | 3 |  |  |
| `freeSpot` | 828 | Œuvres : ordre, place libre, emplacements (croix) | 447 | 1 | 1 |  |  |
| `placeFree` | 831 | Œuvres : ordre, place libre, emplacements (croix) | 253 | 1 | 5 |  |  |
| `dxBind` | 834 | Œuvres : ordre, place libre, emplacements (croix) | 250 | 1 | 1 |  |  |
| `dxDrop` | 835 | Œuvres : ordre, place libre, emplacements (croix) | 273 | 0 | 1 |  | S |
| `iconMat` | 837 | Œuvres : ordre, place libre, emplacements (croix) | 586 | 1 | 1 |  | 3D+ |
| `crossAct` | 839 | Œuvres : ordre, place libre, emplacements (croix) | 293 | 1 | 1 |  |  |
| `crossMatN` | 842 | Œuvres : ordre, place libre, emplacements (croix) | 653 | 1 | 1 |  | 3D+ |
| `numMatN` | 846 | Œuvres : ordre, place libre, emplacements (croix) | 545 | 1 | 1 |  | 3D+ |
| `lblY` | 851 | Œuvres : ordre, place libre, emplacements (croix) | 127 | 1 | 1 |  |  |
| `placeLbl` | 852 | Œuvres : ordre, place libre, emplacements (croix) | 218 | 1 | 2 |  |  |
| `buildCrosses` | 853 | Œuvres : ordre, place libre, emplacements (croix) | 1108 | 0 | 3 |  | 3D+ 3D− |
| `plate` | 860 | Œuvres : ordre, place libre, emplacements (croix) | 711 | 4 | 2 |  | 3D+ |
| `tube` | 864 | Œuvres : ordre, place libre, emplacements (croix) | 468 | 6 | 15 |  | 3D+ |
| `placeChair` | 867 | Mobilier : chaises, fauteuil, table | 54 | 1 | 6 |  |  |
| `faTint` | 882 | Mobilier : chaises, fauteuil, table | 166 | 0 | 3 |  | 3D+ |
| `pillow` | 884 | Mobilier : chaises, fauteuil, table | 1643 | 6 | 2 |  | 3D+ |
| `fabCv` | 895 | Mobilier : chaises, fauteuil, table | 1263 | 1 | 2 |  |  |
| `tex` | 902 | Mobilier : chaises, fauteuil, table | 74 | 2 | 4 |  | 3D+ |
| `neutCv` | 905 | Mobilier : chaises, fauteuil, table | 585 | 1 | 3 |  |  |
| `neutUrl` | 907 | Mobilier : chaises, fauteuil, table | 410 | 2 | 1 |  |  |
| `fmMat` | 909 | Mobilier : chaises, fauteuil, table | 1128 | 5 | 4 |  | 3D− |
| `wtube` | 917 | Mobilier : chaises, fauteuil, table | 561 | 7 | 4 |  | 3D+ |
| `wball` | 919 | Mobilier : chaises, fauteuil, table | 175 | 5 | 3 |  | 3D+ |
| `FD` | 920 | Mobilier : chaises, fauteuil, table | 139 | 1 | 2 |  |  |
| `fauteuil` | 921 | Mobilier : chaises, fauteuil, table | 1496 | 2 | 1 |  |  |
| `tbMat` | 933 | Mobilier : chaises, fauteuil, table | 483 | 2 | 3 |  |  |
| `table` | 937 | Mobilier : chaises, fauteuil, table | 1047 | 2 | 1 |  | 3D+ |
| `buildChairs` | 944 | Mobilier : chaises, fauteuil, table | 1638 | 0 | 47 | 3 | 3D+ 3D− |
| `defChairs` | 951 | Mobilier : chaises, fauteuil, table | 343 | 0 | 2 |  | chairs |
| `fillUI` | 953 | Interface d’édition, matières des œuvres | 478 | 0 | 6 |  |  |
| `mul` | 958 | Interface d’édition, matières des œuvres | 124 | 1 | 7 |  |  |
| `art` | 959 | Interface d’édition, matières des œuvres | 897 | 4 | 0 |  |  |
| `applyPlinth` | 972 | Interface d’édition, matières des œuvres | 789 | 0 | 6 |  | 3D− |
| `rich` | 979 | Interface d’édition, matières des œuvres | 91 | 1 | 1 |  |  |
| `updTitle` | 980 | Interface d’édition, matières des œuvres | 193 | 0 | 11 | 2 | DOM |
| `mkTex` | 981 | Interface d’édition, matières des œuvres | 131 | 1 | 2 |  | 3D+ |
| `side` | 982 | Interface d’édition, matières des œuvres | 399 | 5 | 27 |  | 3D+ |
| `buildWorks` | 987 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 3765 | 0 | 39 | 2 | 3D+ 3D− |
| `updLights` | 1014 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 645 | 1 | 2 |  |  |
| `sk` | 1056 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 57 | 0 | 8 |  |  |
| `ks` | 1057 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 88 | 0 | 7 |  |  |
| `wallName` | 1059 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 60 | 1 | 4 |  |  |
| `selWall` | 1061 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 167 | 1 | 1 |  |  |
| `buildGuides` | 1064 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 514 | 0 | 1 |  | 3D+ 3D− |
| `buildSelGuides` | 1066 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 468 | 0 | 2 |  | 3D+ 3D− |
| `buildStartMarker` | 1069 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 732 | 0 | 3 |  | 3D+ 3D− |
| `buildWallLabels` | 1074 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 993 | 0 | 4 |  | 3D+ 3D− |
| `edgeM` | 1085 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 110 | 1 | 2 |  | S |
| `edgeCol` | 1086 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 57 | 1 | 2 |  |  |
| `weRe` | 1087 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 74 | 0 | 1 |  |  |
| `weSet` | 1088 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 260 | 1 | 2 |  | S |
| `planChanged` | 1097 | Œuvres en 3D, éclairage des œuvres, murs (sélection, repères) | 122 | 0 | 6 |  |  |
| `rebuildAll` | 1098 | Reconstruction générale | 100 | 0 | 4 |  |  |
| `R4` | 1120 | Espaces : catalogue et vignettes 3D | 68 | 4 | 37 |  |  |
| `sar` | 1121 | Espaces : catalogue et vignettes 3D | 106 | 1 | 5 |  |  |
| `sccw` | 1122 | Espaces : catalogue et vignettes 3D | 34 | 1 | 2 |  |  |
| `scw` | 1122 | Espaces : catalogue et vignettes 3D | 34 | 1 | 1 |  |  |
| `sngon` | 1123 | Espaces : catalogue et vignettes 3D | 130 | 3 | 1 |  |  |
| `wr` | 1124 | Espaces : catalogue et vignettes 3D | 85 | 6 | 14 |  |  |
| `hx` | 1144 | Espaces : catalogue et vignettes 3D | 83 | 1 | 78 |  |  |
| `spDraw` | 1145 | Espaces : catalogue et vignettes 3D | 8390 | 3 | 7 | 1 | S |
| `card` | 1234 | Espaces : catalogue et vignettes 3D | 679 | 1 | 6 |  | DOM |
| `redraw` | 1239 | Espaces : catalogue et vignettes 3D | 90 | 0 | 3 |  |  |
| `sp3Pick` | 1240 | Espaces : catalogue et vignettes 3D | 618 | 1 | 6 | 1 | DOM |
| `sp3Apply` | 1244 | Espaces : catalogue et vignettes 3D | 1340 | 0 | 6 | 1 | S |
| `sp3Open` | 1254 | Espaces : catalogue et vignettes 3D | 144 | 0 | 2 |  | DOM |
| `sp3Close` | 1255 | Espaces : catalogue et vignettes 3D | 45 | 0 | 3 |  | DOM |
| `sprEngine` | 1263 | Espaces : catalogue et vignettes 3D | 586 | 0 | 1 |  | 3D+ |
| `sprTex` | 1266 | Espaces : catalogue et vignettes 3D | 1023 | 2 | 2 |  | 3D+ |
| `sprEar` | 1272 | Espaces : catalogue et vignettes 3D | 567 | 1 | 1 |  |  |
| `sprMesh` | 1275 | Espaces : catalogue et vignettes 3D | 805 | 5 | 3 |  | 3D+ |
| `sprPrism` | 1280 | Espaces : catalogue et vignettes 3D | 505 | 3 | 2 |  |  |
| `sprBuild` | 1284 | Espaces : catalogue et vignettes 3D | 5492 | 3 | 1 |  | 3D+ |
| `sprRender` | 1324 | Espaces : catalogue et vignettes 3D | 406 | 3 | 1 |  |  |
| `sprPump` | 1326 | Espaces : catalogue et vignettes 3D | 308 | 0 | 2 |  |  |
| `sprOne` | 1327 | Espaces : catalogue et vignettes 3D | 2232 | 2 | 1 |  | 3D+ 3D− |
| `spPhoto` | 1342 | Espaces : catalogue et vignettes 3D | 701 | 3 | 2 |  | DOM |
| `selChair` | 1352 | Meubles et cubes : sélection, déplacement | 105 | 1 | 20 |  |  |
| `groundPt` | 1354 | Meubles et cubes : sélection, déplacement | 269 | 0 | 3 |  |  |
| `moveChair` | 1355 | Meubles et cubes : sélection, déplacement | 873 | 0 | 3 | 1 |  |
| `rot` | 1361 | Meubles et cubes : sélection, déplacement | 42 | 1 | 5 |  |  |
| `buildBlocks` | 1368 | Meubles et cubes : sélection, déplacement | 740 | 0 | 11 |  | 3D+ 3D− |
| `fillBlock` | 1374 | Meubles et cubes : sélection, déplacement | 217 | 0 | 2 |  |  |
| `selBlock` | 1375 | Meubles et cubes : sélection, déplacement | 151 | 1 | 2 |  |  |
| `fillCat` | 1380 | Catalogue, langue | 1026 | 0 | 2 |  | works DOM |
| `tr` | 1414 | Catalogue, langue | 39 | 1 | 21 |  |  |
| `applyLang` | 1415 | Catalogue, langue | 332 | 0 | 3 |  | DOM |
| `solidHit` | 1417 | Visite : caméra, navigation, plan de situation, visite guidée | 338 | 2 | 1 |  |  |
| `inRoom` | 1418 | Visite : caméra, navigation, plan de situation, visite guidée | 826 | 2 | 19 |  |  |
| `toWork` | 1428 | Visite : caméra, navigation, plan de situation, visite guidée | 1501 | 2 | 8 |  |  |
| `tour` | 1437 | Visite : caméra, navigation, plan de situation, visite guidée | 392 | 1 | 14 | 1 |  |
| `fsT` | 1439 | Visite : caméra, navigation, plan de situation, visite guidée | 346 | 0 | 4 |  |  |
| `fsAlt` | 1443 | Visite : caméra, navigation, plan de situation, visite guidée | 555 | 0 | 2 |  | DOM |
| `showCard` | 1448 | Visite : caméra, navigation, plan de situation, visite guidée | 457 | 1 | 4 |  | DOM |
| `fillVL` | 1452 | Visite : caméra, navigation, plan de situation, visite guidée | 383 | 0 | 2 |  | DOM |
| `pickVisible` | 1454 | Visite : caméra, navigation, plan de situation, visite guidée | 322 | 0 | 1 |  |  |
| `centerPoint` | 1476 | Visite : caméra, navigation, plan de situation, visite guidée | 322 | 0 | 4 |  |  |
| `freeNear` | 1478 | Visite : caméra, navigation, plan de situation, visite guidée | 168 | 2 | 3 |  |  |
| `jumpTo` | 1479 | Visite : caméra, navigation, plan de situation, visite guidée | 171 | 2 | 2 |  |  |
| `updNav` | 1486 | Visite : caméra, navigation, plan de situation, visite guidée | 293 | 0 | 8 |  | DOM |
| `stepW` | 1488 | Visite : caméra, navigation, plan de situation, visite guidée | 151 | 1 | 4 |  |  |
| `faceSurface` | 1495 | Visite : caméra, navigation, plan de situation, visite guidée | 403 | 1 | 1 |  |  |
| `ortho` | 1497 | Visite : caméra, navigation, plan de situation, visite guidée | 476 | 1 | 1 |  |  |
| `mmMap` | 1501 | Visite : caméra, navigation, plan de situation, visite guidée | 289 | 0 | 3 |  |  |
| `toW` | 1525 | Visite : caméra, navigation, plan de situation, visite guidée | 162 | 1 | 5 |  |  |
| `IM` | 1538 | Textes et affiches, sélection en édition | 109 | 1 | 1 |  |  |
| `buildTexts` | 1539 | Textes et affiches, sélection en édition | 3097 | 0 | 22 |  | 3D+ 3D− |
| `fillText` | 1557 | Textes et affiches, sélection en édition | 350 | 0 | 8 |  |  |
| `selText` | 1558 | Textes et affiches, sélection en édition | 85 | 1 | 5 |  |  |
| `viewTarget` | 1560 | Textes et affiches, sélection en édition | 399 | 0 | 12 |  |  |
| `newText` | 1563 | Textes et affiches, sélection en édition | 315 | 2 | 4 |  | texts |
| `dupText` | 1564 | Textes et affiches, sélection en édition | 134 | 0 | 2 |  | texts |
| `renderLines` | 1576 | Textes et affiches, sélection en édition | 24 | 0 | 2 | 1 |  |
| `trMove` | 1577 | Textes et affiches, sélection en édition | 420 | 0 | 1 |  |  |
| `cur` | 1586 | Textes et affiches, sélection en édition | 29 | 0 | 115 |  |  |
| `place` | 1587 | Textes et affiches, sélection en édition | 154 | 1 | 8 |  |  |
| `dragMove` | 1588 | Textes et affiches, sélection en édition | 1004 | 0 | 1 |  | DOM |
| `syncPanel` | 1593 | Textes et affiches, sélection en édition | 988 | 0 | 32 | 2 | DOM |
| `select` | 1595 | Textes et affiches, sélection en édition | 100 | 1 | 3 |  |  |
| `del` | 1596 | Textes et affiches, sélection en édition | 105 | 0 | 5 |  | works |
| `pasteTo` | 1602 | Textes et affiches, sélection en édition | 138 | 1 | 2 |  |  |
| `UN` | 1610 | Textes et affiches, sélection en édition | 23 | 0 | 2 |  |  |
| `uv` | 1610 | Textes et affiches, sélection en édition | 31 | 1 | 45 |  |  |
| `arc` | 1623 | Ordre des tableaux, rail de spots | 105 | 4 | 12 |  |  |
| `cur` | 1632 | Ordre des tableaux, rail de spots | 22 | 0 | 115 |  |  |
| `up` | 1633 | Ordre des tableaux, rail de spots | 514 | 0 | 38 |  | S |
| `rcGo` | 1639 | Ordre des tableaux, rail de spots | 306 | 0 | 2 |  | S |
| `projectText` | 1648 | Enregistrement et ouverture | 184 | 0 | 8 |  |  |
| `loadProject` | 1653 | Enregistrement et ouverture | 1143 | 1 | 12 | 4 | S works chairs blocks texts PX 3D− |
| `pxN` | 1717 | Plan 2D (éditeur) | 71 | 1 | 8 |  |  |
| `wallHolders` | 1718 | Plan 2D (éditeur) | 42 | 0 | 7 |  |  |
| `baseK` | 1720 | Plan 2D (éditeur) | 84 | 3 | 2 |  |  |
| `baseE` | 1720 | Plan 2D (éditeur) | 45 | 4 | 2 |  |  |
| `gapPred` | 1721 | Plan 2D (éditeur) | 399 | 0 | 1 |  |  |
| `doorBegin` | 1723 | Plan 2D (éditeur) | 299 | 0 | 3 |  |  |
| `doorEnd` | 1725 | Plan 2D (éditeur) | 184 | 1 | 2 |  |  |
| `doorMut` | 1726 | Plan 2D (éditeur) | 43 | 1 | 4 |  |  |
| `pxState` | 1728 | Plan 2D (éditeur) | 210 | 0 | 2 |  |  |
| `pxSnap` | 1728 | Plan 2D (éditeur) | 6 | 0 | 34 |  |  |
| `rd2` | 1731 | Plan 2D (éditeur) | 24 | 1 | 52 |  |  |
| `fmN` | 1731 | Plan 2D (éditeur) | 54 | 1 | 33 |  |  |
| `W_` | 1732 | Plan 2D (éditeur) | 19 | 0 | 11 |  |  |
| `H_` | 1732 | Plan 2D (éditeur) | 20 | 0 | 10 |  |  |
| `sx` | 1733 | Plan 2D (éditeur) | 28 | 1 | 139 |  |  |
| `sz` | 1733 | Plan 2D (éditeur) | 28 | 1 | 145 |  |  |
| `wx` | 1733 | Plan 2D (éditeur) | 28 | 1 | 55 |  |  |
| `wz` | 1733 | Plan 2D (éditeur) | 29 | 1 | 52 |  |  |
| `pxSize` | 1734 | Plan 2D (éditeur) | 127 | 0 | 7 |  |  |
| `shName` | 1736 | Plan 2D (éditeur) | 98 | 1 | 3 |  |  |
| `shapeBase` | 1738 | Plan 2D (éditeur) | 968 | 1 | 1 |  |  |
| `shapePoly` | 1747 | Plan 2D (éditeur) | 43 | 1 | 50 |  |  |
| `bboxOf` | 1748 | Plan 2D (éditeur) | 153 | 1 | 6 |  |  |
| `setPts` | 1749 | Plan 2D (éditeur) | 185 | 2 | 11 |  |  |
| `toPoly` | 1750 | Plan 2D (éditeur) | 52 | 1 | 7 |  |  |
| `newPoly` | 1751 | Plan 2D (éditeur) | 73 | 1 | 9 |  |  |
| `snapV` | 1753 | Plan 2D (éditeur) | 231 | 2 | 10 |  |  |
| `snapMove` | 1755 | Plan 2D (éditeur) | 412 | 3 | 1 |  |  |
| `selBox` | 1758 | Plan 2D (éditeur) | 181 | 0 | 1 |  |  |
| `pxHandles` | 1759 | Plan 2D (éditeur) | 226 | 1 | 5 |  |  |
| `inPoly` | 1761 | Plan 2D (éditeur) | 24 | 3 | 2 |  |  |
| `segDist` | 1762 | Plan 2D (éditeur) | 168 | 4 | 4 |  |  |
| `pxHit` | 1763 | Plan 2D (éditeur) | 307 | 2 | 3 |  |  |
| `edgeHit` | 1764 | Plan 2D (éditeur) | 374 | 3 | 4 |  |  |
| `vtxHit` | 1766 | Plan 2D (éditeur) | 176 | 2 | 5 |  |  |
| `guideHit` | 1767 | Plan 2D (éditeur) | 149 | 2 | 2 |  |  |
| `pxCapOrig` | 1769 | Plan 2D (éditeur) | 295 | 0 | 1 |  | S |
| `lyImg` | 1771 | Plan 2D (éditeur) | 202 | 0 | 1 |  | PX |
| `pathP` | 1773 | Plan 2D (éditeur) | 116 | 2 | 6 |  |  |
| `rulerSteps` | 1775 | Plan 2D (éditeur) | 126 | 0 | 1 |  |  |
| `pxRulers` | 1776 | Plan 2D (éditeur) | 1303 | 3 | 1 |  |  |
| `slotsNow` | 1785 | Plan 2D (éditeur) | 41 | 0 | 15 |  |  |
| `skm` | 1785 | Plan 2D (éditeur) | 70 | 2 | 18 |  |  |
| `slotMatches` | 1786 | Plan 2D (éditeur) | 108 | 1 | 11 |  |  |
| `slotPts` | 1787 | Plan 2D (éditeur) | 247 | 2 | 5 |  |  |
| `pxSlots` | 1788 | Plan 2D (éditeur) | 2107 | 1 | 1 |  |  |
| `slotHit` | 1800 | Plan 2D (éditeur) | 465 | 2 | 3 |  |  |
| `wallAt` | 1802 | Plan 2D (éditeur) | 332 | 3 | 3 |  |  |
| `slotSpread` | 1806 | Plan 2D (éditeur) | 2299 | 0 | 2 |  |  |
| `slotCommit` | 1824 | Plan 2D (éditeur) | 354 | 0 | 9 |  | S |
| `slotAdd` | 1825 | Plan 2D (éditeur) | 226 | 3 | 1 |  | PX |
| `slotDel` | 1826 | Plan 2D (éditeur) | 200 | 1 | 2 |  | S PX |
| `slotStart` | 1827 | Plan 2D (éditeur) | 294 | 1 | 2 |  | S PX |
| `slotG` | 1828 | Plan 2D (éditeur) | 48 | 0 | 5 |  |  |
| `slotRows` | 1829 | Plan 2D (éditeur) | 199 | 2 | 1 |  |  |
| `slotApplyWall` | 1830 | Plan 2D (éditeur) | 436 | 2 | 1 |  | S |
| `slotApply` | 1833 | Plan 2D (éditeur) | 368 | 1 | 2 |  | S PX |
| `slotReorg` | 1834 | Plan 2D (éditeur) | 431 | 0 | 1 |  | S PX |
| `slotSpaceSel` | 1836 | Plan 2D (éditeur) | 738 | 0 | 1 |  | PX |
| `lumOf` | 1840 | Plan 2D (éditeur) | 156 | 1 | 1 |  |  |
| `doorSeg` | 1841 | Plan 2D (éditeur) | 509 | 1 | 5 |  |  |
| `pxDoorDraw` | 1844 | Plan 2D (éditeur) | 832 | 2 | 1 |  |  |
| `pxOrigDraw` | 1848 | Plan 2D (éditeur) | 840 | 1 | 1 |  |  |
| `pxDraw` | 1854 | Plan 2D (éditeur) | 3982 | 0 | 113 | 8 |  |
| `pxRedraw` | 1879 | Plan 2D (éditeur) | 73 | 0 | 21 |  |  |
| `thumb` | 1884 | Plan 2D (éditeur) | 313 | 1 | 6 |  |  |
| `pxLayers` | 1885 | Plan 2D (éditeur) | 1659 | 0 | 1 |  | DOM |
| `lyFill` | 1894 | Plan 2D (éditeur) | 362 | 0 | 6 |  | DOM |
| `polyArea` | 1896 | Plan 2D (éditeur) | 23 | 1 | 4 |  |  |
| `hexOk` | 1898 | Plan 2D (éditeur) | 183 | 1 | 11 |  |  |
| `toRGB` | 1899 | Plan 2D (éditeur) | 70 | 1 | 1 |  |  |
| `fromRGB` | 1899 | Plan 2D (éditeur) | 110 | 3 | 1 |  |  |
| `pxSetColor` | 1900 | Plan 2D (éditeur) | 245 | 1 | 6 |  |  |
| `colFill` | 1901 | Plan 2D (éditeur) | 450 | 0 | 3 |  | DOM |
| `ordFill` | 1905 | Plan 2D (éditeur) | 1091 | 1 | 2 |  | DOM |
| `ordMove` | 1908 | Plan 2D (éditeur) | 258 | 3 | 3 |  | S works |
| `ordAfter` | 1909 | Plan 2D (éditeur) | 168 | 0 | 4 |  |  |
| `pxFill` | 1910 | Plan 2D (éditeur) | 1265 | 0 | 70 | 3 | DOM |
| `doorFill` | 1922 | Plan 2D (éditeur) | 567 | 0 | 1 |  | DOM |
| `slFill` | 1925 | Plan 2D (éditeur) | 788 | 0 | 1 |  | DOM |
| `pxMsg` | 1935 | Plan 2D (éditeur) | 157 | 2 | 51 |  | DOM |
| `pxStatus` | 1936 | Plan 2D (éditeur) | 311 | 0 | 8 |  | DOM |
| `pxCursor` | 1937 | Plan 2D (éditeur) | 216 | 0 | 7 |  |  |
| `setTool` | 1938 | Plan 2D (éditeur) | 70 | 1 | 18 | 3 | PX |
| `pdPt` | 1951 | Plan 2D (éditeur) | 280 | 3 | 3 |  |  |
| `pdFinish` | 1952 | Plan 2D (éditeur) | 658 | 0 | 3 |  | S PX |
| `selBB` | 1978 | Plan 2D (éditeur) | 81 | 0 | 3 |  |  |
| `end` | 1992 | Plan 2D (éditeur) | 232 | 0 | 12 |  |  |
| `colors3D` | 2000 | Plan 2D (éditeur) | 162 | 0 | 1 |  |  |
| `pxApply` | 2001 | Plan 2D (éditeur) | 1220 | 0 | 35 | 1 | S |
| `slotAdopt` | 2011 | Plan 2D (éditeur) | 921 | 0 | 2 |  | S |
| `pxRemove` | 2015 | Plan 2D (éditeur) | 405 | 1 | 3 |  | S |
| `orLk` | 2018 | Plan 2D (éditeur) | 185 | 1 | 17 |  |  |
| `shLk` | 2019 | Plan 2D (éditeur) | 96 | 0 | 7 |  |  |
| `orMsg` | 2020 | Plan 2D (éditeur) | 296 | 0 | 14 |  |  |
| `pxDelete` | 2021 | Plan 2D (éditeur) | 264 | 0 | 3 |  | PX |
| `pxCreate` | 2022 | Plan 2D (éditeur) | 133 | 5 | 2 |  | PX |
| `remapEdges` | 2025 | Plan 2D (éditeur) | 242 | 3 | 2 |  |  |
| `baseRemap` | 2027 | Plan 2D (éditeur) | 351 | 2 | 4 |  |  |
| `addVertex` | 2030 | Plan 2D (éditeur) | 227 | 1 | 1 |  | PX |
| `delVertex` | 2031 | Plan 2D (éditeur) | 299 | 2 | 1 |  |  |
| `pxPath` | 2034 | Plan 2D (éditeur) | 1040 | 1 | 1 |  | PX |
| `pxAlign` | 2040 | Plan 2D (éditeur) | 1265 | 1 | 1 |  |  |
| `pxRot` | 2047 | Plan 2D (éditeur) | 258 | 1 | 4 | 1 |  |
| `pxFlip` | 2048 | Plan 2D (éditeur) | 521 | 1 | 2 |  |  |
| `pxRep` | 2051 | Plan 2D (éditeur) | 492 | 3 | 2 |  | PX |
| `pxDup` | 2054 | Plan 2D (éditeur) | 33 | 0 | 4 |  |  |
| `pxFit` | 2055 | Plan 2D (éditeur) | 463 | 0 | 8 |  | PX |
| `zoomAt` | 2058 | Plan 2D (éditeur) | 171 | 3 | 7 |  |  |
| `doorFromPoint2` | 2061 | Plan 2D (éditeur) | 368 | 2 | 1 |  |  |
| `doorClamp` | 2062 | Plan 2D (éditeur) | 142 | 0 | 6 |  |  |
| `doorFromPoint` | 2063 | Plan 2D (éditeur) | 472 | 2 | 1 |  | S |
| `pxMarquee` | 2065 | Plan 2D (éditeur) | 802 | 2 | 3 | 1 | PX |
| `lyLoad` | 2205 | Plan 2D (éditeur) | 198 | 1 | 1 |  | S PX |
| `pxRestore` | 2212 | Plan 2D (éditeur) | 980 | 1 | 1 |  | S chairs PX |
| `pxEnter` | 2226 | Plan 2D (éditeur) | 347 | 0 | 1 |  | S PX |
| `fmt` | 2261 | Vidéos | 80 | 1 | 4 |  |  |
| `vidApply` | 2262 | Vidéos | 369 | 2 | 1 |  | S 3D+ 3D− |
| `vidOf` | 2265 | Vidéos | 40 | 0 | 2 |  |  |
| `addVideos` | 2266 | Vidéos | 1383 | 2 | 2 |  | works |
| `vpTick` | 2280 | Vidéos | 1668 | 0 | 1 |  | DOM |
| `vidK` | 2293 | Vidéos | 17 | 0 | 2 |  |  |
| `vidV` | 2293 | Vidéos | 55 | 0 | 3 |  |  |
| `vidFrame` | 2294 | Vidéos | 145 | 1 | 1 |  |  |
| `devAuto` | 2304 | Appareils, gestes tactiles, boucle de rendu | 213 | 0 | 1 |  |  |
| `setDev` | 2306 | Appareils, gestes tactiles, boucle de rendu | 142 | 1 | 3 |  | DOM |
| `clampF` | 2308 | Appareils, gestes tactiles, boucle de rendu | 32 | 1 | 2 |  |  |
| `dist` | 2309 | Appareils, gestes tactiles, boucle de rendu | 89 | 0 | 5 |  |  |
| `up` | 2314 | Appareils, gestes tactiles, boucle de rendu | 203 | 1 | 38 |  |  |
| `dblTap` | 2322 | Appareils, gestes tactiles, boucle de rendu | 353 | 1 | 1 |  |  |
| `exNow` | 2329 | Appareils, gestes tactiles, boucle de rendu | 752 | 0 | 3 |  |  |
| `bump` | 2369 | Appareils, gestes tactiles, boucle de rendu | 44 | 1 | 3 |  |  |
| `tbF` | 2422 | Interface d’édition (onglets), table | 32 | 0 | 3 |  |  |
| `tbLoad` | 2423 | Interface d’édition (onglets), table | 402 | 0 | 1 |  | DOM |
| `tbApply` | 2425 | Interface d’édition (onglets), table | 80 | 1 | 5 |  |  |
| `askName` | 2437 | Enregistrer sous | 1136 | 2 | 1 |  | DOM |
| `cleanName` | 2442 | Enregistrer sous | 103 | 1 | 3 |  |  |
| `inViewer` | 2444 | Enregistrer sous | 60 | 0 | 4 |  |  |
| `dlNS` | 2445 | Enregistrer sous | 117 | 0 | 2 |  |  |
| `dlSave` | 2446 | Enregistrer sous | 579 | 2 | 2 |  |  |
| `saveAs` | 2449 | Enregistrer sous | 1039 | 3 | 7 | 1 |  |
| `efF` | 2456 | Fauteuil tapissé | 32 | 0 | 4 |  |  |
| `efLoad` | 2457 | Fauteuil tapissé | 169 | 0 | 1 |  |  |
| `efApply` | 2458 | Fauteuil tapissé | 80 | 1 | 4 |  |  |
| `efImg` | 2463 | Fauteuil tapissé | 150 | 3 | 2 |  |  |
| `crc32` | 2469 | Publier (ZIP, code d’intégration) | 265 | 1 | 3 |  |  |
| `makeZip` | 2470 | Publier (ZIP, code d’intégration) | 1294 | 1 | 1 |  |  |
| `wpCode` | 2476 | Publier (ZIP, code d’intégration) | 1096 | 3 | 2 |  |  |
| `joCode` | 2486 | Publier (ZIP, code d’intégration) | 1062 | 3 | 2 |  |  |
| `optImgs` | 2491 | Publier (ZIP, code d’intégration) | 1289 | 3 | 1 |  |  |
| `splitImgs` | 2502 | Publier (ZIP, code d’intégration) | 679 | 1 | 1 |  |  |
| `rzRand` | 2563 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 93 | 1 | 13 |  |  |
| `rzN` | 2564 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 60 | 5 | 36 |  |  |
| `rzClamp` | 2565 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 20 | 1 | 27 |  |  |
| `add` | 2607 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 196 | 3 | 104 |  | DOM |
| `rzFloorGloss` | 2612 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 73 | 0 | 1 |  |  |
| `rzFloor` | 2613 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 916 | 0 | 6 |  | 3D+ 3D− |
| `DEVQ` | 2620 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 110 | 0 | 4 |  |  |
| `rzPipe` | 2623 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 1353 | 0 | 8 | 2 | 3D+ 3D− |
| `rzEnv` | 2636 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 797 | 0 | 4 |  | 3D+ |
| `rzCove` | 2641 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 1699 | 0 | 6 | 1 | 3D+ |
| `rzWeave` | 2655 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 334 | 0 | 1 |  |  |
| `rzCanvases` | 2658 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 447 | 0 | 6 | 1 | 3D− |
| `rzMat` | 2661 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 27 | 2 | 66 |  |  |
| `rzP` | 2662 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 165 | 4 | 77 |  | 3D+ |
| `rzLeatherN` | 2663 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 114 | 0 | 2 |  |  |
| `RZD` | 2672 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 185 | 1 | 18 | 6 |  |
| `rzFrame` | 2673 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 107 | 1 | 5 |  |  |
| `rzTube` | 2674 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 413 | 6 | 6 |  | 3D+ |
| `rzMesh` | 2676 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 275 | 6 | 3 |  | 3D+ |
| `rzCushion` | 2678 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 1644 | 8 | 1 |  |  |
| `rzLeather` | 2687 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 294 | 1 | 1 |  |  |
| `rzBench` | 2688 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 691 | 2 | 1 |  | 3D+ |
| `rzMono` | 2694 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 807 | 2 | 1 |  | 3D+ |
| `rzPlinth` | 2698 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 2288 | 2 | 2 |  | 3D+ |
| `rzLeafTex` | 2706 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 953 | 1 | 1 |  | 3D+ |
| `rzTree` | 2710 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 2464 | 2 | 2 |  | 3D+ |
| `rzPosts` | 2722 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 1071 | 2 | 1 |  | 3D+ |
| `rzDesk` | 2727 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 1180 | 2 | 1 |  | 3D+ |
| `rzVitrine` | 2733 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 725 | 2 | 1 |  | 3D+ |
| `rzCenter` | 2747 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 247 | 0 | 4 |  |  |
| `rzFree` | 2748 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 237 | 3 | 9 |  |  |
| `rzAmb` | 2749 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 1367 | 1 | 1 |  | S chairs |
| `rzEnvRefresh` | 2758 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 61 | 0 | 1 |  |  |
| `rzUI` | 2761 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 394 | 0 | 2 |  |  |
| `rzSet` | 2764 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 71 | 0 | 4 |  |  |
| `cv` | 2781 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 89 | 0 | 127 |  | S |
| `rb` | 2784 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 175 | 0 | 28 |  | 3D+ |
| `rb` | 2784 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 175 | 0 | 28 |  | 3D+ |
| `rb` | 2784 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 175 | 0 | 28 |  | 3D+ |
| `rzSel` | 2787 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 580 | 0 | 18 | 7 | DOM |
| `bkGrain` | 2802 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 968 | 0 | 1 |  |  |
| `bkFine` | 2810 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 127 | 0 | 3 |  |  |
| `bkMat` | 2811 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 836 | 2 | 1 |  | 3D+ |
| `bkFrame` | 2819 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 229 | 1 | 1 |  |  |
| `bkOak` | 2820 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 107 | 0 | 1 |  |  |
| `bkRBox` | 2822 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 1848 | 9 | 1 |  | 3D+ |
| `bkHex` | 2836 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 67 | 1 | 2 |  |  |
| `bkThread` | 2837 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 310 | 1 | 1 |  | 3D+ |
| `rzBenchK` | 2838 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 1597 | 2 | 1 |  | 3D+ |
| `K` | 2858 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 33 | 0 | 57 |  |  |
| `num` | 2858 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 100 | 4 | 14 |  |  |
| `bkSel` | 2866 | Rendu photoréaliste, mobilier haut de gamme (rz*, bk*) | 459 | 0 | 2 |  | DOM |

### real5.js

| Fonction | Ligne | Zone | Taille | Param. | Réf. | Redéf. | Effets |
|---|---|---|---|---|---|---|---|
| `ctConv` | 13 | v146 : toits détaillés des espaces du catalogue (plafond à p | 151 | 0 | 2 |  |  |
| `ctMesh` | 14 | v146 : toits détaillés des espaces du catalogue (plafond à p | 986 | 4 | 6 |  | 3D+ |
| `ctArea` | 20 | v146 : toits détaillés des espaces du catalogue (plafond à p | 106 | 1 | 6 |  |  |
| `ctOff` | 21 | v146 : toits détaillés des espaces du catalogue (plafond à p | 339 | 2 | 1 |  |  |
| `ctSlab` | 24 | v146 : toits détaillés des espaces du catalogue (plafond à p | 879 | 6 | 1 |  |  |
| `ctBeam` | 29 | v146 : toits détaillés des espaces du catalogue (plafond à p | 329 | 6 | 11 |  | 3D+ |
| `ctMat` | 30 | v146 : toits détaillés des espaces du catalogue (plafond à p | 69 | 2 | 14 |  |  |
| `ctPlaster` | 31 | v146 : toits détaillés des espaces du catalogue (plafond à p | 366 | 0 | 1 |  | 3D+ |
| `ctBlack` | 32 | v146 : toits détaillés des espaces du catalogue (plafond à p | 110 | 0 | 2 |  |  |
| `ctGlowM` | 33 | v146 : toits détaillés des espaces du catalogue (plafond à p | 296 | 0 | 1 |  | 3D+ |
| `ctSkies` | 35 | v146 : toits détaillés des espaces du catalogue (plafond à p | 1093 | 3 | 1 |  |  |
| `ctSpot` | 42 | v146 : toits détaillés des espaces du catalogue (plafond à p | 1472 | 6 | 1 |  | 3D+ |
| `ctLens` | 51 | v146 : toits détaillés des espaces du catalogue (plafond à p | 148 | 0 | 2 |  | 3D+ |
| `ctSpotBlack` | 52 | v146 : toits détaillés des espaces du catalogue (plafond à p | 163 | 0 | 2 |  |  |
| `ctScallopM` | 54 | v146 : toits détaillés des espaces du catalogue (plafond à p | 920 | 0 | 1 |  | 3D+ |
| `ctHaloM` | 58 | v146 : toits détaillés des espaces du catalogue (plafond à p | 708 | 0 | 1 |  | 3D+ |
| `ctLights` | 60 | v146 : toits détaillés des espaces du catalogue (plafond à p | 3094 | 6 | 2 |  | 3D+ |
| `ctRails` | 78 | v146 : toits détaillés des espaces du catalogue (plafond à p | 2130 | 4 | 1 |  | 3D+ |
| `ctLantern` | 91 | v146 : toits détaillés des espaces du catalogue (plafond à p | 2118 | 3 | 1 |  | 3D+ |
| `ctPlafond` | 101 | v146 : toits détaillés des espaces du catalogue (plafond à p | 2493 | 2 | 1 |  | 3D+ |
| `ctHalle` | 115 | v146 : toits détaillés des espaces du catalogue (plafond à p | 6893 | 2 | 1 |  | 3D+ |

### real6.js

| Fonction | Ligne | Zone | Taille | Param. | Réf. | Redéf. | Effets |
|---|---|---|---|---|---|---|---|
| `pgAcc` | 4 | v146 : plantes d'intérieur détaillées (6 espèces), taille ré | 41 | 0 | 27 |  |  |
| `pgMesh` | 5 | v146 : plantes d'intérieur détaillées (6 espèces), taille ré | 300 | 4 | 12 |  | 3D+ |
| `pgBlade` | 7 | v146 : plantes d'intérieur détaillées (6 espèces), taille ré | 587 | 6 | 4 |  |  |
| `pgTube` | 12 | v146 : plantes d'intérieur détaillées (6 espèces), taille ré | 987 | 6 | 20 |  |  |
| `pgLathe` | 19 | v146 : plantes d'intérieur détaillées (6 espèces), taille ré | 499 | 5 | 9 |  |  |
| `pgM` | 22 | v146 : plantes d'intérieur détaillées (6 espèces), taille ré | 132 | 5 | 3 |  |  |
| `pgLeafTex` | 24 | v146 : plantes d'intérieur détaillées (6 espèces), taille ré | 3186 | 1 | 3 |  | 3D+ |
| `pgStemM` | 39 | v146 : plantes d'intérieur détaillées (6 espèces), taille ré | 259 | 1 | 2 |  |  |
| `pgPlant` | 49 | --- espèces | 7355 | 5 | 1 |  | 3D+ |
| `pgPotM` | 84 | --- 10 pots design | 2074 | 1 | 4 |  |  |
| `pgPot` | 98 | --- 10 pots design | 4523 | 4 | 3 |  | 3D+ |
| `rzPlant` | 118 | --- 10 pots design | 626 | 2 | 4 | 1 | S 3D+ 3D− |

### real8.js

| Fonction | Ligne | Zone | Taille | Param. | Réf. | Redéf. | Effets |
|---|---|---|---|---|---|---|---|
| `pgTreeLeafMesh` | 4 | 1. Olivier et ficus : tronc, charpentières, rameaux, feuille | 1110 | 3 | 1 |  | 3D+ |
| `pgTree` | 9 | 1. Olivier et ficus : tronc, charpentières, rameaux, feuille | 3708 | 5 | 1 |  |  |
| `OFF` | 34 | 2. Chaises : contreplaqué de chêne naturel (veinage marqué,  | 129 | 1 | 5 |  |  |
| `ringM` | 36 | 2. Chaises : contreplaqué de chêne naturel (veinage marqué,  | 163 | 0 | 1 |  | 3D+ |
| `rzShadows` | 41 | 3. Ombres portées plus marquées en mode photo (le « soleil » | 256 | 0 | 2 |  |  |
| `rbox` | 44 | 4. Canapé (cuir, tissu ou velours ; pieds ; longueur ; coule | 1139 | 7 | 32 |  |  |
| `sfMat` | 49 | 4. Canapé (cuir, tissu ou velours ; pieds ; longueur ; coule | 1014 | 1 | 7 |  |  |
| `rzSofa` | 54 | 4. Canapé (cuir, tissu ou velours ; pieds ; longueur ; coule | 2225 | 2 | 1 |  |  |
| `m3Loaders` | 82 | 5. Socle + forme 3D importée (3DS, GLB, glTF, OBJ, STL, PLY, | 791 | 0 | 1 |  |  |
| `m3B64` | 85 | 5. Socle + forme 3D importée (3DS, GLB, glTF, OBJ, STL, PLY, | 135 | 1 | 1 |  |  |
| `m3Parse` | 86 | 5. Socle + forme 3D importée (3DS, GLB, glTF, OBJ, STL, PLY, | 3597 | 2 | 3 | 1 |  |
| `m3Load` | 99 | 5. Socle + forme 3D importée (3DS, GLB, glTF, OBJ, STL, PLY, | 1134 | 1 | 1 |  | 3D+ |
| `m3Mat` | 106 | 5. Socle + forme 3D importée (3DS, GLB, glTF, OBJ, STL, PLY, | 463 | 1 | 1 |  |  |
| `m3Import` | 115 | 5. Socle + forme 3D importée (3DS, GLB, glTF, OBJ, STL, PLY, | 1982 | 1 | 1 |  |  |
| `m3Parse3ds` | 129 | 6. Format .3ds (3ds Max / 3D Studio) : objets, couleurs des  | 2558 | 1 | 1 |  |  |
| `num` | 168 | 8. Grande halle : structure métallique paramétrable (profilé | 120 | 4 | 14 |  |  |
| `sync` | 169 | 8. Grande halle : structure métallique paramétrable (profilé | 326 | 0 | 22 |  | DOM |
| `set` | 170 | 8. Grande halle : structure métallique paramétrable (profilé | 61 | 2 | 21 |  | S |
| `sync` | 176 | 9. Fiche d'une œuvre ouverte : la barre de boutons (menu ☰ e | 188 | 0 | 22 |  | DOM |
| `fix` | 183 | 10. Flèches de déplacement et boutons œuvre précédente / sui | 935 | 0 | 2 |  | DOM |
| `sync` | 194 | 10. Flèches de déplacement et boutons œuvre précédente / sui | 341 | 0 | 22 |  | DOM |
| `swap` | 197 | 13. Positions de caméra interverties : « Retour » (menu) ⇄ b | 483 | 0 | 3 |  |  |
| `rtClean` | 202 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 1462 | 1 | 3 |  | DOM |
| `rtText` | 210 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 260 | 1 | 1 |  | DOM |
| `aboutHTML` | 211 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 69 | 0 | 4 |  |  |
| `q` | 237 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 21 | 1 | 1515 |  |  |
| `cnt` | 237 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 125 | 0 | 25 |  | DOM |
| `st` | 238 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 879 | 0 | 222 |  | DOM |
| `hx` | 242 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 142 | 1 | 78 |  |  |
| `fam` | 243 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 51 | 1 | 4 |  |  |
| `lineHTML` | 244 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 399 | 2 | 1 |  |  |
| `parseLines` | 245 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 1495 | 1 | 2 |  |  |
| `live` | 256 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 188 | 0 | 16 |  |  |
| `open` | 257 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 474 | 0 | 33 |  | DOM |
| `close` | 263 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 166 | 1 | 24 |  | DOM |
| `selLine` | 269 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 233 | 0 | 2 |  |  |
| `keepSel` | 270 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 108 | 0 | 2 |  |  |
| `putSel` | 270 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 88 | 0 | 2 |  |  |
| `sync` | 283 | 14. Présentation de l'exposition : icône ⓘ à côté du titre + | 79 | 0 | 22 |  |  |
| `isP` | 315 | 17. v164 : taille de l'affiche dans l'éditeur — saisie en cm | 29 | 1 | 4 |  |  |
| `lay` | 316 | 17. v164 : taille de l'affiche dans l'éditeur — saisie en cm | 600 | 0 | 4 |  | DOM |
| `reb` | 319 | 17. v164 : taille de l'affiche dans l'éditeur — saisie en cm | 74 | 0 | 3 |  |  |
| `restore` | 321 | 17. v164 : taille de l'affiche dans l'éditeur — saisie en cm | 61 | 0 | 4 |  |  |
| `setW` | 324 | 17. v164 : taille de l'affiche dans l'éditeur — saisie en cm | 145 | 2 | 3 |  |  |
| `setH` | 325 | 17. v164 : taille de l'affiche dans l'éditeur — saisie en cm | 93 | 1 | 3 |  |  |
| `TY` | 335 | 18. v164 : canapés design — 6 styles (box cuir, lounge bas,  | 116 | 6 | 25 |  |  |
| `sL` | 336 | 18. v164 : canapés design — 6 styles (box cuir, lounge bas,  | 44 | 1 | 7 |  |  |
| `fMat` | 337 | 18. v164 : canapés design — 6 styles (box cuir, lounge bas,  | 199 | 1 | 5 |  |  |
| `fin` | 338 | 18. v164 : canapés design — 6 styles (box cuir, lounge bas,  | 74 | 4 | 15 |  |  |
| `nSeat` | 339 | 18. v164 : canapés design — 6 styles (box cuir, lounge bas,  | 21 | 1 | 3 |  |  |
| `cushions` | 341 | 18. v164 : canapés design — 6 styles (box cuir, lounge bas,  | 352 | 16 | 3 |  |  |
| `lounge` | 345 | 18. v164 : canapés design — 6 styles (box cuir, lounge bas,  | 915 | 2 | 3 |  |  |
| `scandi` | 354 | 18. v164 : canapés design — 6 styles (box cuir, lounge bas,  | 653 | 2 | 1 |  |  |
| `modu` | 361 | 18. v164 : canapés design — 6 styles (box cuir, lounge bas,  | 434 | 2 | 1 |  |  |
| `angle` | 366 | 18. v164 : canapés design — 6 styles (box cuir, lounge bas,  | 855 | 2 | 1 |  |  |
| `cube` | 374 | 18. v164 : canapés design — 6 styles (box cuir, lounge bas,  | 843 | 2 | 1 |  |  |
| `nW` | 440 | 20. v165 : fenêtre « À propos » mieux mise en page + champ P | 37 | 0 | 1 |  |  |
| `wl` | 440 | 20. v165 : fenêtre « À propos » mieux mise en page + champ P | 89 | 1 | 34 |  |  |
| `go` | 449 | 20. v165 : fenêtre « À propos » mieux mise en page + champ P | 75 | 0 | 9 |  |  |
| `rf` | 450 | 20. v165 : fenêtre « À propos » mieux mise en page + champ P | 258 | 0 | 8 |  | DOM |
| `L` | 462 | 21. v165 : onglet Toit — formes retirées (pyramide, dôme, vo | 53 | 1 | 515 |  |  |
| `grp` | 466 | 21. v165 : onglet Toit — formes retirées (pyramide, dôme, vo | 166 | 3 | 4 |  | DOM |
| `lbl` | 471 | 21. v165 : onglet Toit — formes retirées (pyramide, dôme, vo | 125 | 2 | 12 |  |  |
| `IN` | 472 | 21. v165 : onglet Toit — formes retirées (pyramide, dôme, vo | 20 | 2 | 13 |  |  |
| `DS` | 472 | 21. v165 : onglet Toit — formes retirées (pyramide, dôme, vo | 176 | 3 | 4 |  | DOM |
| `show` | 472 | 21. v165 : onglet Toit — formes retirées (pyramide, dôme, vo | 21 | 2 | 27 |  |  |
| `mat` | 500 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 25 | 2 | 70 |  |  |
| `roofDetails` | 501 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 7161 | 0 | 1 |  | 3D+ |
| `base` | 542 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 54 | 0 | 39 |  |  |
| `poly` | 542 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 47 | 0 | 22 |  |  |
| `sigOf` | 542 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 58 | 1 | 2 |  |  |
| `dI` | 543 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 72 | 0 | 3 |  |  |
| `wins` | 544 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 41 | 0 | 19 |  | S |
| `isW` | 544 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 19 | 0 | 8 |  |  |
| `seg` | 545 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 451 | 1 | 33 |  |  |
| `nearWall` | 547 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 413 | 2 | 3 |  |  |
| `model` | 549 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 45 | 0 | 2 |  |  |
| `newW` | 550 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 310 | 1 | 2 |  |  |
| `lwOf` | 552 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 41 | 1 | 1 |  |  |
| `fill` | 572 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 822 | 0 | 38 |  | DOM |
| `show` | 576 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 234 | 0 | 27 |  | DOM |
| `commit` | 577 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 78 | 0 | 10 |  |  |
| `hit` | 580 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 462 | 2 | 19 |  |  |
| `XY` | 582 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 81 | 1 | 15 |  |  |
| `XY` | 582 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 81 | 1 | 15 |  |  |
| `mv` | 589 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 811 | 1 | 18 |  |  |
| `up` | 595 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 143 | 1 | 38 |  |  |
| `sync` | 600 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 1216 | 0 | 22 |  |  |
| `memo` | 606 | 22. v165 : toits plus réalistes — bac acier nervuré, tirants | 108 | 0 | 2 |  |  |
| `bOf` | 617 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 114 | 0 | 2 |  |  |
| `pack` | 619 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 138 | 1 | 1 |  |  |
| `unpack` | 619 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 50 | 1 | 1 |  |  |
| `stOf` | 620 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 59 | 0 | 3 |  |  |
| `thumb` | 621 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 295 | 0 | 6 |  |  |
| `hm` | 622 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 111 | 0 | 32 |  |  |
| `name` | 626 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 1064 | 2 | 18 |  |  |
| `ico` | 630 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 210 | 1 | 12 |  |  |
| `record` | 631 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 295 | 1 | 4 |  |  |
| `later` | 633 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 118 | 2 | 4 |  |  |
| `go` | 634 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 1120 | 2 | 9 |  | S blocks |
| `reset` | 636 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 93 | 1 | 3 |  |  |
| `draw` | 644 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 872 | 0 | 17 |  | DOM |
| `flush` | 661 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 89 | 0 | 4 |  |  |
| `base` | 672 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 68 | 0 | 39 |  |  |
| `un` | 673 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 63 | 1 | 3 |  |  |
| `sub` | 673 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 28 | 2 | 12 |  |  |
| `dot` | 673 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 26 | 2 | 13 |  |  |
| `ad` | 673 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 34 | 3 | 21 |  |  |
| `isN` | 675 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 20 | 0 | 7 |  |  |
| `doorE` | 676 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 26 | 0 | 2 |  |  |
| `rec` | 678 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 709 | 1 | 22 |  |  |
| `recOfEdge` | 682 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 73 | 1 | 2 |  |  |
| `nearE` | 683 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 351 | 2 | 2 |  |  |
| `outN` | 684 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 115 | 2 | 3 |  |  |
| `capH` | 686 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 158 | 0 | 4 |  |  |
| `fixH` | 687 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 479 | 1 | 4 |  |  |
| `done` | 689 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 44 | 0 | 32 |  |  |
| `create` | 690 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 647 | 2 | 3 |  |  |
| `update` | 694 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 563 | 4 | 4 |  |  |
| `remove` | 698 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 315 | 1 | 1 |  |  |
| `fill` | 716 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 809 | 0 | 38 |  | DOM |
| `sideOf` | 719 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 64 | 1 | 2 |  |  |
| `save` | 720 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 71 | 0 | 12 |  | stockage |
| `along` | 729 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 32 | 3 | 34 |  |  |
| `up` | 736 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 124 | 1 | 38 |  |  |
| `curKs` | 741 | 24. v168 : panneau « Historique » du plan 2D (façon Photosho | 41 | 0 | 1 |  |  |
| `touchDev` | 758 | 27. v171 : animation d'ouverture — titre de l'exposition à l | 95 | 0 | 1 |  |  |
| `low` | 772 | - scintillement | 71 | 0 | 3 |  |  |
| `aniso` | 776 | - scintillement | 183 | 0 | 2 |  |  |
| `isPub` | 784 | - scintillement | 84 | 0 | 1 |  | DOM |
| `idb` | 787 | - scintillement | 200 | 0 | 3 |  | stockage |
| `put` | 788 | - scintillement | 511 | 1 | 13 |  | stockage |
| `get` | 790 | - scintillement | 303 | 0 | 2 |  | stockage |
| `del` | 791 | - scintillement | 146 | 0 | 5 |  | stockage |
| `now` | 792 | - scintillement | 52 | 0 | 15 |  |  |
| `hm` | 793 | - scintillement | 163 | 1 | 32 |  |  |
| `mark` | 797 | - scintillement | 372 | 1 | 8 |  | DOM |
| `tick` | 799 | - scintillement | 291 | 2 | 12 |  |  |
| `soon` | 800 | - scintillement | 55 | 0 | 1 |  |  |
| `restore` | 810 | - scintillement | 314 | 1 | 4 |  |  |
| `boot` | 812 | - scintillement | 1036 | 0 | 1 |  | DOM |
| `wait` | 820 | - scintillement | 153 | 0 | 5 |  | DOM |
| `cote` | 828 | - scintillement | 1133 | 8 | 1 |  |  |
| `feats` | 837 | - scintillement | 611 | 3 | 2 |  |  |
| `both` | 842 | - scintillement | 496 | 8 | 2 |  |  |
| `fp` | 864 | - scintillement | 189 | 1 | 14 |  |  |
| `round` | 866 | - scintillement | 42 | 1 | 6 |  |  |
| `kn` | 868 | - scintillement | 20 | 1 | 2 |  |  |
| `vis` | 872 | - scintillement | 16 | 0 | 15 |  |  |
| `lk` | 872 | - scintillement | 14 | 0 | 17 |  |  |
| `live` | 873 | - scintillement | 53 | 1 | 16 |  |  |
| `deg` | 874 | - scintillement | 50 | 1 | 3 |  |  |
| `toW` | 876 | - scintillement | 100 | 3 | 5 |  |  |
| `inside` | 877 | - scintillement | 234 | 4 | 3 |  |  |
| `hit` | 879 | - scintillement | 236 | 2 | 19 |  | chairs |
| `rotH` | 881 | - scintillement | 139 | 1 | 3 |  |  |
| `showRot` | 882 | - scintillement | 40 | 0 | 3 |  |  |
| `move` | 884 | - scintillement | 39 | 1 | 7 |  |  |
| `famOf` | 889 | - scintillement | 48 | 1 | 2 |  |  |
| `h2r` | 893 | - scintillement | 143 | 1 | 3 |  |  |
| `mix` | 894 | - scintillement | 122 | 3 | 13 |  |  |
| `lum` | 895 | - scintillement | 59 | 1 | 4 |  |  |
| `hideTip` | 937 | - scintillement | 30 | 0 | 4 |  |  |
| `plx` | 938 | - scintillement | 34 | 0 | 36 |  |  |
| `XY` | 939 | - scintillement | 82 | 1 | 15 |  |  |
| `XY` | 939 | - scintillement | 82 | 1 | 15 |  |  |
| `XY` | 939 | - scintillement | 82 | 1 | 15 |  |  |
| `lkMsg` | 940 | - scintillement | 138 | 0 | 3 |  |  |
| `v2` | 986 | - scintillement | 55 | 1 | 26 |  |  |
| `v2` | 986 | - scintillement | 55 | 1 | 26 |  |  |
| `fire` | 987 | - scintillement | 132 | 2 | 10 |  |  |
| `render` | 989 | - scintillement | 1072 | 3 | 1 |  | DOM |
| `furnParts` | 996 | - scintillement | 1117 | 1 | 1 |  |  |
| `topInfo` | 1004 | - scintillement | 2458 | 0 | 3 |  | DOM |
| `hex2rgb` | 1031 | - scintillement | 77 | 1 | 2 |  |  |
| `rgb2hex` | 1032 | - scintillement | 106 | 3 | 1 |  |  |
| `hsl2hex` | 1033 | - scintillement | 158 | 3 | 2 |  |  |
| `hex2hsl` | 1034 | - scintillement | 290 | 1 | 2 |  |  |
| `savePal` | 1038 | - scintillement | 71 | 0 | 1 |  | stockage |
| `drawPal` | 1039 | - scintillement | 250 | 0 | 2 |  | DOM |
| `showFC` | 1050 | - scintillement | 160 | 0 | 2 |  | DOM |
| `setFC` | 1051 | - scintillement | 123 | 1 | 3 |  | stockage |
| `openTSL` | 1055 | - scintillement | 4094 | 2 | 3 |  | DOM |
| `closeTSL` | 1076 | - scintillement | 99 | 1 | 5 |  |  |
| `ori` | 1097 | - scintillement | 45 | 1 | 4 |  |  |
| `norm` | 1098 | - scintillement | 49 | 1 | 3 |  |  |
| `ctr` | 1099 | - scintillement | 59 | 1 | 1 |  |  |
| `rotPt` | 1100 | - scintillement | 120 | 3 | 2 |  |  |
| `rotQ` | 1102 | - scintillement | 437 | 3 | 2 |  |  |
| `canRound` | 1111 | v190 : barre de menus, aperçu 3D, Formes | 29 | 1 | 4 |  |  |
| `corners` | 1112 | v190 : barre de menus, aperçu 3D, Formes | 555 | 1 | 4 |  |  |
| `arrOf` | 1116 | v190 : barre de menus, aperçu 3D, Formes | 130 | 2 | 5 |  |  |
| `wOn` | 1126 | v190 : barre de menus, aperçu 3D, Formes | 97 | 0 | 3 |  |  |
| `widgets` | 1127 | v190 : barre de menus, aperçu 3D, Formes | 346 | 0 | 3 |  |  |
| `rotZone` | 1140 | v190 : barre de menus, aperçu 3D, Formes | 330 | 2 | 2 |  |  |
| `rotCur` | 1142 | v190 : barre de menus, aperçu 3D, Formes | 561 | 3 | 3 |  |  |
| `ico` | 1170 | v190 : barre de menus, aperçu 3D, Formes | 241 | 1 | 12 |  |  |
| `field` | 1172 | v190 : barre de menus, aperçu 3D, Formes | 356 | 3 | 5 |  |  |
| `fillR` | 1174 | v190 : barre de menus, aperçu 3D, Formes | 2042 | 0 | 4 |  | DOM |
| `secOf` | 1201 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 55 | 1 | 4 |  |  |
| `body` | 1210 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 63 | 1 | 13 |  | DOM |
| `mobP` | 1215 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 2526 | 0 | 1 |  | PX DOM |
| `save` | 1234 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 70 | 0 | 12 |  | stockage |
| `open` | 1256 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 710 | 3 | 33 |  | DOM |
| `auto` | 1269 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 480 | 0 | 1 |  | DOM |
| `pred` | 1280 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 126 | 1 | 1 |  |  |
| `segD` | 1281 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 181 | 3 | 1 |  |  |
| `solid` | 1282 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 116 | 2 | 2 |  | 3D+ |
| `btn` | 1301 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 43 | 1 | 14 |  |  |
| `G` | 1312 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 29 | 1 | 77 |  |  |
| `show` | 1314 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 187 | 2 | 27 |  | DOM stockage |
| `close` | 1317 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 36 | 0 | 24 |  |  |
| `nameOf` | 1318 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 79 | 1 | 8 |  |  |
| `keyOf` | 1319 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 75 | 1 | 1 |  |  |
| `open` | 1320 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 730 | 1 | 33 |  | DOM |
| `fixPP` | 1343 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 177 | 0 | 3 |  |  |
| `FULL` | 1346 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 40 | 0 | 3 |  |  |
| `moving` | 1349 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 32 | 0 | 3 |  |  |
| `wood` | 1364 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 166 | 1 | 9 |  |  |
| `boucle` | 1365 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 226 | 1 | 1 |  | 3D+ |
| `fabric` | 1366 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 182 | 1 | 2 |  |  |
| `laque` | 1367 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 138 | 1 | 2 |  |  |
| `metal` | 1368 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 40 | 1 | 3 |  |  |
| `box` | 1369 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 169 | 10 | 64 |  | 3D+ |
| `leg` | 1371 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 486 | 7 | 30 |  | 3D+ |
| `bar` | 1374 | 34. v185 : panneaux du plan 2D regroupés en onglets, par pri | 34 | 6 | 53 |  |  |
| `lounge` | 1376 | - fauteuil lounge : deux flancs en cadre (traîneau), assise  | 1090 | 2 | 3 |  |  |
| `shellChair` | 1384 | - chaise coque : profil assise + dossier extrudé, largeur va | 2723 | 2 | 1 |  |  |
| `canteen` | 1404 | - table de réfectoire : plateau, ceinture, pieds carrés | 513 | 2 | 1 |  |  |
| `woodTable` | 1408 | - table plateau bois : pieds acier fuselés en biais | 501 | 2 | 1 |  |  |
| `addTiles` | 1420 | - table plateau bois : pieds acier fuselés en biais | 974 | 0 | 1 |  | DOM |
| `tick` | 1424 | - table plateau bois : pieds acier fuselés en biais | 53 | 0 | 12 |  |  |
| `mvOp` | 1434 | b. les réglages de modèle (Modèle, Structure, Longueur…) pas | 99 | 0 | 2 |  |  |
| `labs` | 1438 | c. rôles des pièces : « p » = matière principale (assise, co | 51 | 1 | 1 |  |  |
| `parts` | 1439 | c. rôles des pièces : « p » = matière principale (assise, co | 205 | 1 | 34 |  |  |
| `roleOf` | 1440 | c. rôles des pièces : « p » = matière principale (assise, co | 165 | 2 | 4 |  |  |
| `hexOf` | 1441 | c. rôles des pièces : « p » = matière principale (assise, co | 125 | 1 | 2 |  |  |
| `tint` | 1442 | c. rôles des pièces : « p » = matière principale (assise, co | 223 | 2 | 24 |  |  |
| `applyMo` | 1443 | c. rôles des pièces : « p » = matière principale (assise, co | 355 | 1 | 1 |  |  |
| `purge` | 1448 | c. rôles des pièces : « p » = matière principale (assise, co | 407 | 0 | 1 |  | 3D− |
| `cur` | 1453 | d. la fiche | 96 | 0 | 115 |  |  |
| `tabs` | 1454 | d. la fiche | 56 | 0 | 1 |  |  |
| `fill` | 1455 | d. la fiche | 1141 | 0 | 38 |  | DOM |
| `upd` | 1466 | d. la fiche | 123 | 2 | 8 |  |  |
| `bvis` | 1479 | e. cubes dans le plan 2D : dessinés à leur place et dans leu | 16 | 0 | 2 |  |  |
| `blk` | 1479 | e. cubes dans le plan 2D : dessinés à leur place et dans leu | 14 | 0 | 24 |  |  |
| `bpoly` | 1480 | e. cubes dans le plan 2D : dessinés à leur place et dans leu | 152 | 1 | 1 |  |  |
| `bhit` | 1481 | e. cubes dans le plan 2D : dessinés à leur place et dans leu | 320 | 2 | 2 |  | blocks |
| `plxH` | 1491 | e. cubes dans le plan 2D : dessinés à leur place et dans leu | 43 | 0 | 2 |  |  |
| `moveMesh` | 1492 | e. cubes dans le plan 2D : dessinés à leur place et dans leu | 118 | 1 | 1 |  |  |
| `rbox` | 1509 | f. fauteuil lounge : coussins aux arêtes arrondies (boîte «  | 641 | 11 | 32 |  | 3D+ |
| `tagK` | 1518 | f. fauteuil lounge : coussins aux arêtes arrondies (boîte «  | 177 | 2 | 3 |  |  |
| `objs` | 1526 | f. fauteuil lounge : coussins aux arêtes arrondies (boîte «  | 74 | 1 | 6 |  |  |

### real9.js

| Fonction | Ligne | Zone | Taille | Param. | Réf. | Redéf. | Effets |
|---|---|---|---|---|---|---|---|
| `K` | 4 | — | 83 | 1 | 57 |  |  |
| `clk` | 5 | — | 47 | 1 | 33 |  |  |
| `on` | 5 | — | 43 | 1 | 91 |  |  |
| `mine` | 6 | — | 28 | 0 | 5 |  |  |
| `refresh` | 6 | — | 23 | 0 | 7 |  |  |
| `done` | 8 | — | 71 | 1 | 32 |  |  |
| `go3D` | 9 | — | 48 | 1 | 8 |  |  |
| `editing` | 9 | — | 41 | 0 | 6 |  | DOM |
| `paneEl` | 11 | — | 79 | 1 | 2 |  |  |
| `paneOn` | 12 | — | 168 | 1 | 1 |  | DOM |
| `tab` | 13 | — | 76 | 1 | 10 |  | DOM |
| `selAll` | 14 | — | 69 | 0 | 1 |  | PX |
| `selNone` | 14 | — | 36 | 0 | 2 |  | PX |
| `zoom` | 15 | — | 26 | 1 | 2 |  |  |
| `fname` | 23 | v190 : barre de menus, aperçu 3D, Formes | 48 | 0 | 1 |  |  |
| `save` | 24 | v190 : barre de menus, aperçu 3D, Formes | 409 | 0 | 12 |  |  |
| `saveNew` | 27 | v190 : barre de menus, aperçu 3D, Formes | 70 | 0 | 3 |  |  |
| `openFile` | 28 | v190 : barre de menus, aperçu 3D, Formes | 336 | 0 | 2 |  |  |
| `al` | 35 | v190 : barre de menus, aperçu 3D, Formes | 111 | 3 | 59 |  |  |
| `pf` | 36 | v190 : barre de menus, aperçu 3D, Formes | 104 | 2 | 6 |  |  |
| `btn` | 37 | v190 : barre de menus, aperçu 3D, Formes | 62 | 3 | 14 |  |  |
| `tool` | 38 | v190 : barre de menus, aperçu 3D, Formes | 52 | 3 | 3 |  |  |
| `name` | 99 | v190 : barre de menus, aperçu 3D, Formes | 141 | 0 | 18 |  | DOM |
| `items` | 102 | v190 : barre de menus, aperçu 3D, Formes | 36 | 1 | 2 |  |  |
| `build` | 103 | v190 : barre de menus, aperçu 3D, Formes | 1036 | 4 | 2 |  | DOM |
| `trim` | 110 | v190 : barre de menus, aperçu 3D, Formes | 59 | 1 | 4 |  |  |
| `hl` | 111 | v190 : barre de menus, aperçu 3D, Formes | 336 | 3 | 36 |  | DOM |
| `open` | 113 | v190 : barre de menus, aperçu 3D, Formes | 265 | 1 | 33 |  | DOM |
| `close` | 114 | v190 : barre de menus, aperçu 3D, Formes | 149 | 0 | 24 |  | DOM |
| `run` | 115 | v190 : barre de menus, aperçu 3D, Formes | 270 | 2 | 5 |  |  |
| `first` | 117 | v190 : barre de menus, aperçu 3D, Formes | 39 | 1 | 7 |  |  |
| `step` | 118 | v190 : barre de menus, aperçu 3D, Formes | 133 | 2 | 18 |  |  |
| `help` | 140 | v190 : barre de menus, aperçu 3D, Formes | 1415 | 0 | 2 |  | DOM |
| `ocam` | 164 | v190 : barre de menus, aperçu 3D, Formes | 169 | 0 | 4 |  | 3D+ |
| `pvFit` | 166 | v190 : barre de menus, aperçu 3D, Formes | 685 | 0 | 3 |  | 3D+ |
| `pvCut` | 170 | v190 : barre de menus, aperçu 3D, Formes | 320 | 0 | 3 |  | 3D+ |
| `rect` | 171 | v190 : barre de menus, aperçu 3D, Formes | 465 | 0 | 3 |  |  |
| `place` | 174 | v190 : barre de menus, aperçu 3D, Formes | 381 | 0 | 8 |  |  |
| `attach` | 176 | v190 : barre de menus, aperçu 3D, Formes | 173 | 0 | 4 |  | DOM |
| `detach` | 177 | v190 : barre de menus, aperçu 3D, Formes | 272 | 0 | 2 |  | DOM |
| `pvShow` | 178 | v190 : barre de menus, aperçu 3D, Formes | 165 | 1 | 8 |  | DOM |
| `pvBig` | 179 | v190 : barre de menus, aperçu 3D, Formes | 95 | 1 | 6 |  | DOM |
| `drag` | 184 | v190 : barre de menus, aperçu 3D, Formes | 552 | 2 | 35 |  |  |
| `fld` | 214 | v190 : barre de menus, aperçu 3D, Formes | 185 | 6 | 18 |  |  |
| `F` | 227 | v190 : barre de menus, aperçu 3D, Formes | 16 | 1 | 169 |  |  |
| `val` | 227 | v190 : barre de menus, aperçu 3D, Formes | 57 | 2 | 36 |  |  |
| `setTy` | 230 | v190 : barre de menus, aperçu 3D, Formes | 311 | 1 | 2 |  | DOM |
| `gen` | 233 | v190 : barre de menus, aperçu 3D, Formes | 1668 | 2 | 5 |  |  |
| `prm` | 244 | v190 : barre de menus, aperçu 3D, Formes | 134 | 0 | 3 |  |  |
| `at` | 245 | v190 : barre de menus, aperçu 3D, Formes | 48 | 3 | 12 |  |  |
| `sig` | 246 | v190 : barre de menus, aperçu 3D, Formes | 31 | 1 | 19 |  |  |
| `paint` | 248 | v190 : barre de menus, aperçu 3D, Formes | 617 | 3 | 34 |  |  |
| `draw` | 252 | v190 : barre de menus, aperçu 3D, Formes | 104 | 0 | 17 |  |  |
| `live` | 254 | v190 : barre de menus, aperçu 3D, Formes | 408 | 1 | 16 |  |  |
| `create` | 256 | v190 : barre de menus, aperçu 3D, Formes | 391 | 0 | 3 |  | PX DOM |
| `holePolys` | 259 | v190 : barre de menus, aperçu 3D, Formes | 590 | 1 | 1 |  |  |
| `holes` | 262 | v190 : barre de menus, aperçu 3D, Formes | 2040 | 1 | 13 |  | PX DOM |
| `showForms` | 273 | v190 : barre de menus, aperçu 3D, Formes | 219 | 1 | 5 |  | DOM |
| `fmTabSet` | 274 | v190 : barre de menus, aperçu 3D, Formes | 194 | 1 | 2 |  | DOM |
| `narrow` | 286 | v190 : barre de menus, aperçu 3D, Formes | 151 | 0 | 1 |  | DOM |

### real7.js

| Fonction | Ligne | Zone | Taille | Param. | Réf. | Redéf. | Effets |
|---|---|---|---|---|---|---|---|
| `step` | 6 | v146 : écran de chargement — préparation des textures haute  | 281 | 0 | 18 |  |  |
