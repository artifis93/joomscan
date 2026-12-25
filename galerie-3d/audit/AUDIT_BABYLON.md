# Audit spécifique Babylon.js

21/12/2026 — version v190 (`index.html` construit par `src/build.sh`).

Audit en lecture seule : **aucun code de l'application n'a été modifié.**
Les recommandations de la fin attendent votre autorisation.

Contraintes respectées :

- Babylon.js reste le moteur. Pas de Three.js.
- La version reste la 6.49, chargée depuis les mêmes 3 CDN.
- Le rendu, les fonctionnalités et la qualité graphique ne changent pas.

## Méthode et limites

- **Lecture du code.** Le script principal est assemblé
  (`base.html` + `real5–9.js`, environ 2 600 lignes). Dans ce document,
  les numéros de ligne renvoient à ce script assemblé.
- **Mesures en exécution.** Trois sondes Playwright lisent l'état de
  Babylon depuis la page : maillages, matériaux, textures, lumières,
  moteurs, boucles, appels de dessin. Elles répètent ensuite des
  opérations. Ces sondes sont hors du dépôt : elles ne servent qu'à
  mesurer.
- **Limite importante.** Ici, le rendu est fait en logiciel (Chromium
  SwiftShader, sans carte graphique). Par conséquent :
  - les nombres d'objets, d'appels de dessin et de textures sont exacts ;
  - les temps (images par seconde, millisecondes) ne disent rien de votre
    machine ;
  - le temps GPU n'est **pas mesurable** ici : pas de requête de minutage
    GPU.
- **Mémoire des textures.** C'est une estimation : largeur × hauteur ×
  4 octets, plus un tiers si la texture a des mipmaps. Elle compte chaque
  texture GPU une seule fois.

---

## 1. Architecture du moteur

| Élément | Constat | Où |
|---|---|---|
| Moteur | Un seul moteur principal : `new BABYLON.Engine($('c'), true, {antialias:true}, false)` | l. 5 |
| Second moteur | Un moteur hors écran (canevas 960×600, `preserveDrawingBuffer`) pour les vignettes photoréalistes des espaces. Il est créé une fois et réutilisé. | `SPR`, l. 904 |
| Scène | Une seule scène | l. 5 |
| Boucle de rendu | Un seul `runRenderLoop(() => scene.render())`, jamais arrêté | l. 2024 |
| Résolution | `BASE = 1/min(DPR, 2)`, puis réglage chaque seconde selon les images par seconde : moins de 28 → plus grossier, jusqu'à ×1,6 ; plus de 56 → plus fin. Réglage séparé, avec hystérésis, sur tactile. | l. 2012 |
| Caméras | Visite : `UniversalCamera` avec collisions, ellipsoïde, `minZ` .15. Aperçu du plan : `ArcRotateCamera` (`pxpvCam`). | — |
| Lumières | Ciel : `HemisphericLight` et texture d'environnement. Soleil : `DirectionalLight` avec ombres 2048. Œuvres : 2 `SpotLight` par œuvre. Murs : au plus 4 projecteurs muraux. Matériaux : `maxSimultaneousLights = 12` sur 16 d'entre eux. | — |
| Ombres | Soleil : `ShadowGenerator` 2048, contact hardening, `QUALITY_HIGH`. Projecteurs : un `ShadowGenerator` 1024 pour les 3 premières œuvres seulement. | l. 647–649 |
| Post-traitement | `DefaultRenderingPipeline` et `SSAO2`, attachés à la caméra de visite seulement. Sol : `MirrorTexture` (miroir). Reflets : `ReflectionProbe` 128 rendue une seule fois. | `rzPipe`, `rzFloor`, `rzEnv` |
| Géométrie | 84 appels `MeshBuilder`, 25 `new Mesh`, 9 endroits avec `thinInstance`, 9 `MergeMeshes`. Aucun `createInstance`. | — |
| Matériaux | 11 endroits qui créent un `PBRMaterial`, 42 qui créent un `StandardMaterial`. 6 caches aux règles différentes : `RZM`/`rzMat`, `CTM`/`ctMat`, `PC`, `TX`/`mkTex`, `TBM`, `TC`. | — |
| Nœuds | `TransformNode` comme racine de chaque mur, œuvre et meuble. Le mur est retrouvé par `parent`. | — |
| Événements | 20 abonnements `.add(` aux observables Babylon, dont 12 sur `onBeforeRender`. Aucun `.remove(`. 185 `addEventListener` pour 8 `removeEventListener`. | — |
| Chargement | `babylon.js` est attendu. Le script principal (`<script type="text/plain">`) est ensuite injecté. La texture d'environnement vient d'`assets.babylonjs.com`. Sans réseau, on continue sans elle au bout de 8 s. | — |

**Mesuré à l'exécution, au démarrage et après tous les cycles :**
- 1 moteur principal avec 1 scène et 1 boucle ;
- le moteur des vignettes : 1 scène et 1 boucle pendant un rendu, 0 et 0
  ensuite ;
- `EngineStore.LastCreatedScene` désigne toujours la scène principale.

**Pas de conflit de moteurs.**

## 2. Gestion des ressources

### 2.1 Ce qui est bien fait (mesuré)

- **Aucun orphelin.** Après chaque cycle, aucun maillage ne garde un
  matériau ni une texture détruits.
- **Mémoire JavaScript stable** : environ 97 Mo du début à la fin des
  sondes.
- **Le pipeline et le SSAO sont détruits avant d'être recréés.**
  Photo marche/arrêt ×6 et qualité ×4 : nombres stables.
- **La liste des ombres du soleil (`sunList`) est reconstruite à neuf.**
  Elle ne s'accumule pas.
- **Les textures de mur identiques partagent la même texture GPU.**
  - 24 objets `Texture` utilisent l'image de mur blanc `MURB`, mais une
    seule texture GPU, grâce au cache par adresse de Babylon.
  - Correction d'une première estimation de la sonde : « 134 Mo de
    doublons » était faux. Le coût réel est de 24 petits objets JavaScript.
- **Les matériaux de mur (`wmat`) sont en cache par numéro de mur (`WM`).**
  Ils ne sont pas recréés à chaque reconstruction.
- **Stables sur cycles répétés** (échauffement, puis N répétitions, mêmes
  nombres) :

  | Cycle | Répétitions |
  |---|---|
  | `rebuildAll` | ×10 |
  | toit | ×5 |
  | ambiances | ×3 |
  | retrait et remise des œuvres | ×4 |
  | suppression et recréation de volumes | ×5 |

  Ces cinq cycles sont stables quand les gorges lumineuses sont éteintes.
  Le test `tests/performances/memoire-3d.js` le vérifie (9 opérations).

### 2.2 Fuites et accumulations constatées

**F1 — Une vidéo supprimée continue de jouer.** *Gravité : haute.*
- Mesure :
  1. après l'ajout d'une œuvre vidéo : 1 `VideoTexture` ;
  2. après la suppression de l'œuvre : toujours 1, `video.paused === false` ;
  3. après l'ouverture d'une autre exposition : toujours 1, toujours en
     lecture.
- Cause : le cache `VT` (vidéos) n'est jamais vidé. Il n'y a ni `dispose`
  ni `delete`, ni à la suppression d'une œuvre, ni à l'ouverture d'un
  projet.
- Effet : décodage vidéo en arrière-plan et mémoire non rendue. Le son
  aussi, si la vidéo n'est pas muette.

**F2 — Gorges lumineuses : un matériau de plus à chaque reconstruction.**
*Gravité : moyenne.*
- Mesure, gorges allumées : matériaux `rzcv` 1 → 4 après 3 `rebuildAll`
  (+1 à chaque fois). Après 4 ouvertures d'exposition : +4. Un cycle
  « ouvrir le plan, appliquer, fermer » : +2. Un seul de ces matériaux est
  utilisé. Le nombre de maillages `rzcove` reste à 9.
- Cause :
  - `rzCove()` (l. 2287) crée un `StandardMaterial('rzcv')` à chaque appel ;
  - la pièce est démontée par `room.forEach(n => n.dispose())` (l. 318),
    sans libérer les matériaux ;
  - `rzled` ne grossit pas, `rzcv` si.
- `memoire-3d.js` ne le voyait pas : il travaille gorges éteintes.

**F3 — Une ouverture d'exposition construit les œuvres deux fois.**
*Gravité : moyenne, coûte du temps.*
- Mesure : une ouverture crée 69 textures ; 15 sont détruites aussitôt.
- Cause : `loadProject` (l. 1299) vide `TX`, appelle `rebuildAll()`, qui
  construit les œuvres, vide `TX` encore, puis appelle `buildWorks()`.
- Effet : images décodées deux fois. Les 2 `SpotLight` par œuvre, et les
  ombres des 3 premières, sont créés deux fois.

**F4 — Changer d'espace accumule des matériaux.** *Gravité : faible à
moyenne.*
- Mesure : après 7 espaces différents puis retour au premier :
  - 43 matériaux de plus, dont 17 PBR `m` et 6 `rzcv` sans maillage ;
  - 72 objets texture de plus, dont 56 sont des copies de `MURB`
    (même texture GPU).
- Causes :
  - `rzcv` : voir F2 ;
  - le cache `WM` grandit jusqu'au plus grand nombre de murs rencontré.
    Il est borné, mais ne rend rien quand on revient à un espace plus
    simple ;
  - `applySurf` crée 2 objets `Texture(MURB)` par mur (couleur et
    relief), au lieu d'un.
- La part sans limite est F2. Le reste est probablement borné.
  **Non vérifié** sur un nombre d'espaces beaucoup plus grand.

**F5 — Abonnements jamais retirés.** *Gravité : faible aujourd'hui.*
- 20 `.add(` sans `.remove(`.
- 177 écouteurs DOM de plus que de retraits.
- Mesure : stable sur les cycles. Ces abonnements sont posés une fois au
  démarrage. Le test mémoire compte les écouteurs : leur nombre ne bouge
  pas.
- Risque : seulement si, plus tard, une fonction qui abonne était appelée
  à chaque reconstruction.

### 2.3 Doublons sans fuite

- **2 groupes de matériaux identiques**, soit 6 matériaux en trop : 6 `m`
  et 2 `dm` de même réglage. Le coût est minime : un shader est compilé
  une fois par réglage identique.
- **Textures identiques** : 4 groupes, soit 35 objets en trop (`MURB` ×24
  ; une image PNG 256² ×2 ; une image PNG 128² ×7). Les objets JavaScript
  sont en double, pas la mémoire GPU, car le cache de Babylon les partage.

## 3. Rendu et performances

Mesures sur l'exposition de démonstration (`tests/exemple.json`).

| Mesure | Démarrage à vide | Exposition de démo |
|---|---|---|
| Maillages (actifs) | 69 | 252 (146) |
| Sommets | — | 38 700 |
| Matériaux | 31 | 69 (48 PBR, 21 Standard) |
| Objets texture / textures GPU | 41 / — | 81 / 48 |
| Mémoire textures GPU (estimation) | — | **≈ 121 Mo** |
| Lumières | 2 | 2 + 2 par œuvre (+ projecteurs muraux) |
| **Appels de dessin par image** | — | **383** au repos, mode photo aussi |
| Temps de rendu (SwiftShader) | — | 12–14 ms rendu, 36–38 ms image |

**Plus grosses textures :**
- carte d'ombres du soleil : 2048² ;
- prépasse du SSAO : 4 cibles à la taille de l'écran (ici 1500×894) ;
- images des œuvres et des murs : 1024² ;
- ombres des 3 premiers projecteurs : 1024² chacune ;
- miroir du sol.

### Points forts

- **Ombres gelées au repos.** Après 1,5 à 2,5 s sans interaction, et si
  rien n'est ajouté ni retiré, les cartes d'ombres passent à
  `refreshRate = 0` (l. 2014–2023). C'est déjà une forme de rendu à la
  demande pour la partie la plus coûteuse.
- **Reflets calculés une seule fois** (`REFRESHRATE_RENDER_ONCE`).
- **Projecteurs proches seulement** : ceux des œuvres éloignées ou hors
  champ sont éteints (v70).
- **Résolution adaptative**, qui protège les machines faibles.
- Ombres des projecteurs limitées à 3 œuvres. Sans cette limite, il y
  aurait 2 ombres de plus par œuvre.

### Points de coût

- **383 appels de dessin, c'est élevé pour 146 maillages actifs.** Causes
  probables :
  - chaque maillage est redessiné pour chaque carte d'ombres active et
    pour le miroir du sol ;
  - le SSAO fait sa propre prépasse ;
  - aucun maillage immobile n'est fusionné par matériau (cadres, ombres
    portées `ds`, bandeaux).
- **Rien n'est figé** : ni `freezeWorldMatrix`, ni `material.freeze`, ni
  `freezeActiveMeshes`. À chaque image, Babylon recalcule les matrices et
  revérifie les matériaux de 252 maillages, alors que l'immense majorité
  ne bouge pas.
- **Ni LOD, ni occlusion.** Ça ne pose pas de problème à cette taille,
  mais ça en posera sur une grande exposition, car le coût croît avec le
  nombre d'œuvres : 1 cadre, 1 toile, 1 ombre portée et 2 projecteurs
  par œuvre.
- **Toujours en rendu continu** à 60 images par seconde, même immobile.
  Cela consomme de la batterie sur portable et téléphone.

**Non vérifié ici, faute de GPU :** le temps GPU réel, le coût du SSAO et
du miroir, et le gain effectif de chaque piste. À mesurer sur votre Mac
avant et après chaque changement (l'inspecteur Babylon donne le temps GPU).

## 4. Comportement dans la galerie

| Action | Ce que fait le moteur | Constat |
|---|---|---|
| Créer ou changer d'espace | Pièce démontée (`room.forEach(dispose)`), murs, sol, toit, gorges, miroir et reflets reconstruits | F2, F4 |
| Modifier l'architecture (plan 2D) | Même chemin, puis `buildWorks` | +2 `rzcv` par cycle, si les gorges sont allumées |
| Placer une œuvre | `TransformNode`, toile, cadre, ombre portée, 2 projecteurs ; ombre pour les 3 premières | stable |
| Cadres et matériaux | Caches `PC`, `TX`, `rzMat` ; textures de surface réappliquées par `applySurf` | doublons d'objets, sans coût GPU |
| Navigation | Caméra avec collisions, survol, molette, déplacement au doigt | stable ; ombres dégelées pendant l'interaction |
| Enregistrer et ouvrir | `projectText` / `loadProject` | F3 (double construction), F1 (vidéos) |
| Détruire et recréer | Œuvres, volumes et meubles : `dispose` avec matériaux là où ils sont propres à l'objet | stable, sauf vidéos (F1) |
| Vignettes d'espaces | Moteur hors écran : une scène créée, rendue 6 fois, puis détruite | pas d'accumulation de scènes ni de boucles |

## 5. Stabilité

Cycles répétés dans un même onglet, avec échauffement :

| Cycle | Résultat |
|---|---|
| Reconstruction complète ×10 | stable (gorges éteintes) / +1 matériau à chaque fois (gorges allumées) |
| Ouverture d'exposition ×5 | +1 matériau à chaque fois (`rzcv`) |
| Plan ouvert, appliqué, fermé ×4 | +2 matériaux à chaque fois (`rzcv`) |
| Changement d'espace ×8 | +12 à +43 matériaux selon les espaces, bornés sauf `rzcv` |
| Photo, qualité, ambiances | stable |
| Suppression d'œuvres et de volumes | stable, sauf vidéo (F1) |
| Mémoire JavaScript | stable, environ 97 Mo |
| Erreurs JavaScript | aucune |

**Conflits entre objets :**
- Une seule recherche par nom : `getLightByName('h')`, la lumière du ciel,
  qui est unique. Les autres objets sont retrouvés par référence ou par
  `metadata`, donc les noms en double (`m`, `wp`, `b`) ne créent pas de
  confusion.
- La limite de 12 lumières par matériau est respectée grâce à
  `includedOnlyMeshes` et à l'extinction des projecteurs éloignés.

**Conclusion.** L'usage de Babylon.js est sain dans l'ensemble : un moteur,
une boucle, des pipelines libérés, pas d'orphelin et une mémoire stable.

Il y a 3 défauts réels à corriger :
1. **F1** : les vidéos ne sont pas libérées ;
2. **F2** : un matériau des gorges est perdu à chaque reconstruction ;
3. **F3** : une ouverture de projet construit les œuvres deux fois.

Le reste relève de l'optimisation.

## 6. Recommandations, à autoriser une par une

Chaque correction est indépendante et annulable par un `git revert`. Elle
sera suivie des tests ciblés et de `memoire-3d.js`.

| # | Correction | Risque | Test à ajouter |
|---|---|---|---|
| R1 | **F1** : à la suppression d'une œuvre vidéo et à l'ouverture d'un projet, mettre la vidéo en pause, libérer sa `VideoTexture` et la retirer de `VT` | faible | `video.js` : 0 vidéo en lecture après suppression et après ouverture |
| R2 | **F2** : dans `rzCove`, réutiliser un seul matériau `rzcv` (mettre à jour sa couleur) au lieu d'en créer un | très faible | `memoire-3d.js` : ajouter un passage gorges allumées |
| R3 | **F3** : dans `loadProject`, ne construire les œuvres qu'une fois | moyen : l'ordre des reconstructions compte | tous les tests d'ouverture et d'enregistrement, et le contrôle « 1 ouverture = N textures » |
| R4 (**écarté**, voir le journal) | Créer une seule `Texture(MURB)` par mur, pour la couleur et le relief | faible | mesure du nombre d'objets texture |
| R5 | `freezeWorldMatrix()` sur les murs, le sol, le toit et les gorges après construction ; dégel lors d'un déplacement | moyen | tests de déplacement et de rotation |
| R6 | Rendu à la demande à l'arrêt complet (caméra fixe, pas de vidéo, pas d'animation, pas d'interaction) | moyen : à mesurer, plus sensible | tests de navigation et de vidéo, mesure de consommation sur votre machine |

R5 et R6 ne changent pas l'image rendue. Ils ne seront faits que si une
mesure sur votre machine montre un gain.

**Pas recommandé :**
- changer de version de Babylon : rien ne le justifie ;
- remplacer le SSAO, les ombres ou le miroir : ils font la qualité
  visuelle ;
- fusionner les maillages des œuvres : ils doivent rester sélectionnables
  et déplaçables.
