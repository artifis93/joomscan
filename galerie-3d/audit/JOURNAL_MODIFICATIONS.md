# Journal des modifications — refactorisation de la Galerie 3D

Ce journal reçoit **une entrée par sous-étape** du PLAN_REFACTORISATION.
Chaque entrée indique :

- ce qui a été modifié, et pourquoi ;
- les tests passés ;
- le commit qui permet d'annuler la sous-étape (`git revert <commit>`).

## Version de référence

| Élément | Valeur |
|---|---|
| Commit | `f52b5f2` |
| Étiquette Git | `reference-audit-v190`, **locale seulement** : le dépôt distant refuse l'envoi d'étiquettes depuis cet environnement. Le commit `f52b5f2` est bien sur la branche distante. |
| Branche | `claude/galerie-3d-analysis-oo7q8q` |
| Fichier livré | `index.html`, titre « Galerie 3D v190 (test Babylon) », SHA-256 dans LISEZMOI.md |
| Tests | Suite principale 54/54 (Chromium) ; enregistrer-fichier 5/5, menu-plan 28/28, fichier-incomplet 8/8, fichier-piege 3/3 sur cette version exacte ; les autres tests ciblés sont réussis sur les versions de la journée (voir TESTS.md) |
| Données de démonstration et configurations | `tests/expo_desktop.json`, images de test, `src/build.sh` : inchangés |

Pour revenir à cette version : `git checkout f52b5f2`. Pour poser l'étiquette sur votre Mac : `git tag reference-audit-v190 f52b5f2`.

Les 3 dernières corrections de la recherche de bugs ont été faites **avant**
la demande d'audit, puis testées et incluses dans ce commit de référence :

- Ctrl+S partout dans l'éditeur ;
- fichier d'enregistrement devenu inaccessible, maintenant signalé ;
- trous qui se chevauchent, maintenant refusés.

Elles sont décrites dans TESTS.md.

## Entrées

### 21/12/2026 — Audit et diagnostic

- **Modifications du code :** aucune.
- **Ajouté :** dossier `audit/` avec les 7 livrables.
- **Mesures faites :**
  - arbre syntaxique du script assemblé ;
  - doublons ;
  - surcharges ;
  - compteurs de ressources Babylon et d'écouteurs après des opérations
    répétées.
- **Outils de mesure :** scripts temporaires, non ajoutés au dépôt. Ils
  deviendront les tests de l'étape 0 si le plan est accepté.
- **En attente :** votre autorisation pour commencer l'étape 0.

### 21/12/2026 — Étape 0.2 : démarrage commun des tests ciblés

- **Modifié :** tests seulement. Aucun code de l'application.
  - nouveau `tests/outils.js` : `ok()` et `ouvrir()` (lancement de
    Chromium, chargement de la galerie, attente de la fin de l'ouverture,
    collecte des erreurs) ;
  - les 14 tests ciblés l'utilisent. Seules leurs lignes de démarrage ont
    changé : chaque contrôle est identique. Les variantes (taille de fenêtre,
    téléchargements, boîtes de dialogue, faux sélecteur de fichier, filtre
    de la console, pause après l'ouverture) sont conservées une par une ;
  - TESTS.md : comment écrire un nouveau test.
- **Pourquoi :** les mêmes 6 à 7 lignes étaient copiées dans 14 fichiers.
- **Incident pendant la migration :** `cube-enregistrement.js` et
  `fiche-meubles.js` utilisaient aussi `fs` ou `path` après le démarrage.
  Leur premier passage a échoué (« path is not defined », et le fichier
  téléchargé n'était plus lu). Les deux `require` ont été remis, et les deux
  tests repassent.
- **Tests :** les 14 tests ciblés, un par un, sur `index.html` v190 :
  **183/183 OK**, aucune erreur JavaScript. Le détail : couleurs-barre 15,
  cube-enregistrement 12, enregistrer-fichier 5, fiche-meubles 16,
  fichier-incomplet 8, fichier-piege 3, lissage-3d 6, menu-plan 28,
  mobilier-2d 11, mobilier-outils 21, nouveaux-meubles 10, onglets-plan 17,
  rotation-arrondis 18, selection-2d 13. Suite principale non relancée :
  `suite.js` n'est pas modifié.
- **Annulation :** `git revert` de ce commit.

### 21/12/2026 — Étape 0.4 : test de stabilité de la mémoire 3D

- **Ajouté :** `tests/memoire-3d.js` (10 contrôles). Aucun code de
  l'application n'est modifié.
  - Il charge l'exposition de démonstration, avec 2 volumes et un toit à
    deux pans.
  - Pour chacune des 9 opérations, il fait un premier passage (un cache
    peut s'y remplir), puis il compte les maillages, matières, textures,
    géométries, nœuds et lumières, et les écouteurs de window et document.
  - Il répète ensuite l'opération 2 à 5 fois, puis recompte. Les nombres
    doivent être identiques.
  - Les 9 opérations : reconstruire la salle, le toit, les sièges, les
    œuvres ; changer de toit ; rouvrir l'exposition ; ouvrir et fermer le
    plan 2D ; appliquer le plan ; panneau Formes.
- **Pourquoi :** l'audit a mesuré l'absence de fuite à la main. Ce test
  garde cette mesure pendant toute la refactorisation.
- **Tests :**
  - sur `index.html` v190 : **10/10 OK**, aucune erreur JavaScript ;
  - contrôle du test lui-même, sur une copie temporaire non ajoutée au
    dépôt : une fuite volontaire d'un maillage et une d'un écouteur sont
    bien signalées en ÉCHEC (« maillages 253 → 256 », « window 85 → 88 ») ;
    l'opération sans fuite reste OK.
- **Annulation :** `git revert` de ce commit.

### 21/12/2026 — Étape 0.3 : un seul script pour tous les tests

- **Ajouté :** `tests/lancer-tout.sh`. Aucun code de l'application n'est
  modifié, et `lancer-tests.sh` reste tel quel.
  - Il lance d'abord le test complet (`lancer-tests.sh`), puis chaque
    test ciblé (`*.js` sauf `suite.js` et `outils.js`), un à la fois.
  - Il écrit un bilan unique dans `tests/resultats/bilan-tout.txt`.
  - Le code de sortie vaut 1 dès qu'un contrôle échoue.
  - Un test qui s'arrête sur une exception compte comme raté, même s'il
    n'a écrit aucune ligne ÉCHEC.
  - TESTS.md explique comment l'utiliser.
- **Tests :** sur une copie isolée (hors dépôt), avec un faux test complet,
  le vrai `fichier-piege.js`, un test qui échoue exprès et un test qui
  plante :
  - avec les échecs : bilan « AU MOINS UN ÉCHEC », code 1, les 3 problèmes
    bien comptés ;
  - sans eux : bilan « tout est OK », code 0.
- **Pas encore vérifié :** le passage complet réel (environ 1 h 30). Il sera
  fait à la fin de l'étape 0 : il couvre alors tous les nouveaux tests.
- **Annulation :** `git revert` de ce commit.

### 21/12/2026 — Étape 0.5 : tests des zones non couvertes

- **Ajouté :** 4 tests et une petite vidéo d'essai. Aucun code de
  l'application n'est modifié.
  - `formes-3d.js` (21 contrôles) : lecture OBJ, STL texte et binaire, OFF,
    PLY texte et binaire, 3DS avec couleur de matière ; 3DS abîmé refusé ;
    import par le bouton sur un socle ; hauteur, matière, « Redresser » ;
    forme retrouvée après réouverture ; fichier sans extension reconnu ;
    format refusé avec un message.
  - `reprise-auto.js` (11 contrôles) : pastille « non enregistré »,
    sauvegarde dans le navigateur, fenêtre de reprise, « Reprendre »,
    « Ignorer », plus de fenêtre ensuite.
  - `video.js` (12 contrôles) et `video.webm` (4 Ko, 1 s, 4:3, fabriquée
    avec ffmpeg) : ajout, aperçu, texture vidéo en 3D, lecteur (lecture,
    pause, arrêt, son), fichier illisible, « Charger la vidéo… » sur une
    œuvre existante, contenu du fichier enregistré.
  - `calque-pathfinder.js` (18 contrôles) : calque image (chargement,
    opacité, largeur, calibrage en 2 clics, œil, enregistrement,
    suppression) ; Pathfinder (union, intersection, soustraction,
    exclusion avec les aires exactes, Annuler, résultat troué refusé, une
    seule forme refusée).
- **Outils :** `nonVerifie()` dans `tests/outils.js`. Il écrit une ligne
  NON VÉRIFIÉ avec la raison quand un contrôle est impossible ici.
  `lancer-tout.sh` compte ces lignes à part.
- **Constat, sans correction :** `addVideos` attend la vidéo 4 s au plus.
  Dans ce conteneur sans carte graphique, Chromium met 5,7 à 12 s pour une
  vidéo de 4 Ko. La vidéo est alors prise en 16:9 par défaut, et un fichier
  illisible est accroché comme une vidéo noire, sans message. Sur un Mac, le
  chargement est sans doute instantané : ce n'est donc pas établi comme un
  défaut. Ces 2 contrôles sont NON VÉRIFIÉ ici. Si le Mac donne un ÉCHEC,
  il faudra une correction, à autoriser.
- **Erreurs du test corrigées pendant la mise au point (pas de
  l'application) :**
  - champs du panneau mobilier non affichés : les valeurs sont posées par
    événement ;
  - vidéo d'essai d'abord en 16:9, comme la valeur par défaut : refaite en
    4:3 ;
  - `pxCreate` place la forme par son coin, pas son centre ;
  - l'historique du plan n'enregistre que les actions de l'utilisateur :
    le test clique les vrais boutons Pathfinder.
- **Tests :** sur `index.html` v190, chaque test seul :
  - formes-3d 21/21 OK (le message du commit e2c27b5 dit 22/22 par erreur de
    compte) ;
  - reprise-auto 11/11 OK ;
  - video 10 OK et 2 NON VÉRIFIÉ (le message du commit e2c27b5 dit « 11 OK »
    par erreur de compte, confirmée par le bilan de `lancer-tout.sh`) ;
  - calque-pathfinder 18/18 OK ;
  - aucune erreur JavaScript.

  Les 14 tests de l'étape 0.2 n'ont pas été relancés après l'ajout de
  `nonVerifie()` à `outils.js`, qui est un simple ajout. Le passage complet
  de fin d'étape 0 les couvrira.
- **Annulation :** `git revert` de ce commit.

### 21/12/2026 — Étape 0.6 : façade de test, côté tests

- **Modifié :** `tests/outils.js` et TESTS.md seulement. Aucun code de
  l'application, et aucun contrôle des tests, n'est modifié.
- **Choix :** le plan prévoyait un objet `window.G3D_TEST` par lequel les
  tests passeraient. Il aurait fallu réécrire les centaines d'accès des 19
  tests, ou ajouter du code à l'application. À la place, un seul endroit,
  côté tests, connaît les noms internes dont les tests dépendent :
  - `INTERNES` : 59 noms (`S`, `PX`, `pxDraw`, `loadProject`, `_autoSave`…).
    Liste établie par analyse des fonctions envoyées à la page par les
    tests, puis complétée à la main pour le code passé par variable ;
  - à chaque ouverture, et après chaque rechargement via `pret()`, la page
    est contrôlée. Un nom introuvable donne une ligne « ÉCHEC façade de
    test » qui le nomme ; tout va bien : aucune ligne, donc les comptes des
    tests sont inchangés ;
  - `ALIAS` (vide pour l'instant) : ancien nom → nouveau. L'alias est posé
    sur window, en lecture. Un renommage se répare donc en une ligne, sans
    retoucher les tests.
- **Pourquoi :** les étapes suivantes vont renommer ou regrouper des
  fonctions. Sans cela, un renommage casserait des tests sans explication.
- **Tests :**
  - témoin hors dépôt : tous les noms présents → aucune ligne ; un nom
    disparu → ligne ÉCHEC qui le nomme ; le même nom avec un alias vers
    `pxDraw` → aucune ligne, l'alias donne bien `pxDraw`, y compris après
    un rechargement de la page ;
  - les 19 tests ciblés par `SANS_SUITE=1 bash lancer-tout.sh`, sur une
    copie figée : **253 contrôles OK, 0 échec, 2 non vérifiables ici**
    (vidéo), code de sortie 0. C'est aussi le premier passage réel de la
    partie « tests ciblés » de `lancer-tout.sh` (étape 0.3) : bilan juste.
- **Annulation :** `git revert` de ce commit.

### 21/12/2026 — Étape 0.7 : attentes fixes remplacées là où c'est sûr

- **Modifié :** tests seulement (5 fichiers), `tests/outils.js`
  (`attendre()`) et `audit/MATRICE_TESTS.md`. Aucun code de l'application.
- **Fait :** 17 attentes fixes sont devenues des attentes sur condition, 10 s
  au plus. Elles sont toutes du même motif : action, pause, puis contrôle
  d'un état que l'action doit produire.
  - couleurs-barre 1, fiche-meubles 2, formes-3d 1, menu-plan 6,
    mobilier-outils 7.
  - Vérification par programme : en retirant les attentes, l'ancien et le
    nouveau fichier sont identiques. Les contrôles n'ont pas changé.
- **Écarté volontairement :** 8 attentes du même motif, où la condition est
  vraie avant l'action. Ce sont des refus (« rien n'a changé »), un état
  resté d'un contrôle précédent, ou `_W.length` déjà vrai avant un nouveau
  Ctrl+S.
- **Restent 157 attentes fixes.** Elles attendent des minuteries internes
  (historique 60–120 ms, ouverture du plan 350 ms, reconstructions 3D) qui
  ne donnent aucun signal. Le détail par catégorie est dans
  MATRICE_TESTS.md. Les remplacer demanderait un signal dans l'application,
  donc une modification du code, hors de l'étape 0.
- **Tests :** les 5 tests modifiés, un par un : couleurs-barre 15/15,
  fiche-meubles 16/16, formes-3d 21/21, menu-plan 28/28, mobilier-outils
  21/21. Total **101/101**, aucune erreur JavaScript.
- **Annulation :** `git revert` de ce commit.

### 21/12/2026 — Audit spécifique Babylon.js (lecture seule)
- **Modifié :** documents seulement. Nouveau `audit/AUDIT_BABYLON.md` ; une
  précision dans `AUDIT_TECHNIQUE.md` § 6.3 (les ombres sont déjà gelées au
  repos). Aucun code de l'application, aucun test.
- **Méthode :** lecture du script assemblé et 3 sondes de mesure en
  exécution, hors dépôt (Chromium logiciel : nombres exacts, temps GPU non
  mesurables).
- **Défauts constatés :** F1 une vidéo supprimée reste en lecture ; F2 un
  matériau `rzcv` perdu à chaque reconstruction quand les gorges sont
  allumées ; F3 une ouverture de projet construit les œuvres deux fois ;
  F4 accumulation de matériaux en changeant d'espace (en partie bornée).
- **Correction d'une estimation :** les 24 textures de mur identiques
  partagent une seule texture GPU. La mémoire réelle des textures de
  l'exposition de démo est d'environ 121 Mo, pas 258 Mo.
- **Recommandations R1 à R6 :** en attente d'autorisation.
- **Annulation :** `git revert` de ce commit.

### 21/12/2026 — Clôture de l'étape 0 : passage complet de tous les tests
- **Modifié :** rien. Passage de `tests/lancer-tout.sh` (`SANS_INSTALL=1
  NAVS=chromium`) sur une copie de la version au commit 23441c6.
- **Résultat :** suite principale **54/54** ; tests ciblés **253 OK, 0 échec,
  2 non vérifiables ici** (video.js : le lecteur vidéo de ce conteneur met
  plus de 4 s à charger une vidéo ; à lancer sur Mac). Bilan : tout est OK.
- **Non couvert :** Firefox et WebKit (seul Chromium est installé ici).

### 21/12/2026 — R1 : une vidéo dont l'œuvre disparaît est libérée (audit Babylon F1)
- **Autorisé par vous :** « oui, corrige la vidéo qui continue de jouer (R1) ».
- **Modifié :** `src/base.html`, début de `buildWorks()` : chaque vidéo du
  cache `VT` dont l'œuvre n'est plus accrochée (supprimée, décrochée, autre
  exposition) est libérée par `dispose()`, ce qui la met en pause, puis
  retirée de `VT`/`VTS`. L'adresse `blob:` n'est pas révoquée : annuler une
  suppression recrée la vidéo. `index.html` reconstruit par `build.sh`.
- **Tests :** `tests/video.js` + 3 contrôles (suppression, décrochage,
  ouverture d'une autre exposition).
  - Contrôle sur l'ancienne version : les 3 échouent (vidéos encore en
    lecture).
  - Version corrigée : 13 OK, 2 non vérifiables ici (inchangés), aucune
    erreur JavaScript.
  - Passage complet de tous les tests sur la version corrigée : tests ciblés
    **256 OK, 0 échec**, 2 non vérifiables ici ; suite principale **53/54**.
    L'échec est T04 sur tablette (« aucun tableau à l'écran »). Il est
    intermittent (relancé 2 fois : 1 échec, 1 OK) et **échoue aussi sur la
    version d'avant R1** : contrôle à délai fixe, tablette simulée à
    0 image/s ici. Il ne vient pas de R1 (aucune vidéo dans ce contrôle).
    Ce test instable est à fiabiliser dans une étape « tests » ultérieure.
- **Annulation :** `git revert` de ce commit.

### 21/12/2026 — R2 : un seul matériau pour les gorges lumineuses (audit Babylon F2)
- **Autorisé par vous :** « oui, corrige aussi les gorges lumineuses (R2) ».
- **Modifié :** `src/base.html`, `rzCove()` : le matériau `rzcv` est gardé
  dans `RZ.cvM` et réutilisé tant qu'il existe dans la scène ; sa couleur est
  remise à chaque appel. Avant, chaque reconstruction de la salle en créait
  un nouveau et l'ancien restait en mémoire. `index.html` reconstruit.
  - Le nom `RZ.cv` était déjà pris (liste des nœuds des gorges, dans une
    surcouche de `rzCove`) : la première tentative l'écrasait et ne
    corrigeait rien. Repéré par la mesure, corrigé avant ce commit.
- **Tests :** `tests/memoire-3d.js` + 2 cycles gorges allumées
  (reconstruire la salle ×4, rouvrir l'exposition ×3).
  - Contrôle sur la version d'avant R2 : échec (matériaux 77 → 81).
  - Version corrigée : **12/12**, aucune erreur JavaScript.
  - Sonde : 4 couleurs successives depuis le panneau → toujours 1 matériau,
    couleur appliquée, 9 bandeaux sur ce matériau ; gorges éteintes → 0.
  - Passage complet de tous les tests (chromium) : suite principale
    **54/54** (T04 tablette réussi cette fois) ; tests ciblés 245 OK,
    1 échec, 2 non vérifiables ici (vidéo).
  - L'échec : `menu-plan.js` s'arrête après 15 contrôles, sur
    `p.uncheck('#pxf_hg')` (délai Playwright de 30 s dépassé).
    **Pas lié à R2**, vérifié par une sonde :
    - Dans ce test, les gorges sont éteintes : `rzCove()` s'arrête avant la
      ligne modifiée (0 matériau `rzcv`).
    - Le décochage prend 27 s sur R2 et 24 s sur la version d'avant R2,
      dans les deux cas tout près de la limite de 30 s (page très lente en
      rendu logiciel).
    - Relances isolées : version d'avant R2 28/28 ; version R2 une fois
      bloquée au même endroit, une fois passée au-delà (arrêtée par mon
      propre délai de 600 s).
  - Conclusion : `menu-plan.js` est instable sur cette machine, comme T04
    tablette. À fiabiliser plus tard (étape tests seule, à autoriser).
- **Annulation :** `git revert` de ce commit (indépendant de R1).

### 22/12/2026 — R3 : une ouverture construit les œuvres une seule fois (audit Babylon F3)
- **Autorisé par vous :** « J'autorise R3 à R6 ».
- **Modifié :** `src/base.html`, `loadProject()` : la sélection est vidée
  avant `rebuildAll()`, qui construit déjà les œuvres. Le second vidage des
  textures et le second `buildWorks()` sont retirés. `index.html` reconstruit.
- **Tests :** `tests/memoire-3d.js` + 1 contrôle (nombre de constructions des
  œuvres et images jetées pendant une ouverture).
  - Version d'avant : échec (2 constructions, 12 images dont 6 jetées).
  - Version corrigée : 1 construction, 6 images, 0 jetée ; reste du test OK.
  - Ouverture et enregistrement : `fichier-incomplet`, `fichier-piege`,
    `reprise-auto`, `cube-enregistrement`, `enregistrer-fichier`, `video` :
    0 échec (2 contrôles vidéo non vérifiables ici, inchangé).
- **Vu en passant, non corrigé :** le toit est lui aussi construit deux fois
  à l'ouverture (2 textures jetées). Coût faible, hors de F3.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — R4 : étudié, non appliqué (une seule texture de mur pour la couleur et le relief)
- **Autorisé par vous**, mais écarté après vérification. Aucun code modifié.
- **Pourquoi :** le réglage `level` appartient à l'objet texture. Le relief a
  besoin de 0,5 et la couleur de 1 ; or Babylon multiplie la couleur du mur
  par `level` (vérifié dans le code de la 6.49). Un seul objet pour les deux
  assombrirait les murs de moitié.
- **Gain attendu :** nul pour la carte graphique, l'image y est déjà partagée
  (mesure de l'audit). Seulement 12 petits objets JavaScript de moins.

### 22/12/2026 — R5 : murs, sol et toit figés une fois construits (audit Babylon)
- **Autorisé par vous :** « J'autorise R3 à R6 ».
- **Modifié :** `src/real8.js`, étape « Finitions du toit », après toutes
  les surcouches de `buildRoof` : `freezeWorldMatrix()` sur les objets de la
  salle et du toit. Ils sont reconstruits, jamais déplacés.
  `index.html` reconstruit.
- **Exclus :** les halos des lampes, qui se tournent vers la caméra. La
  première version les figeait et changeait l'image (jusqu'à 1 300 valeurs) :
  repéré par comparaison d'images, corrigé avant ce commit.
- **Gain mesuré ici :** 0,05 → 0,02 ms de calcul par image (300 maillages).
  Très faible : ne se verra pas à l'usage.
- **Tests :**
  - Image figée et image défigée **identiques au pixel près** (toits à deux
    pentes, dôme, verrière ; 2 vues chacun ; grain coupé).
  - `memoire-3d.js` + 1 contrôle : 14/14. `rotation-arrondis` 18/18,
    `mobilier-2d` 11/11.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — R6 : rendu ralenti quand rien ne bouge (audit Babylon)
- **Autorisé par vous :** « J'autorise R3 à R6 ».
- **Modifié :** `src/base.html`, boucle de rendu. Après 2 s sans geste, sans
  déplacement, sans animation ni vidéo en lecture, l'image n'est refaite que
  4 fois par seconde et le grain est figé. Le moindre geste relance tout de
  suite le rendu normal. `index.html` reconstruit.
- **But :** moins de batterie et de chaleur sur téléphone et tablette.
- **Tests :** nouveau `tests/rendu-repos.js`, 8 contrôles OK (17,4 → 4 images
  par seconde au repos ici). La version d'avant échoue à 3 contrôles.
  Régression : `video` 13, `lissage-3d` 6, `formes-3d` 21, `memoire-3d` 14,
  `menu-plan` 28, `reprise-auto` 11, `fiche-meubles` 16 : 0 échec.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Hauteur des plinthes réglable
- **Demandé par vous :** « pouvoir régler manuellement la hauteur des plinthes
  avec des limites réalistes ».
- **Modifié :** `src/base.html`. Champ « Hauteur (cm) » dans Murs > Plinthes,
  de 5 à 30 cm, 10 cm par défaut. Une valeur hors limites est refusée avec un
  message. Le bas des murs, l'allège des fenêtres et les murs ronds suivent.
  Enregistré dans le projet (`S.pbh`) ; anciens fichiers : 10 cm, inchangés.
- **Tests :** nouveau `tests/plinthes.js` 13 OK ; `formes-3d` 21,
  `rotation-arrondis` 18 : 0 échec.
- **Annulation :** `git revert` de ce commit (après celui des linteaux et des
  raccords, qui utilisent la hauteur de plinthe).

### 22/12/2026 — 10 cm de mur au-dessus des ouvertures quand il y a un toit
- **Demandé par vous.** Compris ainsi : dès qu'il y a un toit, 10 cm de mur
  restent au-dessus de l'ouverture de la pièce et des fenêtres.
- **Modifié :** `src/real8.js` (« Finitions du toit » : linteau dans la matière
  du mur voisin) et `src/base.html` (haut des fenêtres à 10 cm au lieu de 5).
  Sans toit : comme avant.
- **Tests :** nouveau `tests/linteaux.js`, 15 OK (toits plat, à pentes,
  vitré, voûte, lanterneau et modèles détaillés ; réouverture ; toit enlevé).
- **Annulation :** `git revert` de ce commit (après celui des raccords).

### 22/12/2026 — Raccord entre les murs et le toit
- **Demandé par vous :** « une attention particulière au passage des murs vers
  le toit pour accentuer le réalisme ».
- **Avant :** sous les toits en pente et la voûte, rien ne fermait l'espace
  entre le haut du mur et la pente ; le dessus des murs restait nu ; un gros
  trait noir marquait les plafonds plats.
- **Modifié :** `src/real8.js`, une fonction `raccord()` pour tous les toits :
  pignons montés jusqu'à la pente dans la matière du mur, ou vitrés au-dessus
  d'un bandeau vitré ; rive qui couvre l'épaisseur du mur et déborde de 6 cm ;
  cornière ou joint fin avec ombre douce à l'intérieur ; poteaux d'angle de la
  halle. Les deux anciens traits noirs (`real5.js`, `real8.js`) sont retirés.
- **Tests :** nouveau `tests/raccord-toit.js`, 33 OK : des rayons partis de
  l'intérieur vérifient qu'aucun jour ne reste, pour 13 toits avec et sans
  bandeau. La version d'avant échoue à 13 contrôles.
- **Annulation :** `git revert` de ce commit (après celui des toits proposés).

### 22/12/2026 — Toits complexes non proposés sur un plan compliqué
- **Demandé par vous.** Règle retenue :
  - deux pentes, une pente, fermes, voûte, halle et caissons : seulement si le
    plan n'a pas de mur rentrant, a 8 côtés au plus et reste proche d'un
    rectangle (caissons : quasi-rectangle) ;
  - lanterneau : seulement s'il tombe à l'intérieur des murs ;
  - plafonds plats, verrière plate et puits de lumière : toujours.
- **Modifié :** `src/real8.js`, `toitRefuse()` et `limiterToits()`. Le menu
  masque les toits refusés et écrit la raison dessous.
- **Projets existants :** un toit déjà choisi est gardé tel quel, avec un
  avertissement. Rien n'est changé dans vos fichiers.
- **Tests :** nouveau `tests/toits-plan.js`, 19 OK.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Simplification 1 : doublons de géométrie et code mort (plan, étapes 1.1, 1.3, 1.4)
- **Demandé par vous :** « simplifier et réorganiser le code ».
- **Modifié :** `src/base.html`, `src/real5.js`, `src/real8.js`. Une seule
  écriture de l'aire d'un contour (`aireP`), du point entre deux points
  (`mixP`), de la coupe d'un contour (`coupeP`) et de son décalage
  (`decaleP`) : 10 copies retirées. Code mort retiré : `art`, `mul` et leur
  palette (œuvres d'exemple, jamais appelées, dépendances vérifiées).
- **Vérifié :** 102 combinaisons (17 toits × 3 plans × avec et sans poutres),
  13 198 objets 3D comparés un par un avant / après : aucune différence.
  Batterie complète : voir l'entrée « Bilan des simplifications ».
- **Annulation :** `git revert` de ce commit (après les simplifications 2 à 4).

### 22/12/2026 — Simplification 2 : toit, une seule fonction à étapes (plan, étape 4.7)
- **Avant :** `buildRoof` était remplacée 6 fois par des couches successives,
  dans 3 fichiers.
- **Modifié :** une seule `buildRoof` dans `src/base.html`, avec ses 7 étapes
  écrites dans l'ordre. Chaque section fournit la sienne (`TOIT.x = …`).
  Une étape en panne est signalée et n'arrête plus les suivantes.
- **Vérifié :** même comparaison que la simplification 1 : aucune différence.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Simplification 3 : ouverture d'un projet (plan, étape 4.3, sans changer le format)
- **Avant :** `loadProject` était remplacée 5 fois.
- **Modifié :** une seule fonction : vérifier, compléter, charger, puis les
  étapes d'après ouverture (`OUVRIR.apres`). En cas d'échec, l'exposition
  ouverte est toujours remise comme avant.
- **Non fait :** le numéro de version du format, qui demande votre accord.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Simplification 4 : plan 2D (plan, étape 4.5)
- **Avant :** `pxDraw` était remplacée 9 fois, `pxFill` et `setTool` 4 fois,
  `pxApply` 2 fois.
- **Modifié :** `src/base.html`, `src/real8.js` : 15 couches retirées. Les
  outils ajoutent leur étape à une liste (`PXC.dessin`, `PXC.fiche`,
  `PXC.outil`) au lieu de remplacer la fonction.
- **Vérifié :** 25 états du plan (outils, sélections, fenêtres, tracé,
  calques) comparés avant / après : dessins identiques au pixel, textes
  identiques.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Bilan des simplifications : batterie complète sur la version finale
- **Version testée :** commit `3dc69de` (R3 à R6, plinthes, linteaux, raccords,
  toits proposés, simplifications 1 à 4).
- **Résultat :** suite principale 54 / 54 (ordinateur, téléphone, tablette,
  site publié) ; 24 tests ciblés, 348 contrôles OK, 0 échec.
- **Non vérifiable ici :** 2 contrôles vidéo (lecteur trop lent sur cette
  machine). À lancer sur votre Mac : `node video.js ../index.html`.
- **Non testé :** Firefox et Safari, absents ici : `bash lancer-tests.sh` sur
  votre Mac.
- **Méthode :** 2 à 3 tests en parallèle au lieu d'un seul, sans aucun
  échec dû aux délais.

### 22/12/2026 — Étape 4.6a : tailles des meubles
- **Modifié :** `RZD` (7 versions empilées) devient une fonction et une table
  `RZT`, une règle par type de meuble. La taille du canapé écrite deux fois
  (la première ne servait plus) n'existe plus qu'une fois.
- **Vérifié :** 638 cas de meubles (modèles, structures, longueurs, pots,
  tailles, socles, revêtements, matières de la fiche) soit 5 949 pièces
  comparées avant / après : formes, matières, textures complètes et champs de
  la fiche identiques. Le contrôle détecte un écart de rugosité de 0,01.
- **Annulation :** `git revert` de ce commit (du plus récent au plus ancien
  si vous annulez plusieurs étapes 4.6).

### 22/12/2026 — Étape 4.6b : réglages du meuble sélectionné
- **Modifié :** `rzSel` (8 versions empilées) devient une fonction ; chaque
  type de meuble ajoute ses champs avec `RZF.push`. Si l'un échoue, les
  autres s'affichent quand même.
- **Vérifié :** 638 cas de meubles (modèles, structures, longueurs, pots,
  tailles, socles, revêtements, matières de la fiche) soit 5 949 pièces
  comparées avant / après : formes, matières, textures complètes et champs de
  la fiche identiques. Le contrôle détecte un écart de rugosité de 0,01.
- **Annulation :** `git revert` de ce commit (du plus récent au plus ancien
  si vous annulez plusieurs étapes 4.6).

### 22/12/2026 — Étape 4.6c : construction des meubles
- **Modifié :** `buildChairs` (4 versions) construit, puis lance les étapes
  `MEUB` : liseré de sélection, matières de la fiche, nettoyage des matières
  inutilisées. `rzPlant` et `rzCove` : une seule version chacune.
- **Retiré :** 3 copies d'un contour bleu en 3D déjà neutralisé (remplacé
  depuis longtemps par le liseré au sol).
- **Vérifié :** 638 cas de meubles (modèles, structures, longueurs, pots,
  tailles, socles, revêtements, matières de la fiche) soit 5 949 pièces
  comparées avant / après : formes, matières, textures complètes et champs de
  la fiche identiques. Le contrôle détecte un écart de rugosité de 0,01.
- **Annulation :** `git revert` de ce commit (du plus récent au plus ancien
  si vous annulez plusieurs étapes 4.6).

### 22/12/2026 — Étape 4.6d : déplacement des meubles
- **Modifié :** `moveChair` ne remplace plus une version précédente ; les
  meubles à fiche passent par `glisserMeuble`.
- **Vérifié :** 7 227 déplacements (tous les types, une grille de positions
  dans et hors de la salle, cubes compris) : positions identiques.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Étape 4.6 : batterie complète sur la version finale
- **Version testée :** commit `306ae06`.
- **Résultat :** suite principale 54 / 54 ; 24 tests ciblés, 348 contrôles OK,
  0 échec.
- **Non vérifiable ici :** 2 contrôles vidéo (lecteur trop lent sur cette
  machine), Firefox et Safari. À lancer sur votre Mac.
- **Non comparé avant / après :** modèles 3D importés et textures importées
  dans la fiche d'un meuble.

### 22/12/2026 — Étape 4.6e : réglage général du rendu
- **Modifié :** `rzPipe` (lissage, 3 versions), `rzCanvases` (trame des
  tableaux, 2 versions) et `buildWorks` (3 versions) n'ont plus qu'une version
  chacune. Après l'accrochage des œuvres, les étapes `OEUV` s'exécutent dans
  l'ordre : trame de toile, puis textures nettes de biais.
- **Retiré :** réglages de netteté aussitôt annulés par la couche suivante, et
  une reconstruction du rendu en trop au chargement.
- **Vérifié :** ordinateur, tablette, téléphone × mode photo oui / non ×
  4 qualités : 24 images identiques au pixel (sans le grain animé), et tous
  les réglages identiques (effets, ombres, trame, filtrage).
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Simplification 7a : rotation et cadre de sélection du plan (fin de 4.5)
- **Modifié :** `pxRot` et `pxMarquee` n'ont plus qu'une version ;
  l'orientation (`pxOri`, `pxNorm`) est écrite une seule fois.
- **Vérifié :** 101 états comparés avant / après (rotations et cadre de
  sélection du plan, titre, panneaux, visite, salle, surfaces, images de mur,
  socles, import 3D, enregistrement, espaces) : identiques. Meubles
  (638 cas) et images du rendu (24) identiques aussi sur la version finale.
- **Annulation :** `git revert` de ce commit (du plus récent au plus ancien
  si vous annulez plusieurs étapes 7).

### 22/12/2026 — Simplification 7b : un seul mécanisme d'étapes
- **Modifié :** `applySurf`, `buildRoom`, `updTitle`, `syncPanel` et `tour`
  ne sont plus remplacées par des versions empilées. Les compléments
  s'ajoutent à la table `APRES` (ex. `APRES.salle.push(…)`). Les tables
  `MEUB` et `OEUV` y sont réunies. Une étape en erreur est signalée et
  n'arrête pas les autres.
- **Vérifié :** 101 états comparés avant / après (rotations et cadre de
  sélection du plan, titre, panneaux, visite, salle, surfaces, images de mur,
  socles, import 3D, enregistrement, espaces) : identiques. Meubles
  (638 cas) et images du rendu (24) identiques aussi sur la version finale.
- **Annulation :** `git revert` de ce commit (du plus récent au plus ancien
  si vous annulez plusieurs étapes 7).

### 22/12/2026 — Simplification 7c : espaces, import 3D, socles
- **Modifié :** `spDraw`, `sp3Pick`, `sp3Apply`, `m3Parse` et la
  construction du socle (`RZK.pl`) n'ont plus qu'une version chacune.
- **Vérifié :** 101 états comparés avant / après (rotations et cadre de
  sélection du plan, titre, panneaux, visite, salle, surfaces, images de mur,
  socles, import 3D, enregistrement, espaces) : identiques. Meubles
  (638 cas) et images du rendu (24) identiques aussi sur la version finale.
- **Annulation :** `git revert` de ce commit (du plus récent au plus ancien
  si vous annulez plusieurs étapes 7).

### 22/12/2026 — Simplification 7d : enregistrement (étape 4.4)
- **Modifié :** `saveAs` n'est plus remplacée ; la pastille « non
  enregistré » se met à jour par l'étape `APRES.enregistre`, seulement si le
  fichier a été écrit.
- **Contrôlé en plus :** enregistrement annulé, réussi, et d'un autre type.
- **Vérifié :** 101 états comparés avant / après (rotations et cadre de
  sélection du plan, titre, panneaux, visite, salle, surfaces, images de mur,
  socles, import 3D, enregistrement, espaces) : identiques. Meubles
  (638 cas) et images du rendu (24) identiques aussi sur la version finale.
- **Annulation :** `git revert` de ce commit (du plus récent au plus ancien
  si vous annulez plusieurs étapes 7).

### 22/12/2026 — Outillage de test : Babylon 6.49.0 exigé
- **Problème trouvé :** les tests installaient la dernière version de Babylon
  (9.40), pas la 6.49.0 que charge la galerie. **Tous les bilans de tests et
  mesures antérieurs à cette entrée ont été obtenus avec la 9.40.** La galerie
  elle-même n'est pas concernée.
- **Modifié (tests seulement) :** `lancer-tests.sh` installe `babylonjs@6.49.0` ;
  `outils.js` et `suite.js` refusent de tourner avec une autre version.
- **Vérifié avec la 6.49.0, avant / après simplifications :** 101 états, 638 cas
  de meubles et 24 images : identiques. Batterie complète : voir l'entrée
  suivante.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Phase 5 : sauvegarde, puis correction 1 (test `couleurs-barre`)
- **Sauvegarde :** la version de référence est le commit `ebe12a8`, en ligne.
  L'étiquette Git n'a pas pu être envoyée (refusée par le serveur, erreur 403).
- **Corrigé (test seulement) :** le test cherchait `window.pxOri`, devenue une
  constante à l'étape 7a ; il l'appelle maintenant par son nom.
- **Vérifié :** 15 contrôles OK avec Babylon 6.49.0.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Correction 2 : un fichier illisible ne bloque plus l'import (E1)
- **Origine :** les lectures de fichier n'avaient pas de cas d'erreur ; l'attente
  ne finissait jamais, sans message, et les images déjà lues n'apparaissaient pas.
- **Modifié :** `lireFic` et `lireImg` (base.html) remplacent six lectures
  recopiées (œuvres, mur, plinthe, affiche, toit, `fileImg`) ; `m3Import`
  (real8.js) s'en sert aussi. Message avec le nom du fichier ; si plusieurs
  fichiers sont en cause, un seul message les nomme tous.
- **Change aussi :** un fichier qui n'est pas une image est désormais refusé avec
  un message pour le mur et la plinthe (avant : texture cassée).
- **Test ajouté :** `import-images.js`, 12 contrôles OK ; 7 échouent sur la
  version d'avant.
- **Non testé :** l'échec de lecture d'un modèle 3D importé.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Correction 3 : textures des œuvres supprimées libérées (M2)
- **Origine :** la texture d'une œuvre restait dans le cache `TX` jusqu'à
  l'ouverture d'un autre fichier. Trouvé en plus : le chant d'une œuvre ronde
  créait une copie de texture à chaque reconstruction, jamais libérée, qui
  retenait l'image.
- **Modifié :** `accrocher` (base.html). Une œuvre décrochée mais non supprimée
  garde son image.
- **Vérifié :** 8 ajouts puis suppressions : 64 → 64 textures (avant : 72) ;
  œuvre ronde reconstruite 5 fois : aucune copie en trop (avant : 5).
  `memoire-3d.js` complété : 15 contrôles OK.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Correction 4 : le miroir du sol ne dessine que son champ (M1)
- **Origine :** Babylon ne trie pas les objets d'un miroir selon ce qu'il voit.
- **Modifié :** `rzFloor` (base.html) : `getCustomRenderList` garde les objets
  présents dans le champ de la vue réfléchie.
- **Vérifié :** 128 vues (4 toits, 13 modèles de meubles, volumes, œuvres) :
  miroir **identique au pixel près**, environ 75 % d'objets en moins à y
  dessiner ; 27 images finales identiques à celles d'avant.
- **Test ajouté :** `miroir-sol.js`, 10 contrôles ; un mauvais tri volontaire le
  fait échouer.
- **Non mesuré :** le gain en images par seconde sur une vraie carte graphique.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Tests `E05` et `T04` : attendre le résultat, pas une durée fixe
- **Origine :** `E05` (image perso sur un mur) n'attendait que 1,5 s. Mesuré avec
  la machine chargée : environ 10 s, avant comme après la correction 2. `T04`
  (tablette) dépend aussi de la vitesse ; il affiche maintenant l'état de la
  caméra s'il échoue.
- **Modifié (test seulement) :** `suite.js`.
- **État :** relances en cours au moment de cet enregistrement ; bilan à suivre.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Test `menu-plan` : contrôle « percer la pièce » et délais
- **Origine :** le message « 2 piliers ajoutés » s'affiche 6 s ; sur cette
  machine la reconstruction dure plus longtemps et le test le lisait trop tard.
  Un clic peut aussi attendre 21 à 24 s (limite : 30 s). Mesuré deux fois avant
  et deux fois après les corrections 1 à 4 : mêmes durées.
- **Constat :** ici, sans carte graphique, la correction 4 ne donne pas de gain
  de temps mesurable, malgré la baisse du nombre d'objets dessinés.
- **Modifié (tests seulement) :** `menu-plan.js` contrôle la durée réelle
  d'affichage ; `outils.js` porte la limite d'attente à 90 s.
- **État :** relances en cours au moment de cet enregistrement.
- **Annulation :** `git revert` de ce commit.

### 22/12/2026 — Bilan des tests après les corrections 1 à 4 (Babylon 6.49.0)
- **Suite principale : 54 contrôles sur 54.** Au premier passage 52 ; `E05` et
  `T04` (tablette) passent après adaptation de leurs attentes, dans un nouveau
  passage complet ordinateur (24) et tablette (12).
- **26 tests ciblés : tous OK, 371 contrôles.** `menu-plan` (28) après
  adaptation de ses attentes.
- `T04` était irrégulier : un seul passage réussi depuis l'adaptation, à surveiller.
- **Non vérifié ici :** Firefox, Safari, appareils réels, vraie carte graphique.

### 22/12/2026 — Sauvegarde automatique : seulement ce qui change (M3)
- **Origine :** toute l'exposition, images comprises, était réécrite en un seul
  texte 2,5 s après chaque clic.
- **Modifié :** `projet()` séparé de `projectText()` (base.html, fichier
  enregistré inchangé) ; section 29 (real8.js) : chaque image est rangée une
  seule fois à part, le texte n'en garde que la référence. Images, texte et
  ménage passent dans une seule transaction.
- **Défauts trouvés et corrigés en plus :** une sauvegarde demandée pendant une
  autre était ignorée ; la pastille ne s'allumait qu'après l'écriture.
- **Compatibilité :** l'ancien format est relu puis converti. À l'inverse, une
  version plus ancienne de la galerie ne voit pas les nouvelles sauvegardes
  automatiques. Les fichiers enregistrés ne changent pas.
- **Mesuré (60 œuvres, 97 Mo) :** blocage de la page 290-350 ms avant, 1 ms
  après (87 ms la première fois).
- **Test ajouté :** `sauvegarde-images.js`, 14 contrôles OK, dont navigateur tué
  pendant l'écriture. `reprise-auto` 11 OK : un contrôle, qui échouait aussi
  avant selon le moment, vérifie maintenant « rien à reprendre ».
- **Vérifié aussi :** enregistrer-fichier, fichier-incomplet, fichier-piege,
  cube-enregistrement, import-images. Batterie complète : voir l'entrée suivante.
- **Annulation :** `git revert` de ce commit (une sauvegarde automatique au
  nouveau format ne serait alors plus proposée).

### 22/12/2026 — Bilan après la sauvegarde automatique ; test du miroir corrigé
- **Résultat :** suite principale 54/54 ; 27 tests ciblés, 26 réussis du premier
  coup. `miroir-sol` signalait 4 vues sur 128 différentes d'un niveau de couleur.
- **Cause :** l'image de référence du test était prise avant que la caméra soit
  tout à fait posée. Sur une vue analysée par toit, redessiner tout, sans tri,
  donne le même écart d'un pixel. Même résultat sans la nouvelle sauvegarde :
  ni elle ni le tri du miroir ne sont en cause.
- **Modifié (test seulement) :** référence reprise jusqu'à ce qu'elle ne bouge
  plus, témoin sur chaque vue au lieu d'une sur huit ; l'exigence reste zéro
  pixel différent.
- **Vérifié :** 128 vues sur 128 identiques (10 contrôles OK) ; un tri
  volontairement faux est bien refusé.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Grandes photos : la mémoire suit la distance (E2)
- **Origine :** une photo de 3200 × 2400 occupait 41 Mo dans la carte graphique,
  même vue de l'autre bout de la salle.
- **Modifié :** section 40 de real8.js. Les niveaux de détail que l'écran ne peut
  pas lire depuis la position du visiteur sont retirés ; les autres sont recopiés
  tels quels (aucune image refabriquée). L'original est relu à l'avance quand on
  s'approche ou qu'on part vers une œuvre. Fichiers et photos d'origine : inchangés.
- **Mesuré (4 grandes photos et 1 petite, écran 900 × 620) :** 141 Mo avant ;
  10 Mo de loin, 13 Mo à 2,4 m, 72 Mo à 1 m.
- **Qualité :** 0 pixel différent sur 6 vues. Format 3:2 (2133 ne se divise pas
  exactement) : environ 300 valeurs sur 2 millions, contre 350 000 pour un pas
  d'un millimètre.
- **Test ajouté :** `grandes-photos.js`, 19 contrôles OK.
- **Limites :** relire une photo occupe la page environ 80 ms ici, sans carte
  graphique ; à juger sur un vrai appareil. WebGL 1 : rien ne change. Au
  chargement, chaque photo passe d'abord par sa pleine définition. Les cubes
  à photos ne sont pas concernés.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Point 1 (F1) : plus d'erreur ignorée sans trace
- **Origine :** 201 endroits du code rattrapaient une erreur sans rien en dire.
  Une vraie panne passait inaperçue.
- **Modifié :** `signale(où, erreur)` (base.html) écrit la panne dans la console,
  une seule fois par problème ; la galerie continue comme avant. Environ 160
  endroits l'utilisent. Une quarantaine de silences normaux restent muets, avec
  la raison écrite à côté. Vidéo : le refus de lecture par le navigateur est
  normal, un fichier illisible est signalé.
- **Panne révélée et corrigée :** les coutures des banquettes, déjà sans contour de
  sélection, étaient traitées une seconde fois, ce qui échouait à chaque
  reconstruction du mobilier. Sans effet visible.
- **Inchangé :** aucun message nouveau pour le visiteur, aucun comportement modifié.
- **Test ajouté :** `erreurs-muettes.js`, 4 contrôles.
- **Vérifié :** suite principale 54/54 ; 29 tests ciblés, 408 contrôles. La correction du
  contour est venue ensuite : miroir-sol, nouveaux-meubles, fiche-meubles et
  erreurs-muettes ont été repassés avec elle, tous réussis.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Trois tests qui échouaient quand la machine est chargée
- **Constat :** pendant les tests du point 2, `calque-pathfinder`,
  `rotation-arrondis` et `video` ont chacun eu un contrôle en échec.
- **Cause (historique du plan) :** le test attendait une durée fixe, puis enchaînait
  alors que l'étape précédente n'était pas encore dans l'historique. Le même échec
  se reproduit sur la version d'avant le point 2 en enchaînant trop tôt. Un vrai
  clic n'est pas concerné : il enregistre d'abord l'étape en attente.
- **Cause (vidéo), probable :** la vidéo remise au mur n'était pas encore prête à
  être lue ; le contrôle suppose qu'une vidéo joue avant de changer d'exposition.
- **Modifié (tests seulement) :** ils attendent l'état voulu, pas une durée. Les
  exigences sont les mêmes.
- **Vérifié :** deux passages complets des trois tests sur la version du point 2,
  machine chargée : 6 sur 6 réussis.
- **Contre-vérification du point 2 :** répétés, les anciens tests échouaient surtout
  après le point 2 : « Annuler l'union » 4 fois sur 16, contre 0 sur 16 avant ;
  « Pivoter » 2 fois sur 4, contre 0 sur 4. Le délai de l'historique a donc été
  mesuré : 4,3 s après (19 mesures), 4,5 s avant (17 mesures), soit 2 images dans
  les deux cas, à 2 s par image sans carte graphique. Pas de ralentissement. Le
  code retiré ne touche pas à l'historique ; l'explication retenue, un simple
  décalage du moment où le test clique, reste probable et non prouvée.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Point 2 (F2, F3) : variables inutiles et petits doublons
- **Retiré :** une vingtaine de variables calculées et jamais lues, dont une
  texture de bruit et quatre matières créées au chargement pour rien, et le tracé
  de l'ancienne plinthe des formes pleines, abandonné depuis la v127.
- **Regroupé :** position de la souris dans le plan (5 copies, maintenant `pxPt`) ;
  retrait d'une œuvre (2 copies, maintenant `oterOeuvre`).
- **Gardé :** les appels qui dessinent quelque chose, même quand leur résultat
  n'était pas lu.
- **Vérifié :** 243 combinaisons (4 plans, 17 toitures, plusieurs réglages) :
  géométrie, positions et réglages des matières identiques. Seul le dessin
  aléatoire du bois change de tirage, comme à chaque ouverture. suite principale 54/54 ; 29 tests ciblés,
  408 contrôles (trois tests repassés après correction, voir l'entrée précédente).
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Point 3 (M5), 1 sur 3 : le toit
- **Modifié :** `toitDeBase` (24 900 caractères) garde les mesures et le choix du
  toit (6 900). Le reste est réparti en 12 fonctions nommées : une par famille
  de toit, plus la dalle, les lucarnes, les fermes, les ombres du plafond et les
  luminaires. Le code a été déplacé tel quel, sans réécriture.
- **Vérifié :** 243 combinaisons identiques à la version précédente. Tests raccord-toit, toits-plan, linteaux et
  erreurs-muettes réussis sur ce découpage seul ; batterie complète : voir la publication.
- **Annulation :** `git revert` de ce commit (après celui de la salle et de la
  publication s'ils sont en place).

### 23/12/2026 — Point 3 (M5), 2 sur 3 : la salle
- **Modifié :** `salle` (12 600 caractères) est répartie en 6 fonctions nommées :
  un mur, un morceau de mur, le prisme en onglet, le lissage des angles, une
  fenêtre, un volume rond. Code déplacé tel quel.
- **Vérifié :** 243 combinaisons identiques, avec fenêtres, colonne ronde et
  formes pleines. Tests linteaux, plinthes, formes-3d et
  toits-plan réussis à cette étape ; batterie complète : voir la publication.
- **Annulation :** `git revert` de ce commit (après celui de la publication).

### 23/12/2026 — Point 3 (M5), 3 sur 3 : la publication
- **Modifié :** la fenêtre « Publier » (12 000 caractères) est séparée en 5 parties :
  contenu de la fenêtre, étapes par site, aide par site, mode d'emploi,
  préparation du dossier. Textes inchangés.
- **Vérifié :** même fenêtre et mêmes fichiers dans le dossier publié (0, 1 et
  2 vidéos, WordPress et Joomla, avec et sans optimisation). Seuls changent le
  code de la page, puisque c'est lui qu'on range, et l'identifiant du banc, tiré
  au hasard à chaque ouverture. Batterie complète sur les trois découpages réunis :
  suite principale 54/54, 29 tests ciblés, 408 contrôles.
- **Laissé entier volontairement :** vignettes des espaces, plantes, raccord
  murs-toit, halle. Ce sont des suites d'étapes déjà commentées qui partagent
  presque toutes leurs mesures ; les couper les rendrait moins lisibles.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Champs chiffrés : les limites annoncées sont appliquées
- **Problème :** trouvé par des actions au hasard. Plusieurs champs annonçaient une
  limite sans l'appliquer. « 1200 » (cm) dans « Largeur du plan (m) » donnait une
  salle de 1,2 km ; une valeur énorme, là ou dans la largeur d'une forme du plan 2D,
  faisait planter la page.
- **Origine :** `min` et `max` ne bloquent que les flèches du champ, pas la frappe.
- **Corrigé :** `borner` (base.html) ramène la valeur à la limite avant que les
  réglages la lisent, pour les 13 champs qui n'avaient aucun contrôle (`BORNES`) :
  largeur du plan, six réglages du toit, échelle et inclinaison d'une œuvre,
  position et taille d'une forme du plan 2D (500 m par côté, 1 000 m de décalage).
  Pendant la frappe seul le maximum compte. Ouverture : un mur 9 dans une salle de
  4 murs devient le mur 4.
- **Écarté :** appliquer cela à tous les champs. Premier essai fait ainsi ; le test
  `plinthes.js` a montré que d'autres champs ont leur propre règle (valeur refusée,
  teinte qui reboucle à 360°).
- **Fichier abîmé :** un plan dont une coordonnée est illisible est refusé et
  l'exposition ouverte ne bouge pas (avant : mur sans position).
- **Effet visible :** un nombre hors limite est remplacé dans le champ. Les projets
  déjà enregistrés s'ouvrent sans changement.
- **Test ajouté :** `tests/champs-limites.js` (19 contrôles, dont 3 au clavier) et un contrôle dans
  `fichier-piege.js`. Suite principale 54/54 et 30 tests ciblés sur la version simplifiée
  (entrée suivante). « Grandes photos » : un contrôle sur 19 en échec au premier passage
  (préchargement pas encore fini, aucune mesure sans la définition nécessaire), 19 sur 19
  au second, comme sur l'ancienne version ; code non concerné.
- **Cherché aussi, sans rien trouver :** tout annuler puis tout rétablir dans le plan
  2D redonne les mêmes états ; un visiteur ne passe jamais en édition.
- **Trouvé, pas encore corrigé :** un tableau agrandi jusqu'à toucher son voisin est
  accepté, puis l'un des deux est déplacé à la réouverture (règle des 5 cm).
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Changer la forme de la salle : une seule fonction
- **Modifié :** `poserPlan` remplace trois copies du même code (liste des formes,
  salle rectangulaire, fenêtre des modèles). Une boucle sans effet est retirée de
  l'import d'un plan : elle passait après avoir décroché toutes les œuvres.
- **Vérifié :** mêmes murs et mêmes œuvres pour les 5 formes, les 7 modèles et le
  retour au rectangle. Suite principale 54/54 et 30 tests ciblés.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Sources rangées par thème
- **Modifié :** `base.html` (785 Ko) et `real8.js` (269 Ko) sont découpés en 68
  fichiers de script et 2 de page, dans 11 dossiers : page, commun, rendu, salle,
  toit, œuvres, mobilier, visite, plan2d, projet, interface. `ins_block.js` est
  rentré dans `salle/choisir-espace.js`, où il était inséré. Aucune ligne de code
  changée.
- **Assemblage :** `build.sh` contient la liste des fichiers dans leur ordre
  d'exécution. Un fichier absent, oublié ou écrit deux fois arrête l'assemblage.
- **Vérifié :** `index.html` identique à l'octet près avant et après ; chaque fichier
  est un script complet (aucune fonction coupée en deux).
- **Test adapté :** `erreurs-muettes.js` ne lisait pas les sous-dossiers ; il lit
  maintenant tout le code et échoue s'il en manque.
- **Pas changé :** les fichiers partagent toujours les mêmes noms (pas de modules).
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Tableau agrandi : les voisins s'écartent, message si la place manque
- **Problème :** un tableau agrandi jusqu'à toucher son voisin était accepté, puis l'un
  des deux bougeait à la réouverture du projet (ou changeait de mur).
- **Cause :** la règle des 5 cm (`hits`) était appliquée au déplacement et à la
  construction de la salle, jamais au changement de taille.
- **Modifié :** `src/oeuvres/emplacements.js` (`voisinsEcartes`, `ajusterTaille`),
  `src/oeuvres/fiche.js`. Le tableau modifié reste en place ; ses voisins s'écartent le
  long du mur. Si la place manque : plus grande valeur qui tient, et message. Aucun
  tableau ne change de mur. Agit quand la valeur est validée, pas à chaque chiffre.
- **Concerne :** largeur, hauteur, cadre, marge, échelle, hauteur du centre, boutons
  d'épaisseur, « Coller les paramètres » (une œuvre ou toutes).
- **Nouvelle limite :** un tableau ne dépasse plus le bout de son mur (sauf s'il
  dépassait déjà, et sur les murs ronds).
- **Pas changé :** un ancien projet qui contient déjà un chevauchement est corrigé à son
  ouverture, comme avant.
- **Vérifié :** nouveau test `tableaux-ecartes.js` (27 contrôles ; échoue sur l'ancienne
  version). Suite principale 54/54, 31 tests ciblés
  réussis, dont deux après réglage du test lui-même (entrée suivante).
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Deux tests rendus indépendants de la charge de la machine
- **Cause :** la galerie baisse sa résolution d'affichage quand la machine est chargée.
  `grandes-photos.js` attendait des niveaux fixes, valables à pleine résolution ;
  il compare maintenant au niveau nécessaire du moment. La règle « jamais moins que la
  définition nécessaire » est inchangée.
- **`reprise-auto.js` :** 60 s au lieu de 15 pour voir revenir la fenêtre de reprise
  (elle revenait, mais plus tard).
- **Logiciel :** inchangé.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Ouverture déplacée : tableaux, couleurs et noms suivent leur mur
- **Problème :** changer l'ouverture de mur (panneau ou plan 2D) faisait sauter des
  tableaux et passait les couleurs, noms et tranches sur le mur voisin.
- **Cause :** l'ouverture coupe un mur en deux et décale les numéros des suivants ;
  tout restait attaché à l'ancien numéro. Le plan 2D recalculait les numéros des
  tableaux, sans garder leur place exacte ni les couleurs.
- **Modifié :** `aretes()` (sortie de `salle()`), `suivreMurs`, `suivreCouleurs`,
  `tenirSurMurs`, `bornerY` dans `src/salle/murs-sol.js` ; `doorBegin`/`doorEnd` les
  utilisent (`gapPred` retiré, devenu inutile). Annuler dans le plan remet les couleurs.
- **Aussi corrigé :** salle rétrécie, forme changée ou murs abaissés (rien ne reste hors
  du mur) ; hauteur du centre et hauteur d'un tableau limitées au mur, avec message ;
  cadre, marge et échelle négatifs ramenés au minimum ; champ vide = ancienne valeur.
- **Limite connue :** si le morceau de mur restant est plus étroit que le tableau, le
  tableau y est centré et dépasse.
- **Vérifié :** nouveau test `murs-suivis.js` (29 contrôles, 19 en échec sur l'ancienne
  version). `champs-limites.js` : tableau d'essai plus petit, car l'échelle 5 est
  maintenant aussi limitée par la hauteur du mur. Suite principale
  54/54 et 32 tests ciblés.
- **Annulation :** `git revert` de deux commits : 10d5a52 (journal et tests) et le suivant
  (code, oublié dans le premier).

### 23/12/2026 — Plan 2D : espacement des emplacements et départ de la visite
- **Problème 1 :** l'espacement automatique comptait la largeur de l'image seule. Avec un
  cadre, une marge ou une échelle, les tableaux se chevauchaient (32 cm mesurés), puis
  bougeaient à la réouverture.
- **Problème 2 :** choisir comme départ un emplacement disparu donnait un numéro invalide.
- **Modifié :** `slotSpread` et `slotStart` dans `src/plan2d/plan.js`. L'emplacement
  disparu est refusé, avec un message.
- **Vérifié :** nouveau test `emplacements-plan.js` (9 contrôles, 5 en échec sur
  l'ancienne version). Suite principale
  54/54 et 11 tests ciblés du plan et des murs.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Ouvrir le plan 2D ne déplace plus les tableaux
- **Problème :** ouvrir le plan 2D (ou rouvrir un projet quand il est affiché) déplaçait
  des tableaux, jusqu'à 70 cm de côté et 40 cm en hauteur dans les essais.
- **Cause :** un tableau proche d'un repère libre était posé dessus ; ensuite les repères
  vides, trop serrés, poussaient les tableaux.
- **Modifié :** `slotAdopt` (`src/plan2d/modele.js`) : c'est le repère qui vient au
  tableau. `slotSpread` (`src/plan2d/plan.js`) : les tableaux sont placés d'abord, avec
  5 cm entre les cadres comme dans la salle, sans écarter ceux qui sont l'un au-dessus de
  l'autre ; un repère vide se range dans la place restante ou est retiré, avec un message
  si c'est un réglage du plan qui le retire. `gardeDepart` : le départ de la visite ne change pas.
- **Vérifié :** `emplacements-plan.js` passe de 9 à 20 contrôles. Suite principale
  54/54 et 33 tests ciblés.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Plan 2D : « Appliquer » partout ne laisse plus de tableaux superposés
- **Problème :** avec un espacement plus petit que les tableaux (30 ou 50 cm), appliquer à
  tout le plan les laissait les uns sur les autres ; ils ne s'écartaient, dans le
  désordre, qu'à la construction suivante de la salle ou à la réouverture.
  Un grand tableau pouvait aussi dépasser du bout du mur.
- **Cause :** `slotReorg` repasse aux repères automatiques, que `slotSpread` n'écarte pas.
- **Modifié :** `slotReorg` (`src/plan2d/plan.js`) garde des repères réels quand des
  tableaux se touchent ou dépassent du mur ; ils sont écartés tout de suite, dans l'ordre. Le message donne le
  nombre réel d'emplacements.
- **Vérifié :** 4 contrôles de plus dans `emplacements-plan.js`, dont 3 en échec sur la
  version précédente. Sur la version qui
  réunit cette correction et les suivantes du jour : suite principale 54/54, 33 tests ciblés.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Champs : limites, champ vidé, tirants de la halle
- **Problèmes :** un cube acceptait 1 km, un texte une taille de 99999 ou de -7, l'ouverture
  99999 m ; pour les meubles et la halle, la valeur était limitée mais le champ affichait la
  valeur fausse ; un champ vidé donnait 1 cm, 5 cm ou 0. Cocher « Tirants » (halle) effaçait
  l'image de plafond choisie, et une image cochait « Tirants » : même nom `ti` dans le projet.
  Une couleur mal écrite restait affichée. La fiche d'un texte restait ouverte après
  l'ouverture d'un autre projet. L'éclairage du toit s'affichait mal après un changement de toit.
- **Modifié :** `borner` (`src/salle/reglages.js`) couvre ces champs et rend l'ancienne valeur
  à un champ quitté vide ; ouverture limitée à son mur ; affiche limitée à 12 m ; tirants
  enregistrés sous `tir` (les anciens projets sont convertis à l'ouverture) ; `selT` remis à
  zéro à l'ouverture.
- **Vérifié :** `champs-limites.js` passe de 20 à 61 contrôles. Sur la version qui
  réunit cette correction et les suivantes du jour : suite principale 54/54, 33 tests ciblés.
- **Attention :** un projet enregistré maintenant et rouvert dans une ancienne version y perd
  les tirants de la halle (rien d'autre).
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Bouton de recentrage : une seule version au lieu de quatre
- **Avant :** `ctr.onclick`, `__v134`, `__old`, puis un échange avec « Retour » refait par
  minuterie (0, 2,5 et 8 s). `__old` n'était jamais appelé.
- **Maintenant :** « Retour » = face au tableau n° 1, la cible = `g3dCenter`, écrits une fois
  dans `src/visite/visite.js`. 2,8 Ko et trois minuteries de moins.
- **Vérifié :** mêmes positions de caméra avant et après dans 6 cas (avec et sans tableau). Sur la version qui
  réunit cette correction et les suivantes du jour : suite principale 54/54, 33 tests ciblés.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Derniers fichiers « real » rangés par thème
- `real5` → `toit/plafonds-detailles`, `real6` → `mobilier/plantes-detaillees`,
  `real7` → `page/chargement`, `real9` → `plan2d/barre-menus`. Ordre d'exécution inchangé.
- **Vérifié :** `index.html` identique octet pour octet. Sur la version qui
  réunit cette correction et les suivantes du jour : suite principale 54/54, 33 tests ciblés.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Nouveau projet : « Largeur du plan » agit enfin
- **Problème :** dans un nouveau projet, taper 18 m laissait la salle à 12 m ; le champ
  revenait à 12 à l'ouverture du plan 2D.
- **Cause :** la salle de départ n'a pas de plan enregistré, et la largeur ne s'appliquait
  qu'à un plan enregistré.
- **Modifié :** `src/salle/reglages.js` : au premier changement, le rectangle de départ
  devient le plan. Les projets existants s'ouvrent comme avant.
- **Vérifié :** `champs-limites.js` passe de 61 à 64 contrôles. Sur la version qui
  réunit cette correction et les suivantes du jour : suite principale 54/54, 33 tests ciblés.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — Superposer des tableaux (piles) et leur menu
- **Demande :** mettre des tableaux les uns au-dessus des autres sans créer de bogues, avec
  un menu dédié.
- **Principe :** une pile est **un seul bloc** pour tout ce qui place, écarte, numérote ou
  déplace : un emplacement, une largeur, une hauteur. Classe `Bloc` et fonctions `blocs()`,
  `bloc(k)` dans `src/oeuvres/piles.js` ; les fonctions existantes (collisions, plan 2D,
  murs, fenêtres, ouverture) parcourent `blocs()` au lieu de `works`. Sans pile, `blocs()`
  rend `works` : rien ne change pour les projets existants.
- **Menu :** onglet « Superposer » de la fiche (`src/oeuvres/superposer.js`) et bouton
  « Superposer des tableaux… » du catalogue : dessin du mur à l'échelle, ajouter, monter,
  descendre, sortir, espace, hauteur, alignement, séparer.
- **Garde-fous :** `changerPile` fait tout ou rien : sans place, tout est remis comme avant,
  avec la raison. Mur abaissé : les tableaux du bas sortent de la pile. Fiche de pile
  abîmée dans un fichier : retirée, le tableau reste en place.
- **Aussi :** l'arrondi au centimètre pouvait faire dépasser un tableau de 5 mm du mur.
- **Vérifié :** `tests/piles.js` (43 contrôles, dont 400 actions au hasard). Sur la version qui
  réunit les piles et le bouton vidéo : suite principale 54/54, 34 tests ciblés.
- **Limites :** une pile est une seule colonne ; les textes ne s'empilent pas. Dans une
  ancienne version du logiciel, les tableaux restent bien placés mais ne sont plus liés.
- **Annulation :** `git revert` de ce commit.

### 23/12/2026 — « Charger la vidéo… » seulement pour une vidéo
- **Problème :** le bouton s'affichait aussi dans la fiche d'un simple tableau.
- **Cause :** une règle de style des boutons l'emportait sur l'attribut `hidden`.
- **Modifié :** `src/page/page.html`. **Vérifié :** un contrôle de plus dans `piles.js` (44). Sur la version qui
  réunit les piles et le bouton vidéo : suite principale 54/54, 34 tests ciblés.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Glisser un tableau : il suit de nouveau la souris
- **Problème :** depuis la v190, un tableau glissé dans la salle restait immobile à l'écran
  pendant le geste ; il ne sautait à sa place qu'au relâchement.
- **Cause :** la fonction `place()` de l'aperçu 3D du plan, déclarée dans un bloc, devient
  globale en JavaScript non strict et écrasait `place(k)`, qui déplace les tableaux. De même
  `open` et `close` écrasaient celles du navigateur.
- **Modifié :** `src/plan2d/barre-menus.js` (`placerApercu`, `ouvrirMenu`, `fermerMenu`),
  `src/plan2d/onglets.js` (`ouvrirOnglet`). Une analyse de tout le code ne trouve plus
  aucune fonction écrasée.
- **Vérifié :** `tests/glisser-3d.js` (4 contrôles, échoue sur la version d'avant). Batterie complète sur la version finale (qui réunit les cinq corrections du jour) : 54/54 et 37 tests ciblés sur 37.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Murs courbes et pans courts : les tableaux y tiennent vraiment
- **Problèmes :** dans une salle ronde, les tableaux étaient renvoyés au catalogue faute de
  place, les grands cadres s'enfonçaient dans le mur, et deux tableaux de pans voisins
  pouvaient se chevaucher. Après un changement de forme, un tableau pouvait rester sur un
  pan plus étroit que lui et traverser le mur d'à côté. Un texte dupliqué ou élargi au bout
  d'un mur en sortait.
- **Cause :** chaque joint entre deux pans d'un mur courbe était traité comme un vrai coin,
  et la limite « longueur / 2 - 20 cm - demi-largeur » était recopiée à neuf endroits.
- **Modifié :** `src/salle/geometrie.js` porte la règle, une seule fois : `suiteMur` (pans
  qui se prolongent), `bordMur` (jusqu'où accrocher), `creuxMur` (décollement dans un
  creux), `angleRentrant`. Utilisées par emplacements, piles, fiche, œuvres, textes, plan 2D,
  fenêtres, murs et ouverture de projet. Sur un mur droit, le résultat est le même qu'avant.
  La lumière d'un tableau éclaire aussi les pans voisins.
- **Vérifié :** `tests/murs-courbes.js` (10 contrôles, dont 5 échouent sur la version
  d'avant). Batterie complète sur la version finale (qui réunit les cinq corrections du jour) : 54/54 et 37 tests ciblés sur 37.
- **Limites :** un tableau plus large que tous les murs est rangé dans le catalogue.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Menu du haut
- **Demande :** remplacer les boutons du haut par un menu clair et fonctionnel.
- **Avant :** neuf boutons en ligne ; sur téléphone, « Mode visite », « Enregistrer »,
  « Ouvrir » et « Publier » étaient hors de l'écran.
- **Maintenant :** Fichier (ouvrir, enregistrer, publier), Ajouter (images, vidéo, texte,
  affiche, superposer, mobilier), Choisir un espace, Plan 2D ; à droite plein écran, visite
  et enregistrer. Sous 760 px, un bouton Menu réunit tout. Clavier : flèches et Échap.
- **Modifié :** `src/page/page.html`, `src/interface/menu-haut.js` (nouveau : un thème, un
  fichier), `src/build.sh`. Les boutons gardent leurs identifiants : aucune fonction n'est
  retirée ni réécrite.
- **Vérifié :** `tests/menu-haut.js` (24 contrôles, six tailles d'écran). Batterie complète sur la version finale (qui réunit les cinq corrections du jour) : 54/54 et 37 tests ciblés sur 37.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Emplacements : « Réorganiser » et l'espacement ne dérèglent plus rien
- **Problèmes :** « Réorganiser automatiquement » pouvait poser deux petits tableaux l'un
  sur l'autre, ou un grand tableau sur un mur plus étroit que lui ; à la réouverture du
  projet, les repères et parfois un tableau changeaient de place. Taper un espacement sans
  « Appliquer » déplaçait déjà les repères automatiques.
- **Cause :** deux tableaux voisins recevaient le numéro du même repère ; la largeur du
  mur d'arrivée n'était pas vérifiée ; le champ agissait avant le bouton.
- **Modifié :** `src/plan2d/plan.js` (`slotReorg` : un repère par tableau, le plus proche ;
  `aRanger` : tout est remis en ordre tout de suite et non à la réouverture),
  `src/plan2d/modele.js` (`reperesAFaire`, règle partagée), `src/plan2d/champs.js`,
  `src/salle/fenetres.js` (le repère suit le tableau écarté), `src/salle/geometrie.js` et
  `murs-sol.js` (`tropEtroit`, règle unique).
- **Vérifié :** `tests/emplacements-plan.js`, 4 nouveaux contrôles, dont 3 échouent sur la
  version d'avant ; le 4e (mur supprimé du plan) protège une erreur trouvée et corrigée
  pendant ce travail. Quatre séries d'actions au hasard sans écart à la réouverture. Batterie complète sur la version finale (qui réunit les cinq corrections du jour) : 54/54 et 37 tests ciblés sur 37.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — « Largeur du plan » gardée avec des murs pleins
- **Problème :** plan 2D fait de murs pleins : changer « Largeur du plan », puis ouvrir le
  plan 2D, rendait l'ancienne largeur (15 m redevenaient 10 m).
- **Cause :** les formes du plan 2D n'étaient mises à l'échelle qu'à l'ouverture, et
  seulement pour une pièce.
- **Modifié :** `src/salle/reglages.js` (les formes suivent aussitôt), `src/plan2d/champs.js`
  (`echelleFormes`, partagée).
- **Vérifié :** `tests/emplacements-plan.js`, 1 contrôle de plus, qui échoue sur la version
  d'avant. Batterie complète sur la version finale (qui réunit les cinq corrections du jour) : 54/54 et 37 tests ciblés sur 37.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Plantes : noms simples
- **Demande :** noms savants trop compliqués dans le catalogue et la fiche.
- **Modifié :** `src/mobilier/plantes-detaillees.js`. Oiseau de paradis, Figuier lyre,
  Sansevière, Caoutchouc, Palmier, Cactus (Olivier et Ficus inchangés). Le nom savant reste
  trouvé par la recherche. Les projets enregistrés ne changent pas : ils gardent un code, pas
  le nom.
- **Vérifié :** `tests/matieres-objets.js` (ajouté au commit suivant). Batterie complète sur la version finale, qui réunit les trois corrections : 54/54 et 39 tests ciblés sur 39 (commandes-visibles relancé après correction de son attente de départ : il commençait pendant l'écran de chargement).
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Couleur, matières et image importée pour tous les objets
- **Contrôle demandé :** les 100 modèles du catalogue, partie par partie.
- **Manques trouvés :** cube (couleur seule) ; table (ni tissu, ni cuir, ni image) ; plantes
  (le pot recolorait aussi le tronc, feuillage non réglable) ; pieds en bois des canapés teints
  avec le tissu ; banc design, banque d'accueil, socle avec vase ou galets : une seule matière ;
  forme 3D importée : réglage perdu, car elle se charge après la fiche ; « Répétition du motif »
  sans effet sur bois, métal, marbre et béton ; pas de répétition pour le cadre du fauteuil.
- **Cause :** le partage « matière principale / structure » se devinait au métal ; ce qui n'est
  pas métallique tombait dans la même partie.
- **Modifié :** `fiche.js` (partie reconnue d'après la matière d'origine ; troisième partie
  « Tronc » ; terre, galets et écran gardent leur aspect), `chaises-tables.js` (répétition
  partout, matière qui garde la découpe des feuilles), `deplacer.js` (cube : motif à l'échelle du
  mètre, sans étirement), `table.js`, `fauteuil.js`, `formes-importees.js`, `objets.js`,
  `geometrie.js`, `onglets-couleurs.js`, `page.html`.
- **Projets existants :** sans réglage, rien ne change. Banc design déjà réglé : ses pieds suivent
  l'assise jusqu'à leur propre réglage. Banque, socle et plante déjà réglés : le réglage
  n'agit plus que sur le meuble, le socle ou le pot.
- **Vérifié :** `tests/matieres-objets.js`, 16 contrôles, dont réouverture, mémoire et cube remis
  en « Unie » (la première écriture détruisait alors une matière partagée). Batterie complète sur la version finale, qui réunit les trois corrections : 54/54 et 39 tests ciblés sur 39 (commandes-visibles relancé après correction de son attente de départ : il commençait pendant l'écran de chargement).
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Aucune commande cachée, quelle que soit la taille de l'écran
- **Problème :** mini-plan, flèches et bouton de centrage passaient sur le panneau ou sur la
  fiche ouverte (téléphone, tablette couchée, petit portable).
- **Cause :** places fixes prévues pour un grand écran ; fiches des meubles sous les flèches
  dans l'ordre d'empilement ; leur règle, copiée trois fois, annulait les réglages des petits
  écrans.
- **Modifié :** `src/page/page.html` seulement (styles). Une seule règle pour les trois fiches.
- **Vérifié :** `tests/commandes-visibles.js`, 7 tailles d'écran : édition, chaque onglet, chaque
  fiche et visite. Il échoue sur la version d'avant. Contrôle fait dans Chromium, pas sur de vrais appareils. Batterie complète sur la version finale, qui réunit les trois corrections : 54/54 et 39 tests ciblés sur 39 (commandes-visibles relancé après correction de son attente de départ : il commençait pendant l'écran de chargement).
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Un fichier abîmé s'ouvre quand même
- **Problème :** une seule valeur illisible (couleur manquante sur une table, texte à la place
  d'un nombre) empêchait d'ouvrir tout le projet, ou rendait l'objet introuvable.
- **Cause :** l'ouverture complétait les valeurs absentes, mais ne contrôlait pas les valeurs
  présentes et fausses.
- **Modifié :** `src/projet/projet.js`. Meubles, cubes, surfaces, réglages de salle, tableaux
  et textes : la valeur illisible reprend son défaut, une valeur correcte n'est pas touchée. Un
  plan de salle illisible reste refusé, avec retour au projet précédent.
- **Vérifié :** `tests/mobilier-abime.js`, 240 fichiers abîmés. Batterie complète sur cette version : 54/54 et 40 tests ciblés sur 40 (sauvegarde-images relancé après sa correction, voir ci-dessous).
- **Test fiabilisé :** `sauvegarde-images.js` échouait quand la sauvegarde périodique (30 s)
  tombait pile sur la coupure simulée : elle la prenait, et l'essai voulu réussissait. Aucune
  donnée perdue ; coïncidence reproduite exprès, puis périodique suspendue pendant cette étape.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Tableaux et textes incomplets : visibles
- **Problème :** un tableau sans largeur de cadre ou de passe-partout dans le fichier s'ouvrait
  invisible, et les murs perdaient leur matière.
- **Cause :** ces nombres manquants donnaient aux projecteurs du tableau une position « pas un
  nombre ». L'application les écrit toujours : seul un fichier ancien ou modifié est concerné.
- **Modifié :** `src/projet/projet.js` : à l'ouverture, tableaux et textes suivent la même règle
  que les meubles (valeur absente ou illisible = valeur normale).
- **Vérifié :** `tests/mobilier-abime.js`, 318 cas, contrôle aussi la place des tableaux, des
  textes et des projecteurs ; il échoue sur la version d'avant. Batterie complète sur la version qui réunit les deux corrections : 54/54 et 41 tests ciblés sur 41.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Publier : les tableaux non accrochés ne partent plus sur le site
- **Problème :** les images rangées dans le catalogue, qu'aucun visiteur ne voit, étaient mises
  dans le dossier publié : téléchargeables par tous, et plus de poids à charger.
- **Modifié :** `src/projet/publier.js` : seuls les tableaux accrochés sont publiés. Le projet
  de l'éditeur garde tout. Le nombre de vidéos annoncé suit la même règle.
- **Vérifié :** `tests/publication.js` (nouveau) : publie, ouvre le dossier comme un visiteur,
  compare l'exposition à celle de l'éditeur et contrôle les images. Batterie complète sur la version qui réunit les deux corrections : 54/54 et 41 tests ciblés sur 41.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Changer de salle ne détruit plus le travail
- **Problème :** choisir un espace, une forme, une largeur ou importer un plan SVG effaçait tous
  les meubles (remplacés par trois chaises de départ), laissait des cubes hors des murs,
  superposait des tableaux, perdait les textes des murs disparus (tous, avec un SVG) et pouvait
  faire démarrer la visite dans une cloison ou hors de la salle.
- **Cause :** `planChanged()` datait d'avant le mobilier : elle appelait `defChairs()` à chaque
  fois. Un texte sans mur était décroché alors qu'il n'a pas de catalogue.
- **Modifié :** `chaises-tables.js` (les meubles posés par le logiciel et jamais touchés suivent
  la salle, les autres sont gardés ; ce qui sort des murs revient à la place libre la plus
  proche), `reglages.js`, `murs-sol.js` (`reposerTexte`), `geometrie.js` (départ),
  `emplacements.js`, `visite.js`, `plafonds-detailles.js`, `projet.js`.
- **Vérifié :** `tests/changer-salle.js` (nouveau) : 2 largeurs, 5 formes, 15 espaces, 2 plans
  SVG avec une salle pleine ; il échoue sur la version d'avant. Suite complète : 54/54 ; 42 tests ciblés sur 42.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Images très hautes ou très allongées
- **Problème :** une image très haute donnait un tableau de plusieurs mètres (jusqu'à 180 m) qui
  traversait le plafond ; un panorama très allongé, une hauteur de 0 cm, donc invisible.
- **Modifié :** `src/projet/projet.js` (`tailleDepart`) : 60 cm de large comme avant ; si le
  tableau dépasse du mur, il est réduit, proportions gardées ; jamais moins de 1 cm.
- **Vérifié :** `tests/import-images.js` (13 contrôles). Suite complète : 54/54 ; tests ciblés 43 sur 44, le 44e (grandes-photos) réussi après correction du test lui-même.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Reflets de la salle : murs manquants, trop sombres, perdus sur réseau lent
- **Problème :** sans le fichier de reflets en ligne, la galerie capte la salle elle-même. Les
  murs manquaient dans cette image (erreur `Feedback loop` de la carte graphique), le reste se
  reflétait trop sombre, et un échec tardif du fichier supprimait tous les reflets.
- **Cause :** pendant la prise de vue, les matières lisaient l'image en cours de dessin ; image
  écrite en lumière linéaire et relue en gamma ; `environmentTexture=null` sans condition.
- **Modifié :** `src/rendu/photo.js` (`rzEnv` : image vide pendant la prise de vue, échelle
  linéaire), `src/rendu/scene.js` (`sansFichier`). Avec le fichier en ligne, rien ne change.
- **Vérifié :** `tests/reflets-salle.js` (nouveau, 6 contrôles ; 4 échouent sur la version
  d'avant), images comparées avec trois sphères témoins. Suite complète : 54/54 ; tests ciblés 43 sur 44, le 44e (grandes-photos) réussi après correction du test lui-même.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Réglage « Lumière des verrières »
- **Demande :** un éclairage plus réaliste sous les verrières, en option, sans changer Babylon.js.
- **Ajouté :** un curseur dans Toit → Lumière du jour (`S.roof.lj`, 0 à 1, 0 par défaut : rendu
  identique à avant). Il n'apparaît que si le toit laisse passer le jour.
- **Méthode :** la lumière ambiante, égale partout, vient d'en haut (`lumiereJour`,
  `src/rendu/scene.js`). Écarté après essai : une lampe par verrière (même relief, image 15 à
  20 % plus lente, et certains meubles ne tiennent compte que de 4 lampes) et les lumières
  rectangulaires de Babylon 9.40 (même relief, téléchargement presque doublé).
- **Modifié :** `scene.js`, `chaises-bois.js` (`rzShadows`), `toit.js`, `reglages.js`,
  `formes-realistes.js`, `page.html`.
- **Vérifié :** `tests/lumiere-verrieres.js` (nouveau, 10 contrôles). Suite complète : 54/54 ; tests ciblés 43 sur 44, le 44e (grandes-photos) réussi après correction du test lui-même.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Test `grandes-photos.js` : contre-épreuve parfois fausse
- **Constat :** deux échecs sur machine chargée (« réduction trop forte » non vue).
- **Origine :** l'application baisse sa résolution en mouvement quand la machine est lente (jusqu'à
  1,6 fois). La photo réduite suffit alors réellement et la comparaison ne voit rien : c'est normal.
  Paliers reproduits : 1 → 275 000 valeurs différentes, 1,2 → 58 000, 1,4 → 5, 1,6 → 0.
- **Première explication, incomplète :** la surveillance des photos pouvait aussi remettre l'original
  avant la prise de vue ; la mettre en pause n'a pas suffi (échec au passage suivant).
- **Corrigé (test seulement) :** pleine résolution tenue pendant tout le test, surveillance en pause
  pendant la contre-épreuve. L'application n'est pas modifiée.
- **Vérifié :** Suite complète : 54/54 ; tests ciblés 45 sur 46, le 46e (grandes-photos) réussi deux fois de suite après correction du test.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Galerie publiée : une panne de chargement est expliquée à l'écran
- **Constat :** si `expo.json` manque ou est abîmé, le message existait mais il était caché
  derrière l'écran de chargement, puis la salle de démonstration s'affichait. Même message pour
  toutes les causes. Moteur 3D bloqué : explication cachée elle aussi.
- **Origine :** l'écran de chargement se fermait sans attendre l'exposition et passait devant les messages.
- **Corrigé :** l'écran attend l'exposition ; en cas de panne il reste, dit ce qui se passe et
  propose « Réessayer » (`__ldrAttente`, `__ldrPanne` dans `src/overlay.html`, `publier.js`, `fin.html`).
- **Vérifié :** `tests/visiteur-pannes.js` (nouveau, 7 contrôles). Suite complète : 54/54 ; tests ciblés 45 sur 46, le 46e (grandes-photos) réussi deux fois de suite après correction du test.
- **Annulation :** `git revert` de ce commit.

### 24/12/2026 — Visiteurs : infobulles et fiche dans la langue choisie
- **Constat :** en anglais, allemand ou espagnol, les infobulles, les noms lus aux personnes
  malvoyantes et la langue de la page restaient en français ; en français, les dimensions
  étaient notées « h x w » ; une fiche ouverte ne changeait pas de langue.
- **Corrigé :** `src/visite/visite.js` (`LIBELLES`, `applyLibelles`, dimension traduite).
- **Vérifié :** `tests/visiteur-langues.js` (nouveau, 5 contrôles). Suite complète : 54/54 ; tests ciblés 45 sur 46, le 46e (grandes-photos) réussi deux fois de suite après correction du test.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Styles : règles mortes retirées, couches nommées
- **Constat :** le menu du visiteur était décrit par quatre blocs successifs qui se corrigeaient
  à coups de `!important` ; 79 déclarations n'avaient plus aucun effet ; deux `color-scheme`
  se contredisaient ; les `z-index` allaient de 2 à 99999 sans échelle.
- **Corrigé :** `src/page/page.html` : un seul bloc `#vm` sans `!important`, un seul
  `color-scheme: light only`, couches `--z-canvas`, `--z-hud`, `--z-drawer`, `--z-modal`,
  `--z-loader`, `--z-toast` (ordre d'empilement inchangé). `#sub`, `#lk1`, `#lk2` et `#fps`,
  jamais visibles, sont retirés avec le code qui les remplissait.
- **Vérifié :** 139 950 styles calculés comparés avant/après (10 états, 3 largeurs) : aucune
  différence visible. Batterie complète réussie sur la version finale du jour (54 + 53 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Toit : un seul chemin pour changer l'état
- **Constat :** quatre réglages (`#rlo`, `#rrc`, `#rep`, `#rlx`) avaient leur code dans la page ;
  « Sans éclairage » reconstruisait le toit deux fois ; glisser un curseur reconstruisait le toit
  à chaque pas (20 fois pour 20 pas) ; la couleur des rails passait d'un projet au suivant par
  une variable cachée (`window._railC`), et se perdait en changeant d'espace.
- **Corrigé :** `src/toit/reglages.js` : `applyRoofState()` met l'état à jour tout de suite et
  reconstruit une fois (au plus une fois par image pendant un glissement). Variables cachées
  retirées (`toit.js`), couleur gardée avec l'exposition (`plafonds-detailles.js`), réglage
  inutile retiré (`choisir-espace.js`).
- **Vérifié :** `tests/etat-toit.js` (nouveau, 6 contrôles ; 5 échouent sur l'ancienne version). Batterie complète réussie sur la version finale du jour (54 + 53 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Reflets et carte graphique : plus de changement en cours de visite
- **Constat :** le fichier de reflets en ligne était téléchargé deux fois, sans délai limite, et
  posé même en pleine visite : la luminosité de la salle changeait sous les yeux du visiteur.
  Une interruption de la carte graphique figeait l'image sans rien dire.
- **Corrigé :** `src/rendu/scene.js` : un seul téléchargement, abandonné après 20 s, posé
  seulement tant que l'écran de chargement est là (il attend 3 s de plus au maximum, voir
  `chargement.js`) ; sinon, la salle captée sert de reflets toute la visite.
  `src/rendu/repos.js` : interruption et retour annoncés. `signale()` compte les
  erreurs par sujet (`signale.nb`) : une panne graphique ne se confond plus avec un refus de
  lecture vidéo. Les compteurs s'affichent avec `?debug`.
- **Vérifié :** `tests/reflets-reseau.js` (nouveau, 6 contrôles, dont image identique après une
  vraie perte de contexte WebGL). Batterie complète réussie sur la version finale du jour (54 + 53 tests).
- **Test ajusté :** `grandes-photos.js` coupe exprès la carte graphique ; il vérifie maintenant que
  cette coupure est notée une seule fois, et rien d'autre.
- **À confirmer sur votre appareil :** le fichier `environmentSpecular.env` exact n'est pas
  accessible d'ici ; le test utilise un fichier du même format.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Projets numérotés, messages utiles, page publiée propre
- **Constat :** un fichier de projet ne disait pas sa version ; un fichier illisible donnait
  « Fichier de projet invalide » sans raison ; une exposition trop lourde affichait
  « Invalid string length » ; la page publiée emportait l'état de l'écran et ce que les extensions
  du navigateur y ajoutaient.
- **Corrigé :** `src/projet/projet.js` : numéro `v` (2), `MIGRATIONS` et `migrer()` ; un ancien
  fichier s'ouvre comme avant, un fichier plus récent s'ouvre avec un avertissement.
  `ouvrirFichier()` et `enregistrerProjet()` servent aux deux menus et disent la cause ; trop
  lourd : les trois images à alléger sont nommées. `src/commun/outils.js` : `PRISTINE` est la
  page de départ, sans rien d'ajouté.
- **Vérifié :** `tests/format-projet.js` (nouveau, 8 contrôles). Batterie complète réussie sur la version finale du jour (54 + 53 tests).
- **Test ajusté :** `champs-limites.js` fabriquait un « ancien » fichier avec le numéro actuel ; il l’enlève.
- **Compatibilité :** une version précédente de la galerie ouvre les nouveaux fichiers (elle
  ignore le numéro).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Menu du visiteur : tout est atteignable dans une fenêtre basse
- **Constat :** le menu fait 527 px de haut et ne défilait pas : sur un téléphone couché ou avec
  un fort zoom, les langues et « À propos » étaient hors de l'écran.
- **Corrigé :** `src/page/page.html` : menu resserré sous 545 px de haut, défilant sous 350 px.
  Au-dessus, rien ne change. Les bulles tiennent à l'écran à toutes les tailles essayées.
- **Vérifié :** `tests/menu-bas.js` (nouveau, 8 contrôles, 7 tailles de fenêtre). Batterie complète réussie sur la version finale du jour (54 + 53 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Journal des erreurs et diagnostic
- **Constat :** les erreurs rattrapées allaient à la console par 85 chemins différents ; pour aider
  quelqu'un, il fallait lui faire ouvrir les outils du navigateur. Un visiteur du site publié
  pouvait voir un bandeau rouge technique.
- **Corrigé :** toutes passent par `signale()` (`src/commun/outils.js`), qui les compte et garde
  les 60 dernières, avec celles que rien n'a rattrapées. **Nouveau :** Fichier › Copier le
  diagnostic (appareil, taille de l'exposition, journal ; ni image, ni texte, ni titre). Le
  bandeau rouge ne s'affiche plus que dans l'éditeur, et dit quoi faire.
- **Vérifié :** `tests/diagnostic.js` (nouveau, 7 contrôles), `tests/erreurs-muettes.js`. Batterie complète réussie sur la version finale du jour (54 + 53 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Tests de géométrie et de performances, garde-fou d'assemblage
- **Ajouté :** `tests/unitaires-geometrie.js` (13 contrôles, 2 secondes, sans navigateur) : propriétés
  mathématiques vérifiées sur 20 000 formes et accrochages tirés au hasard. Le
  test échoue bien quand on abîme exprès le code.
- **Ajouté :** `tests/performances.js` (5 contrôles) : appels de dessin, triangles, mémoire des
  textures et taille de la page, avec des limites ; durées affichées seulement.
- **Ajouté :** `src/build.sh` s'arrête si deux fonctions portent le même nom. La page produite est
  identique à l'octet près.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Documents d'audit à jour
- `CARTOGRAPHIE_FONCTIONS.md` refaite d'après les fichiers par thème, avec les dépendances entre
  modules. `AUDIT_TECHNIQUE.md` § 11 : défauts confirmés, soupçons écartés, risques restants.
- **Nouveau :** `ETAT_ET_FEUILLE_DE_ROUTE.md` : état de chaque demande, performances,
  problèmes restants, étapes vers la vente.
- `MATRICE_TESTS.md` : dix tests manquaient dans la liste ; nombres de contrôles repris des résultats.

### 25/12/2026 — Fichier en cours de lecture : l'éditeur attend
- **Défaut :** une grosse photo met parfois plusieurs secondes à se lire. Si l'on faisait autre chose
  entre-temps, l'image allait à ce qui était sélectionné à la fin : bois d'une table posé sur une
  autre, texture sur le mauvais mur, photos ajoutées dans un autre projet ouvert.
- **Origine :** l'objet visé était cherché après la lecture, dans toutes les fiches.
- **Modifié :** `patienter()` (`src/commun/outils.js`) retient souris, clavier, collage et dépôt pendant la
  lecture. Un message avec l'avancement s'affiche après 0,3 s ; « Annuler » arrête l'ajout.
  Images, vidéos, formes 3D et projets (`projet.js`, `videos.js`, `formes-importees.js`).
- **Vérifié :** `tests/chargements-croises.js` (nouveau, 8 contrôles ; 6 échouent sur l'ancienne version). Batterie complète réussie sur la version finale du jour (54 + 57 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Clavier : seulement sur ce que l'on voit
- **Défauts :** Suppr effaçait le tableau ou le texte sélectionné derrière une fenêtre ouverte (Publier,
  choix d'un espace, écriture d'un texte) ; Échap ne fermait plus ces fenêtres après un clic à côté ;
  Ctrl+F mettait en plein écran, Ctrl+R tournait le meuble ; changer de fenêtre touche Q ou E
  enfoncée faisait tourner la vue sans fin (dans le plan, la main restait active) ; Espace
  n'actionnait pas le bouton choisi au clavier.
- **Origine :** les raccourcis ne regardaient que les champs de saisie, ni les fenêtres ni Ctrl.
- **Modifié :** `fenetreDevant()` et `inField()` (`src/commun/outils.js`), `visite.js`, `deplacer.js`, `champs.js`.
- **Vérifié :** `tests/touches.js` (nouveau, 12 contrôles ; 11 échouent sur l'ancienne version). Batterie complète réussie sur la version finale du jour (54 + 57 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Images glissées depuis l'ordinateur
- **Défaut :** déposer une photo sur la page faisait quitter l'éditeur : le navigateur affichait l'image à la place.
- **Origine :** aucun dépôt de fichier n'était prévu ; seul le dépôt d'une œuvre du catalogue l'était.
- **Modifié :** `src/oeuvres/videos.js` : images et vidéos déposées sont ajoutées par le même chemin que les boutons ;
  tout autre fichier est refusé avec un message ; rien n'est ajouté en visite.
- **Vérifié :** `tests/depot-et-reprise.js` (nouveau, 9 contrôles ; 8 échouent sur l'ancienne version). Batterie complète réussie sur la version finale du jour (54 + 57 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — « Exposition non enregistrée retrouvée » : il faut répondre
- **Défaut :** on pouvait travailler en laissant la question ouverte. Pendant ce temps, rien n'était sauvegardé
  et la fermeture de la page n'avertissait pas.
- **Origine :** la sauvegarde attend la réponse, sinon elle effacerait l'exposition retrouvée.
- **Modifié :** `src/projet/sauvegarde-auto.js` : la question est posée devant l'éditeur, « Reprendre » prêt au clavier.
- **Vérifié :** `tests/depot-et-reprise.js`, `tests/reprise-auto.js`, `tests/sauvegarde-images.js`. Batterie complète réussie sur la version finale du jour (54 + 57 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Ouvrir un projet sans perdre l'autre
- **Défauts :** ouvrir un projet effaçait sans un mot le travail non enregistré, sauvegarde automatique comprise ;
  « Enregistrer » proposait ensuite le nom du projet précédent, qu'on risquait donc d'écraser.
- **Modifié :** `demander()` (`src/projet/enregistrer-sous.js`) et `ouvrirFichier()` (`projet.js`) : question
  « Annuler / Ouvrir sans enregistrer » s'il y a quelque chose à perdre ; le nom proposé est celui du fichier ouvert.
  `barre-menus.js` : une ouverture refusée ou abandonnée ne fait plus oublier le fichier en cours.
- **Tests adaptés :** `suite.js` (E12) et `format-projet.js` répondent à la question ; `mobilier-2d.js` annule avec
  une vraie souris (un clic simulé ne déclenchait pas l'enregistrement de l'action en attente).
- **Vérifié :** `tests/ouvrir-sans-perdre.js` (nouveau, 8 contrôles ; 4 échouent sur l'ancienne version). Batterie complète réussie sur la version finale du jour (54 + 57 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — « Superposer » : panne sur un tableau à passe-partout
- **Défaut :** ouvrir l'onglet « Superposer » sur un tableau seul qui a un passe-partout affichait une fiche vide
  (erreur JavaScript) : impossible de commencer une pile.
- **Origine :** `m` est la liste des tableaux d'une pile, mais la largeur du passe-partout d'un tableau seul.
- **Modifié :** `membres()` (`src/oeuvres/piles.js`), utilisé aux deux endroits de `superposer.js`.
- **Pourquoi les tests ne le voyaient pas :** leurs tableaux n'avaient pas de passe-partout.
- **Vérifié :** `tests/superposer-passe-partout.js` (nouveau, 5 contrôles), `tests/piles.js`. Batterie complète réussie sur la version finale du jour (54 + 60 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Plan 2D : un tableau décalé par une fenêtre garde son emplacement
- **Défaut :** poser une fenêtre dans le plan décale le tableau qu'elle gêne, mais ce tableau n'avait plus
  d'emplacement numéroté ; « Annuler » puis « Rétablir » ne redonnait pas le même état.
- **Origine :** les emplacements n'étaient refaits qu'à la modification suivante.
- **Modifié :** `winRelocate()` (`src/salle/fenetres.js`) : emplacements et plan mis à jour aussitôt.
- **Vérifié :** `tests/fenetre-et-reperes.js` (nouveau, 6 contrôles ; 3 échouent sur l'ancienne version). Batterie complète réussie sur la version finale du jour (54 + 60 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Copies complètes et indépendantes
- **Défauts :** « Coller les paramètres » laissait au tableau d'arrivée sa transparence, son échelle, son épaisseur
  ou sa couleur quand le tableau copié avait les réglages par défaut ; le bouton « Copier les paramètres » perdait
  son icône ; agrandir un texte dupliqué agrandissait aussi les lignes de l'original.
- **Modifié :** `src/oeuvres/fiche.js` (les réglages d'aspect par défaut sont copiés aussi ; artiste, année et
  technique absents n'effacent toujours rien) et `dupText()` (`textes.js`, copie indépendante).
- **Changement de comportement à connaître :** coller redonne maintenant exactement l'aspect du tableau copié.
- **Vérifié :** `tests/copies.js`, ajouté au commit suivant. Batterie complète réussie sur la version finale du jour (54 + 60 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Objets ajoutés ou dupliqués : toujours dans la salle
- **Défauts :** près d'un mur, la copie d'un meuble ou un nouveau cube se posait de l'autre côté du mur, invisible ;
  la copie d'un fauteuil ou d'une table partageait ses matières avec l'original.
- **Modifié :** `poserMeuble()`, `poserCube()`, `dupliquerMeuble()` (`src/mobilier/chaises-tables.js`) : tous les
  boutons d'ajout passent par là (douze copies du même code en moins) ; hors de la salle, l'objet va à la place
  libre la plus proche. Un objet déjà bien placé ne bouge pas.
- **Vérifié :** `tests/copies.js` (nouveau, 7 contrôles ; 4 échouent sur l'ancienne version, ce commit et le
  précédent réunis). Batterie complète réussie sur la version finale du jour (54 + 60 tests).
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Modification faite juste après l'ouverture d'un projet
- **Défaut :** ce qu'on modifiait dans les 0,4 s suivant l'ouverture passait pour « enregistré » : pas de point rouge, pas
  d'avertissement à la fermeture. Trouvé par le nouveau test du signal, sur une machine chargée.
- **Origine :** l'état de référence était pris après une attente fixe de 0,4 s, modification comprise.
- **Modifié :** `src/projet/sauvegarde-auto.js` : la référence est prise juste avant le premier geste, s'il vient plus tôt.
- **Vérifié :** `tests/ouvrir-sans-perdre.js` (deux contrôles de plus, 10 en tout). Sur la version finale : suite (54) et 36 tests ciblés réussis ; les 25 autres (mobilier, plan, toits) réussis juste avant la correction « Modification faite juste après l'ouverture ».
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Signal « état modifié » (1/4) : le signal, et la présentation de l'exposition
- **But :** sept panneaux relisaient l'état toutes les 0,5 à 1,5 s. Ils sont maintenant prévenus dès qu'il change.
- **Ajouté :** `etatModifie()` et `APRES.etat` (`src/salle/geometrie.js`). Le signal prolonge le mécanisme `APRES` existant :
  il part après chaque fonction centrale, chaque remplissage du plan 2D et chaque champ quitté, une seule fois par action.
- **Converti :** l'aperçu et le champ « Présentation » (`a-propos.js`, `editeur-texte.js`).
- **Vérifié :** `tests/signal-etat.js`, ajouté avec le dernier commit de la série. Sur la version finale : suite (54) et 36 tests ciblés réussis ; les 25 autres (mobilier, plan, toits) réussis juste avant la correction « Modification faite juste après l'ouverture ».
- **Annulation :** `git revert` de ce commit, après les trois suivants.

### 25/12/2026 — Signal « état modifié » (2/4) : visite guidée
- **Converti :** le bouton ▷ / ■ et les boutons masqués pendant la visite (`src/visite/boutons.js`), changement de langue compris.
- **Vérifié :** `tests/signal-etat.js`. Sur la version finale : suite (54) et 36 tests ciblés réussis ; les 25 autres (mobilier, plan, toits) réussis juste avant la correction « Modification faite juste après l'ouverture ».
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Signal « état modifié » (3/4) : panneaux du plan 2D et coupe de l'aperçu 3D
- **Converti :** « Renfoncement », « Fenêtres » et la coupe de l'aperçu 3D, qui suit aussitôt la hauteur des murs.
- **Vérifié :** `tests/signal-etat.js`. Sur la version finale : suite (54) et 36 tests ciblés réussis ; les 25 autres (mobilier, plan, toits) réussis juste avant la correction « Modification faite juste après l'ouverture ».
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Signal « état modifié » (4/4) : nom du document et point rouge
- **Converti :** le nom affiché en haut du plan et son point rouge « non enregistré » (`barre-menus.js`, `sauvegarde-auto.js`).
- **Minuteries répétées : de 11 à 4.** Les quatre restantes mesurent ou sauvegardent, elles ne rafraîchissent pas un panneau :
  fluidité (1 s), qualité d'image à l'arrêt (0,3 s), panneau de diagnostic, sauvegarde automatique (30 s).
- **Vérifié :** `tests/signal-etat.js` (nouveau, 10 contrôles ; 6 échouent sur l'ancienne version). Environ 1 500 actions
  au hasard : aucun panneau périmé ; le même essai avec le signal coupé en trouve, il sait donc les voir. Sur la version finale : suite (54) et 36 tests ciblés réussis ; les 25 autres (mobilier, plan, toits) réussis juste avant la correction « Modification faite juste après l'ouverture ».
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Format des projets (1/3) : tout au même endroit
- **Avant :** numéro de version, conversion des anciens fichiers, valeurs par défaut, limites, contrôles et écriture étaient mêlés
  au code de l'interface, dans `projet.js` et `ouvrir.js`.
- **Maintenant :** `src/projet/format.js` les contient tous. Il ne touche ni à la page ni à la 3D : des données entrent, des données sortent.
  `projet.js` garde l'ouverture, l'enregistrement et l'ajout d'images. Un cube et une table neufs y prennent aussi leurs valeurs de départ (elles étaient écrites deux fois).
- **Comportement inchangé :** 275 projets ouverts avant et après (intacts, anciens, incomplets, abîmés champ par champ) : 0 différence.
- **Vérifié :** Suite (54) et 62 tests ciblés réussis sur la version finale.
- **Annulation :** `git revert` de ce commit, après les deux suivants.

### 25/12/2026 — Format des projets (2/3) : plus rien du projet précédent, et moins de refus
- **Défaut :** quand une couleur du sol ou des murs était illisible, ou quand le fichier n'avait aucun réglage de salle, le projet ouvert gardait
  ceux de l'exposition précédente (couleurs, toit, présentation…).
- **Défaut :** un seul réglage illisible (repères du plan, texte d'un cartel) faisait refuser tout le projet.
- **Cause :** le complément des réglages manquants se faisait avant le tri des valeurs illisibles, et en deux endroits.
- **Correction :** `lireFormat` rend des données complètes : les valeurs correctes du fichier, sinon celles d'une exposition neuve.
  Le retour à l'exposition précédente en cas d'échec est dans `projet.js` (`remettre`). Un fichier sans réglages lisibles du tout, ou au plan illisible, reste refusé.
- **Portée :** sur les 275 projets, seuls des fichiers incomplets ou abîmés s'ouvrent autrement ; les projets intacts et anciens sont identiques.
- **Vérifié :** `tests/format-projet.js`, `tests/format-seul.js` (ajoutés avec le commit suivant). Suite (54) et 62 tests ciblés réussis sur la version finale.
- **Annulation :** `git revert` de ce commit, après le suivant.

### 25/12/2026 — Format des projets (3/3) : œuvres sans identifiant ou en double
- **Défaut :** dans un fichier modifié à la main (ou deux projets réunis), deux œuvres sans identifiant, ou avec le même, montraient la même image, et l'une des deux ne pouvait pas être choisie.
- **Cause :** l'image et la sélection sont retrouvées par l'identifiant, qui n'était pas contrôlé à l'ouverture.
- **Correction :** `identifier` (`format.js`) en donne un à chaque œuvre, texte, cube et meuble qui n'en a pas ou qui a celui d'un autre. Un identifiant correct ne change jamais.
- **Vérifié :** `tests/format-projet.js` (8 → 10 contrôles, les 2 nouveaux échouent sur l'ancienne version) et `tests/format-seul.js`
  (nouveau, 9 contrôles, sans navigateur, moins d'une seconde). Suite (54) et 62 tests ciblés réussis sur la version finale.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — « Annuler » dans le plan ne ramène plus le projet précédent
- **Défaut :** après l'ouverture d'un autre projet, l'historique du plan 2D gardait les états et les instantanés du premier.
  Un seul « Annuler » remplaçait les murs, les fenêtres et les cubes du projet ouvert par ceux du précédent.
- **Cause :** l'historique se contentait d'ajouter une étape « Modifié hors du plan », sans savoir que le projet avait changé.
- **Correction :** `src/plan2d/historique.js` repart à zéro à chaque ouverture de projet, instantanés et images gardées compris. Rien ne change au sein d'un même projet.
- **Vérifié :** `tests/autre-projet.js` (ajouté avec le commit suivant). Suite (54) et 28 tests ciblés (plan, menus, enregistrement) réussis sur la version finale ; les 62 précédents réussis juste avant cette correction.
- **Annulation :** `git revert` de ce commit, après le suivant.

### 25/12/2026 — Ctrl+O et Ctrl+S pendant qu'une fenêtre est ouverte
- **Défaut :** Ctrl+O ouvrait un autre projet derrière l'éditeur de texte ; « Enregistrer » y écrivait alors la présentation du premier.
- **Défaut :** Ctrl+S pendant l'écriture de la présentation enregistrait le fichier sans le texte en cours.
- **Cause :** les deux raccourcis ne regardaient pas si une fenêtre était affichée.
- **Correction :** `src/plan2d/barre-menus.js`. Ctrl+O attend que la fenêtre soit fermée ; Ctrl+S valide d'abord le texte (l'éditeur se ferme), puis enregistre tout.
- **Vérifié :** `tests/autre-projet.js` (nouveau, 7 contrôles ; 6 échouent sur l'ancienne version). Suite (54) et 28 tests ciblés (plan, menus, enregistrement) réussis sur la version finale ; les 62 précédents réussis juste avant cette correction.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Styles dans leurs propres fichiers (1/2) : ceux de la page
- **Avant :** environ 270 lignes de styles étaient écrites au milieu de `page.html` et d'`overlay.html`.
- **Maintenant :** `src/styles/` : `base`, `plan`, `bandeau`, `edition`, `visiteur`, `icones`, `chargement`. La page indique leur place par `{{styles/nom.css}}` ;
  `build.sh` les recolle et s'arrête si un fichier manque, est oublié ou est placé deux fois. Le fichier livré reste unique.
- **Vérifié :** `index.html` assemblé identique à l'octet près au précédent. Suite (54) et 64 tests ciblés réussis sur la version finale.
- **Test adapté :** `erreurs-muettes.js` relit aussi les fichiers de styles (il exige d'avoir lu 99 % des sources).
- **Annulation :** `git revert` de ce commit, après le suivant.

### 25/12/2026 — Styles dans leurs propres fichiers (2/2) : ceux du code
- **Avant :** 26 blocs de styles étaient fabriqués par le code, dans 18 fichiers différents, chacun ajouté à la page au démarrage.
- **Maintenant :** `src/styles/fenetres.css`, `plan-panneaux.css` et `plan-menus.css`, une règle par ligne, un titre par sujet.
  `build.sh` refuse désormais un style fabriqué par le code. Les couleurs écrites dans `renfoncements.js` et `fenetres.js` servent encore au dessin du plan.
- **Vérifié :** les 846 règles sont les mêmes avant et après, dans le même ordre, sauf deux sujets rangés avec les fenêtres
  (point rouge « non enregistré », catalogue du mobilier), qu'aucune règle du plan ne croise. Douze écrans comparés : identiques au pixel près. Suite (54) et 64 tests ciblés réussis sur la version finale.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Une seule fiche ouverte à la fois
- **Défaut :** en vue 3D, choisir un tableau après un cube (ou l'inverse, et de même avec un meuble ou un texte) laissait les deux fiches ouvertes
  l'une sur l'autre : celle du cube cachait en partie celle du tableau.
- **Cause :** choisir un objet n'effaçait que certaines des autres sélections, différentes selon son type.
- **Correction :** `unSeulChoisi` (`src/mobilier/deplacer.js`), appelée par les quatre façons de choisir un objet.
- **Vérifié :** `tests/une-fiche.js` (nouveau, vraie souris, 9 contrôles ; 7 échouent sur l'ancienne version). Suite (54) et 64 tests ciblés réussis sur la version finale.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Tests rangés par type
- **Avant :** les 64 tests ciblés étaient tous à la racine de `tests/`, mêlés aux lanceurs et aux images d'essai.
- **Maintenant :** cinq dossiers : `calculs` (2, sans navigateur), `ecran` (27), `plan2d` (10), `enregistrement` (17), `performances` (8).
  Les noms et les contrôles ne changent pas. `tests/cibles.sh` donne la liste aux deux lanceurs ; `CIBLES="plan2d"` lance un dossier, `CIBLES="piles"` un seul test.
- **Tests plus indépendants :** `memoire-3d`, `miroir-sol` et `video` ouvraient une exposition fabriquée par la suite principale et absente du dépôt.
  Ils ouvrent maintenant `tests/exemple.json`, une copie fixe.
- **Vérifié :** `index.html` identique à l'octet près. Suite (54) et 64 tests ciblés réussis par les nouveaux lanceurs, sur une copie neuve du dépôt.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Un objet traîné ne traverse plus les murs
- **Défaut :** en vue 3D, un cube, un fauteuil ou une chaise traîné vers le fond traversait le mur et se retrouvait loin derrière (jusqu'à 31 m), invisible.
- **Cause :** `moveChair` suivait le point du sol visé, sans regarder les murs ; seuls les meubles à fiche étaient retenus.
- **Correction :** `src/mobilier/deplacer.js` : l'objet glisse le long du mur ou s'arrête. Un objet déjà dehors reste libre, pour pouvoir rentrer.
- **Vérifié :** `tests/ecran/objets-souris.js` (nouveau, vraie souris, 11 contrôles avec l'entrée suivante ; 6 échouent sur l'ancienne version). Suite (54) et 67 tests ciblés réussis sur la version finale ; reflets-reseau : un échec intermittent dû au test lui-même (corrigé dans 2aafe45), puis 6 passages sur 6.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Suppr efface aussi un cube ou un meuble
- **Défaut :** en vue 3D, Suppr effaçait un tableau ou un texte choisi, mais rien ne se passait pour un cube ou un meuble.
- **Correction :** `src/mobilier/deplacer.js` ; même effet que le bouton « Supprimer » de la fiche. Rien ne s'efface derrière le plan 2D ou une fenêtre.
- **Vérifié :** `tests/ecran/objets-souris.js`. Suite (54) et 67 tests ciblés réussis sur la version finale ; reflets-reseau : un échec intermittent dû au test lui-même (corrigé dans 2aafe45), puis 6 passages sur 6.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Profondeur d'un tableau : limitée
- **Défaut :** le champ « Profondeur » acceptait −50 ou un milliard, et le tableau était dessiné ainsi.
- **Correction :** de 0,1 cm à 1 m, quelle que soit l'unité affichée ; un champ vidé reprend sa valeur (`page.html`, `reglages.js`, `fiche.js`).
- **Vérifié :** `tests/ecran/champs-limites.js`, 4 contrôles de plus. Suite (54) et 67 tests ciblés réussis sur la version finale ; reflets-reseau : un échec intermittent dû au test lui-même (corrigé dans 2aafe45), puis 6 passages sur 6.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Tableau du catalogue déposé sur un emplacement : jamais par-dessus un autre
- **Défaut :** glissé depuis la liste sur une croix, un grand tableau se posait par-dessus son voisin, ou dépassait du mur. Les autres façons de l'accrocher vérifiaient la place.
- **Correction :** `poserPres` (`src/oeuvres/piles.js`), partagée avec la sortie de pile : à l'endroit choisi, sinon juste à côté, sinon sur un autre mur, avec un message.
- **Vérifié :** `tests/ecran/catalogue.js` (nouveau, 6 contrôles avec l'entrée suivante ; 3 échouent sur l'ancienne version). Suite (54) et 67 tests ciblés réussis sur la version finale ; reflets-reseau : un échec intermittent dû au test lui-même (corrigé dans 2aafe45), puis 6 passages sur 6.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Plinthe, « Image perso » : le choix de l'image s'ouvre
- **Défaut :** choisir « Image perso » dans la liste rendait la plinthe blanche et n'ouvrait rien, contrairement aux murs et aux cubes.
- **Correction :** `src/salle/reglages.js` : le choix de l'image s'ouvre ; si l'on renonce, la matière d'avant reste.
- **Vérifié :** `tests/ecran/catalogue.js`. Suite (54) et 67 tests ciblés réussis sur la version finale ; reflets-reseau : un échec intermittent dû au test lui-même (corrigé dans 2aafe45), puis 6 passages sur 6.
- **Annulation :** `git revert` de ce commit.

### 25/12/2026 — Textes et affiches : jamais plus grands que leur mur
- **Défaut :** agrandis par les poignées, l'éditeur de texte ou la fiche, ils traversaient le sol, le plafond ou le mur voisin (affiche de 11 × 14,7 m sur un mur de 3 m).
- **Correction :** `ajusterTexte` (`src/salle/murs-sol.js`), la même règle pour les trois façons ; les proportions de l'affiche sont gardées et un message l'explique.
- **Comportement changé :** la limite était de 12 m par côté ; c'est maintenant aussi la taille du mur, comme pour les tableaux. Un projet déjà enregistré s'ouvre sans changement.
- **Vérifié :** `tests/ecran/textes-taille.js` (nouveau, 7 contrôles ; 4 échouent sur l'ancienne version) ; `champs-limites.js` adapté à la nouvelle limite. Suite (54) et 67 tests ciblés réussis sur la version finale ; reflets-reseau : un échec intermittent dû au test lui-même (corrigé dans 2aafe45), puis 6 passages sur 6.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Affiche étirée : tailles lisibles dans la fiche
- **Défaut :** après un étirement par les poignées, la fiche affichait « 142.46912 » cm et « 14.246912 ».
- **Correction :** `src/oeuvres/textes.js`, une décimale au plus à l'affichage ; la valeur enregistrée reste exacte.
- **Vérifié :** `tests/ecran/saisies-hors-limites.js` (ajouté avec la dernière correction de saisie). Sur la version finale du lot : suite principale et calculs (76 contrôles) et tous les tests ciblés réussis ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Coller pendant que le plan 2D est ouvert
- **Défaut :** Ctrl+V dans le plan ajoutait un texte sur un mur de la salle, invisible derrière le plan.
- **Correction :** `src/oeuvres/textes.js`, le collage 3D ne fait rien tant que le plan est ouvert.
- **Vérifié :** `tests/ecran/saisies-hors-limites.js`, au vrai clavier. Sur la version finale du lot : suite principale et calculs (76 contrôles) et tous les tests ciblés réussis ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Fenêtre : une valeur absurde ne la fait plus disparaître
- **Défaut :** « 999 » en position, en hauteur ou en numéro de mur faisait disparaître la fenêtre ; le champ gardait la valeur fausse.
- **Correction :** `tenirFenetre` (`src/salle/fenetres.js`), utilisée par la fiche et par le plan 2D : la fenêtre tient dans son mur. Mur inexistant ou mur de l'ouverture : elle reste où elle est, avec un message. Le champ affiche la valeur gardée.
- **Vérifié :** `tests/ecran/saisies-hors-limites.js`. Sur la version finale du lot : suite principale et calculs (76 contrôles) et tous les tests ciblés réussis ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Cube : une position hors de la salle est refusée
- **Défaut :** « 500 » en position X ou Z envoyait le cube à 500 m, introuvable.
- **Correction :** `src/mobilier/deplacer.js` : il revient où il était, avec un message. Un cube déjà dehors reste libre.
- **Vérifié :** `tests/ecran/saisies-hors-limites.js`, au vrai clavier. Sur la version finale du lot : suite principale et calculs (76 contrôles) et tous les tests ciblés réussis ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Plan 2D, panneau Formes : 500 m au plus
- **Défaut :** largeur et profondeur d'une nouvelle forme sans limite (99 999 m), alors que les champs L et P du plan s'arrêtent à 500 m.
- **Correction :** la même limite dans `src/plan2d/barre-menus.js`.
- **Vérifié :** `tests/ecran/saisies-hors-limites.js` (nouveau, 10 contrôles, pour cette correction et les quatre précédentes). Sur la version finale du lot : suite principale et calculs (76 contrôles) et tous les tests ciblés réussis ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Marcher contre un mur : le regard ne plonge plus
- **Défaut :** contre un mur, les yeux du visiteur descendaient (jusqu'à 28 cm du sol sur un téléphone lent) ; abordé en biais, le mur le retenait.
- **Cause :** le volume de collision était descendu deux fois de sa demi-hauteur : centré sur le sol, il butait sur l'arête basse du mur (à 10 cm) et glissait dessous.
- **Correction :** `src/rendu/scene.js`, volume du sol à 1,70 m ; `src/visite/visite.js`, il y reste quelle que soit la hauteur du regard, et un choc ne change plus cette hauteur.
- **Comportement changé :** on longe le mur au lieu d'y rester collé, et l'on s'arrête à 30 cm au lieu de 22.
- **Vérifié :** `tests/ecran/marche-murs.js` (nouveau, 5 contrôles ; 4 échouent sur l'ancienne version). Sur la version finale du lot : suite principale et calculs (76 contrôles) et tous les tests ciblés réussis ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Commentaire : bon chemin du test de format
- `src/projet/format.js` cite maintenant `tests/calculs/format-seul.js`. Aucun effet sur le logiciel.

### 26/12/2026 — Piliers et salles « à l'envers » : leurs murs regardent de nouveau la salle
- **Défaut :** une œuvre accrochée sur un pilier créé par « Formes » ou « Percer » était cachée à l'intérieur du pilier ; dans une salle enregistrée à l'envers, toutes les œuvres étaient dehors.
- **Cause :** le côté visible d'un mur dépend du sens de son contour, et ces deux outils créaient le contour dans l'autre sens.
- **Correction :** `src/plan2d/plan.js` (`enPilier`), utilisé par `barre-menus.js`, `modele.js` et `panneaux.js` ; `redresserPlan` (`src/plan2d/modele.js`) remet à l'endroit les anciens projets et les plans importés, sans rien déplacer.
- **Vérifié :** `tests/plan2d/murs-sens.js` (nouveau, 12 contrôles pour cette correction et les suivantes ; 10 échouent sur l'ancienne version). Sur la version finale du lot : suite principale et calculs (76 contrôles) et tous les tests ciblés réussis ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Avancée : elle ne coupe plus la salle en deux
- **Défaut :** une avancée plus profonde que la salle traversait le mur d'en face.
- **Cause :** la profondeur n'était limitée qu'à 6 m, sans regarder les autres murs.
- **Correction :** `src/plan2d/renfoncements.js`, `libre` mesure la place devant le mur ; la profondeur s'arrête à 50 cm du mur suivant, avec un message.
- **Reste connu :** un meuble posé à la place de l'avancée n'est pas déplacé.
- **Vérifié :** `tests/plan2d/murs-sens.js`. Sur la version finale du lot : suite principale et calculs (76 contrôles) et tous les tests ciblés réussis ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Texte mural : des lettres géantes ne traversent plus le sol et le plafond
- **Défaut :** « 99999 » tapé comme taille dans l'éditeur donnait un texte de 22 m de haut sur un mur de 3 m.
- **Cause :** la limite de 200 du champ n'était pas appliquée, et la hauteur d'un texte n'était jamais comparée à celle du mur.
- **Correction :** `src/interface/editeur-texte.js` (200 au plus) ; `src/salle/murs-sol.js` (`tenirLettres`) réduit les lettres jusqu'à ce que le texte tienne, avec un message.
- **Comportement changé :** un texte plus haut que son mur voit ses lettres réduites quand on l'enregistre ou qu'on change sa taille.
- **Vérifié :** `tests/ecran/saisies-hors-limites.js` (2 contrôles de plus) ; `tests/ecran/champs-limites.js` attendait 200 quelle que soit la hauteur du texte : il vérifie maintenant 200 au plus, dans la hauteur du mur. Sur la version finale du lot : suite principale et calculs (76 contrôles) et tous les tests ciblés réussis ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Plan 2D : un mur tiré par-dessus un autre est refusé
- **Défaut :** verrou d'orientation ouvert, tirer un mur ou un coin au-delà du mur d'en face retournait la salle ou croisait ses murs : œuvres accrochées dehors.
- **Cause :** aucune vérification du contour à la fin du geste.
- **Correction :** `src/plan2d/souris.js` et `murCroise` (`src/plan2d/plan.js`) : la forme reprend son contour d'avant, avec un message. Un contour déjà croisé reste modifiable.
- **Vérifié :** `tests/plan2d/murs-sens.js`. Sur la version finale du lot : suite principale et calculs (76 contrôles) et tous les tests ciblés réussis ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Point ou pilier ajouté, retiré : chaque mur garde sa couleur, chaque œuvre sa place
- **Défaut :** ajouter un point au plan décalait d'un mur les couleurs, matières, noms et tranches ; les œuvres du mur coupé glissaient de plusieurs mètres. Retirer un pilier donnait ses couleurs au suivant.
- **Cause :** seuls les œuvres, textes et repères suivaient la nouvelle numérotation des murs, et leur position restait comptée depuis le milieu de l'ancien mur.
- **Correction :** `src/plan2d/modele.js`, `remapMurs` (une seule fonction pour tout ce qui porte un numéro de mur) et `surPlace` ; `pxPlan` calcule les contours sans reconstruire la salle ; annuler rend ses couleurs à un pilier supprimé (`champs.js`, `historique.js`, `suivreCouleurs`).
- **Vérifié :** `tests/plan2d/murs-sens.js`. Sur la version finale du lot : suite principale et calculs (76 contrôles) et tous les tests ciblés réussis ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Moteur 3D : un fichier modifié est refusé
- **Défaut :** Babylon.js venait de sites externes sans contrôle (audit M5). Le chargeur de formes 3D était aussi cherché sur cdnjs, qui ne le propose pas.
- **Correction :** empreinte de contrôle dans `src/page/fin.html` et `src/mobilier/formes-importees.js` (même version 6.49.0 ; empreinte publiée par cdnjs, identique au paquet npm). Le troisième site devient unpkg.com, qui sert exactement ce paquet, à la place de cdn.babylonjs.com, dont le fichier n'a pas pu être comparé. Une politique de sécurité (CSP) qui autorisait cdn.babylonjs.com doit autoriser unpkg.com.
- **Vérifié :** `tests/enregistrement/moteur-verifie.js` (nouveau, 2 contrôles) : un fichier modifié n'est pas exécuté et le site suivant prend le relais. Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Nouvelle publication : plus jamais l'image d'une autre œuvre
- **Défaut :** les images publiées s'appelaient 1, 2, 3… ; après un changement d'ordre, un visiteur déjà venu pouvait voir l'image gardée par son navigateur sous le titre d'une autre (audit É4).
- **Correction :** `src/projet/publier.js` : le nom vient du contenu de l'image, et `expo.json` est redemandé au site à chaque visite. Remplacer tout le dossier, comme avant ; les anciennes images `img/1.jpg`… peuvent être effacées du site.
- **Vérifié :** `tests/enregistrement/publication.js` (2 contrôles de plus) publie deux fois de suite. Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Deux onglets : chacun garde sa sauvegarde automatique
- **Défaut :** tous les onglets écrivaient au même endroit ; après une coupure, seul le dernier était récupérable (audit É5).
- **Correction :** `src/projet/sauvegarde-auto.js` : une place par onglet, tenue par un verrou du navigateur. **Changement visible :** après une coupure avec plusieurs onglets, la fenêtre de reprise liste chaque exposition ; une exposition encore ouverte dans un autre onglet n'est plus proposée. Une ancienne sauvegarde est reprise comme avant.
- **Vérifié :** `tests/enregistrement/deux-onglets.js` (nouveau, 8 contrôles, navigateur tué deux fois) et `sauvegarde-images.js` (1 contrôle de plus). Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Projet abîmé : la salle est réparée au lieu de bloquer
- **Défaut :** une largeur en texte donnait des murs sans position, un pilier sans point figeait la page à l'ouverture du plan 2D, une fenêtre ou une ouverture illisible faisait refuser tout le projet (audit M1).
- **Correction :** `src/projet/format.js` contrôle chaque réglage de la salle et chaque élément de ses listes ; un projet intact ressort identique. `src/plan2d/plan.js` ne trace plus que les lignes de grille visibles.
- **Vérifié :** `tests/enregistrement/salle-abimee.js` (nouveau, 22 réglages abîmés) et `tests/calculs/format-seul.js`. Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Ouvrir un plan 2D : tout ou rien, coins arrondis compris
- **Défaut :** un plan refusé changeait quand même les repères ; une ouverture incomplète était acceptée (audit M2) ; un plan enregistré puis rouvert perdait ses coins arrondis (trouvé en corrigeant).
- **Correction :** `lirePlan` dans `src/projet/format.js` lit et vérifie tout le fichier avant de toucher au plan ; en cas d'arrêt en route, le plan d'avant revient (`src/plan2d/champs.js`).
- **Vérifié :** `tests/enregistrement/salle-abimee.js`. Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Navigateurs de 2021-2022 : copier et superposer fonctionnent
- **Défaut :** `structuredClone`, `at` et `roundRect` manquent aux Safari antérieurs à 15.4 et 16 (audit É6).
- **Correction :** `src/commun/outils.js` les ajoute seulement s'ils manquent.
- **Vérifié :** `tests/ecran/navigateurs-anciens.js` (nouveau, 4 contrôles) retire ces fonctions du navigateur. Essayé aussi dans Firefox 162 et WebKit 2.52 pour Linux (le moteur de Safari, pas Safari lui-même), sans erreur : ouverture, 14 toits, 62 variantes de meubles, espaces, affiche, publication, vidéo, marche, plan 2D, sauvegarde. Ces deux essais ont été faits à la main, ils ne sont pas dans la série automatique. Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Vidéo supprimée : son fichier est rendu
- **Défaut :** l'adresse temporaire d'une vidéo retenait le fichier en mémoire jusqu'à la fermeture (audit F1).
- **Correction :** `src/oeuvres/videos.js` la libère quand plus aucune œuvre ne s'en sert, même décrochée.
- **Vérifié :** `tests/performances/ressources.js` (nouveau, 5 contrôles, pour cette correction, l'historique et les vignettes). Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Téléchargements : une minute pour finir d'écrire
- **Défaut :** l'adresse du fichier était supprimée après 2 ou 3 s, trop tôt pour un gros dossier sur un appareil lent (audit F2).
- **Correction :** une minute, dans `src/projet/publier.js` et `src/projet/enregistrer-sous.js`.
- **Vérifié :** tests d'enregistrement et de publication ; l'appareil lent lui-même n'a pas été essayé. Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Historique du plan : les images oubliées sont rendues
- **Défaut :** les images des états effacés restaient en mémoire (audit F3).
- **Correction :** `src/plan2d/historique.js` ne garde que celles que montre un état ou un instantané.
- **Vérifié :** `tests/performances/ressources.js` : 70 changements de texture, 51 images gardées pour 50 états et un instantané, 1 après « Effacer ». Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Choisir un espace : le second moteur 3D s'arrête
- **Défaut :** le moteur des vignettes restait ouvert après la fermeture de la fenêtre (audit F4).
- **Correction :** `src/salle/choisir-espace.js` l'arrête quand la fenêtre est fermée et les vignettes finies ; il revient au besoin.
- **Vérifié :** `tests/performances/ressources.js`. Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Tests : chaque attente fixe attend aussi la page
- **Défaut :** environ 200 attentes d'une durée fixe pouvaient finir avant la page sur une machine lente (audit M6).
- **Correction :** `tests/outils.js` et `tests/suite.js` : après la durée, on attend en plus que la page ait traité le geste et affiché une image. Les tests restent liés aux noms internes, contrôlés par la façade.
- **Vérifié :** toutes les séries. Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Navigateur sans 3D : un message au lieu d'une page vide
- **Défaut :** sans WebGL, l'écran de chargement disparaissait et la page restait vide (trouvé en essayant Firefox).
- **Correction :** `src/page/fin.html` explique la cause et propose de réessayer.
- **Vérifié :** `tests/enregistrement/visiteur-pannes.js` (1 contrôle de plus). Sur la version finale du lot : suite principale et calculs réussis (78 contrôles), tous les tests ciblés réussis ; les 7 tests liés à la sauvegarde ont été relancés après la dernière correction. 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Images numérotées : accrochées dans l'ordre de leurs numéros
- **Demande :** « 00-nomdelapeinture.jpg », « 01-… » se positionnent automatiquement ; le nom du tableau est repris sans le numéro.
- **Avant :** les images étaient accrochées dans l'ordre transmis par l'ordinateur, le numéro restait dans le titre, et l'ordre se perdait dès qu'il y avait plus de tableaux que d'emplacements.
- **Maintenant :** à partir de deux fichiers numérotés ajoutés ensemble, les tableaux suivent les numéros dans le sens de la visite : sur les emplacements libres, ou à intervalles réguliers le long des murs s'il en manque. Les tableaux déjà accrochés ne bougent pas. Une image ou une vidéo seule perd aussi son numéro dans le titre. Dates, années et « 12 roses » ne sont pas prises pour des numéros. Sans numéro, rien ne change.
- **Limites :** dans une salle ronde, une liste plus longue que les emplacements n'est pas répartie à la suite ; les vidéos ne sont pas rangées par numéro.
- **Fichiers :** `src/oeuvres/emplacements.js` (`nomNumerote`, `listeNumerotee`, `accrocherSuite`), `src/projet/projet.js`, `src/oeuvres/videos.js`, aide dans `src/page/page.html`.
- **Vérifié :** `tests/enregistrement/liste-numerotee.js` (nouveau, 9 contrôles). Suite principale et calculs réussis (78 contrôles) et 26 tests ciblés concernés par l'ajout d'images (325 contrôles) ; les autres tests ciblés n'ont pas été relancés.
- **Test corrigé au passage :** dans `tests/suite.js`, T05 (« Œuvre suivante / précédente ») faisait renvoyer l'œuvre entière, objets 3D compris, par le navigateur, qui refusait parfois ; il ne demande plus que si une œuvre est affichée.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Plan 2D : un meuble ou un cube ne sort plus de la salle
- **Avant :** dans le plan, un meuble ou un cube tiré à la souris, poussé aux flèches ou placé par ses champs X et Z traversait les murs et les piliers ; il devenait invisible en 3D.
- **Maintenant :** il glisse le long du mur ou s'arrête, comme en 3D. Une position saisie hors de la salle est refusée, avec la raison. Un objet déjà dehors (ancien fichier) peut toujours être ramené. Une forme et un meuble choisis ensemble avancent du même pas aux flèches.
- **Fichiers :** `src/mobilier/deplacer.js` (`auSol`, `deplacerAuSol`), `src/mobilier/fiche.js`, `src/plan2d/mobilier.js`, `src/plan2d/champs.js`.
- **Vérifié :** `tests/plan2d/mobilier-et-murs.js` (nouveau, 13 contrôles pour cette correction et les deux suivantes ; 9 échouent sur la version d'avant). Test complet réussi sur la version finale (78 contrôles). Les 79 tests ciblés réussis : 16 sur la version finale, les autres juste avant les deux dernières corrections (« Superposer » et « bon mur ») ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Forme de la salle changée : le mobilier suit ou s'écarte
- **Avant :** un pilier ou un mur posé sur un meuble dans le plan l'enfermait dedans ; déplacer la salle entière laissait le mobilier sur place, parfois dehors.
- **Maintenant :** l'objet recouvert va à la place libre la plus proche, avec un message ; la salle entière déplacée emmène ses meubles et ses cubes. Annuler remet tout à sa place.
- **Fichiers :** `src/plan2d/modele.js` (`pxApply`), `src/plan2d/champs.js`, `src/mobilier/chaises-tables.js` (`meublesEtSalle`).
- **Vérifié :** `tests/plan2d/mobilier-et-murs.js`. Test complet réussi sur la version finale (78 contrôles). Les 79 tests ciblés réussis : 16 sur la version finale, les autres juste avant les deux dernières corrections (« Superposer » et « bon mur ») ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Éditeur d'affiche : « Annuler » rend les proportions automatiques
- **Avant :** après un changement de hauteur, « Annuler » rendait la taille mais l'affiche gardait des proportions figées.
- **Fichier :** `src/interface/editeur-texte.js` (`restore`).
- **Vérifié :** `tests/plan2d/mobilier-et-murs.js`. Test complet réussi sur la version finale (78 contrôles). Les 79 tests ciblés réussis : 16 sur la version finale, les autres juste avant les deux dernières corrections (« Superposer » et « bon mur ») ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Salle rétrécie dans le plan : les tableaux ne se tassent plus
- **Avant :** quand un mur devenait trop court et qu'aucun emplacement libre n'existait ailleurs, les tableaux étaient répartis sans tenir compte de leur largeur : ils se chevauchaient et dépassaient du mur. Un emplacement libre mais trop étroit était aussi accepté.
- **Maintenant :** les tableaux en trop vont là où il reste réellement de la place, chacun avec son emplacement. Ceux qui tiennent sur le mur y restent.
- **Fichiers :** `src/plan2d/plan.js` (`slotSpread`), message dans `src/plan2d/modele.js`.
- **Vérifié :** `tests/plan2d/arrondis-et-murs-courts.js` (nouveau, 9 contrôles pour cette correction et la suivante ; 6 échouent sur la version d'avant), et des suites de gestes tirés au hasard dans le plan. Test complet réussi sur la version finale (78 contrôles). Les 79 tests ciblés réussis : 16 sur la version finale, les autres juste avant les deux dernières corrections (« Superposer » et « bon mur ») ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Coins arrondis au maximum : la visite n'est plus bloquée
- **Avant :** deux arrondis voisins au maximum se rejoignent ; leur point commun était compté deux fois, ce qui créait un mur de longueur nulle. Toute la salle comptait alors comme « hors des murs » : le visiteur restait bloqué au départ et le mobilier ne trouvait plus de place.
- **Maintenant :** le point n'est gardé qu'une fois. Un fichier déjà enregistré avec ce défaut s'ouvre et se visite normalement (un mur sans longueur ne barre plus rien).
- **Fichiers :** `src/plan2d/orientation.js` (`pxRoundPoly`), `src/visite/visite.js` (`inRoom`).
- **Vérifié :** `tests/plan2d/arrondis-et-murs-courts.js`. Test complet réussi sur la version finale (78 contrôles). Les 79 tests ciblés réussis : 16 sur la version finale, les autres juste avant les deux dernières corrections (« Superposer » et « bon mur ») ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Coins arrondis : tableaux et couleurs ne sautent plus d'un pilier à l'autre
- **Avant :** un arrondi ajoute des murs à une forme, mais ces murs n'étaient pas comptés. Arrondir, désarrondir, retailler ou supprimer un pilier arrondi envoyait les tableaux, les emplacements et les couleurs des piliers suivants sur ses arrondis, ou les décrochait. Ajouter un point à une forme arrondie effaçait ses arrondis ; le miroir les laissait du mauvais côté.
- **Maintenant :** chaque forme garde son vrai nombre de murs. Tout ce qui est accroché ou coloré reste en place, sur cette forme et sur les autres. Un pan d'arrondi prend l'aspect du côté qui le précède.
- **Fichiers :** `src/plan2d/modele.js` (`NUMEROS`, `contourForme`, `numeroterForme`, `addVertex`, `delVertex`, `pxFlip`), `src/plan2d/plan.js` (`pxN`), `src/plan2d/orientation.js` (`pxRoundPoly`).
- **Vérifié :** `tests/plan2d/arrondis-et-numeros.js` (nouveau, 11 contrôles ; la version d'avant échoue dès le premier arrondi), et des suites de gestes tirés au hasard. Test complet réussi sur la version finale (78 contrôles). Les 79 tests ciblés réussis : 16 sur la version finale, les autres juste avant les deux dernières corrections (« Superposer » et « bon mur ») ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Superposer : aligner une pile n'efface plus un cadre
- **Avant :** les boutons Gauche, Centré et Droite de l'onglet « Superposer » déclenchaient aussi le réglage du cadre : le tableau choisi perdait son épaisseur de cadre (valeur illisible), et sa place sur le mur était mal calculée.
- **Maintenant :** ils ne font qu'aligner. Un fichier enregistré avec ce défaut s'ouvre : le tableau est alors sans cadre, à remettre d'un clic (l'épaisseur d'origine n'y est plus).
- **Fichier :** `src/oeuvres/fiche.js` (seuls les boutons d'épaisseur règlent le cadre).
- **Vérifié :** `tests/ecran/piles.js` (contrôle ajouté, en échec sur la version d'avant). Test complet réussi sur la version finale (78 contrôles). Les 79 tests ciblés réussis : 16 sur la version finale, les autres juste avant les deux dernières corrections (« Superposer » et « bon mur ») ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Tableau ajouté juste après un changement de salle : bon mur
- **Avant :** un tableau sans place va d'abord sur le mur regardé. Juste après la reconstruction de la salle, les murs neufs n'étaient pas encore placés dans la scène et un autre mur pouvait être désigné.
- **Fichier :** `src/oeuvres/textes.js` (`viewTarget`).
- **Vérifié :** `tests/ecran/piles.js` (contrôle ajouté, en échec sur la version d'avant ; le test regarde maintenant un mur précis avant de sortir un tableau de sa pile). Test complet réussi sur la version finale (78 contrôles). Les 79 tests ciblés réussis : 16 sur la version finale, les autres juste avant les deux dernières corrections (« Superposer » et « bon mur ») ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Test « enregistrer-fichier » : attend le message au lieu d'un délai fixe
- **Constat :** le fichier était bien réécrit, mais le message n'était pas toujours affiché après 1,5 s sur une machine chargée : échec sans défaut du logiciel. Le test attend maintenant le message (20 s au plus) ; ce qu'il exige ne change pas.
- **Fichier :** `tests/enregistrement/enregistrer-fichier.js` (5 contrôles). La page ne change pas.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — L'étiquette et la fiche d'un tableau ne restent plus affichées quand on passe à un autre
- **Signalé par l'utilisateur.** **Avant :** l'étiquette (titre, dimensions) n'était effacée qu'au prochain mouvement de souris dans la vue : elle restait avec les flèches, la visite guidée, la molette. La fiche ouverte pendant la visite guidée restait sur l'ancien tableau ; Entrée pouvait ouvrir la fiche d'un tableau déjà quitté.
- **Maintenant :** l'étiquette s'en va dès que la souris quitte la vue ou que la vue change ; ouvrir une fiche arrête la visite guidée ; aller à un autre tableau ferme la fiche.
- **Fichiers :** `src/commun/souris-3d.js` (`cacherEtiquette`), `src/visite/visite.js` (`toWork`, `showCard`).
- **Vérifié :** `tests/ecran/fiche-suit-tableau.js` (16 contrôles). Test complet réussi (78 contrôles) et 24 tests ciblés voisins réussis (277 contrôles) sur la version finale ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Té et L arrondi très étroits : plus de mur de longueur nulle
- **Avant :** plus étroites que leur épaisseur, ces deux formes avaient des côtés de longueur nulle. **Maintenant :** l'épaisseur s'adapte à la boîte, comme pour l'Angle L.
- **Fichier :** `src/plan2d/plan.js` (`shapeBase`).
- **Vérifié :** `tests/plan2d/arrondis-et-murs-courts.js` (contrôle ajouté, en échec sur la version d'avant). Test complet réussi (78 contrôles) et 24 tests ciblés voisins réussis (277 contrôles) sur la version finale ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Visite guidée : elle s'arrête quand l'exposition change
- **Avant :** la visite gardait la liste des tableaux de son départ : elle continuait avec ceux de l'ancienne exposition après une ouverture, avec un tableau supprimé, et provoquait une erreur si plus rien n'était accroché. Elle déplaçait aussi la vue en édition et derrière le plan 2D. La fiche d'un tableau de l'ancienne exposition restait affichée.
- **Maintenant :** elle s'arrête à l'ouverture d'un projet, au passage en édition et à l'entrée dans le plan ; la liste est relue à chaque étape.
- **Fichiers :** `src/visite/visite.js` (`visite`, `oublierTableau`), `src/projet/projet.js`, `src/toit/reglages.js`, `src/plan2d/champs.js`.
- **Vérifié :** `tests/ecran/visite-guidee.js` (9 contrôles, dont 7 en échec sur la version d'avant). Test complet réussi (78 contrôles) et 24 tests ciblés voisins réussis (277 contrôles) sur la version finale ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Plan 2D : Annuler retire vraiment un meuble ajouté
- **Avant :** quand seul le dernier meuble de la liste changeait, l'historique croyait à un simple déplacement : « Annuler » ne retirait pas un meuble qu'on venait d'ajouter, « Rétablir » ne supprimait pas un meuble supprimé.
- **Fichier :** `src/plan2d/champs.js` (`pxRestore` : le nombre de meubles est comparé aussi).
- **Vérifié :** `tests/plan2d/mobilier-et-murs.js` (2 contrôles ajoutés, en échec sur la version d'avant). Test complet réussi (78 contrôles) et 24 tests ciblés voisins réussis (277 contrôles) sur la version finale ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Espace « Deux salles » : plus de chaise dans la cloison
- **Avant :** une des trois chaises posées par le logiciel tombait dans le mur de séparation. **Maintenant :** elle se pose à la place libre la plus proche.
- **Fichier :** `src/mobilier/chaises-tables.js` (`meublesNouvelleSalle`).
- **Vérifié :** `tests/plan2d/mobilier-et-murs.js` (contrôle ajouté pour tous les espaces proposés, en échec sur la version d'avant). Test complet réussi (78 contrôles) et 24 tests ciblés voisins réussis (277 contrôles) sur la version finale ; 2 contrôles vidéo non vérifiables ici.
- **Annulation :** `git revert` de ce commit.

### 26/12/2026 — Autonomie : le moteur 3D est fourni avec la galerie
- **Avant :** Babylon.js et son lecteur de formes 3D étaient téléchargés sur des sites extérieurs à chaque ouverture ; sans Internet, ou si ces sites étaient bloqués, rien ne s'ouvrait. **Maintenant :** `index.html` les contient, et « Publier » les place dans le dossier `moteur/` du site, que le navigateur du visiteur garde en mémoire.
- **Inchangé :** même version (6.49.0), fichiers officiels à l'octet près ; un seul fichier à ouvrir. Les anciens sites ne servent plus que de secours, si le dossier `moteur/` a été oublié sur le site.
- **Contrepartie :** `index.html` passe de 1,3 à 6,5 Mo.
- **À savoir :** chez un hébergeur qui ne compresse pas les fichiers `.js`, le moteur pèse 5 Mo à la première visite (1,1 Mo compressé), puis reste en mémoire dans le navigateur.
- **Limite :** une forme 3D importée et compressée (Draco, KTX2) demande encore un outil de lecture au site de Babylon.js.
- **Fichiers :** `src/moteur/`, `src/build.sh`, `src/page/page.html`, `src/page/fin.html`, `src/commun/outils.js`, `src/mobilier/formes-importees.js`, `src/projet/publier.js`.
- **Tests :** `moteur-verifie` (7 contrôles au lieu de 2), `publication` (11 au lieu de 9) ; `visiteur-pannes`, `erreurs-muettes`, `format-projet` et `performances` adaptés, avec les mêmes contrôles (la limite de 1,5 Mo porte sur la galerie sans le moteur fourni). Batterie complète sur cette étape (moteur et reflets) : test complet 78/78 ; tests ciblés 1029 contrôles OK, 3 échecs dus aux tests eux-mêmes (`format-projet`, `lumiere-verrieres`, `performances`), adaptés puis relancés : tout est OK ; 2 contrôles vidéo non vérifiables ici. Chromium seulement.
- **Annulation :** `git revert` de ce commit (après celui des reflets).

### 26/12/2026 — Autonomie : l'image des reflets est fournie avec la galerie
- **Avant :** elle était demandée au site de Babylon.js à chaque ouverture. **Maintenant :** elle est écrite dans la page (`src/moteur/reflets.env`, fichier `environmentSpecular.env` du dépôt officiel BabylonJS/Assets, licence CC BY 4.0). Absente ou illisible, la salle captée sert de reflets, comme avant.
- **Mesuré :** en donnant ce même fichier à l'ancienne version, image identique au pixel près. Le fichier servi par leur site n'a pas pu être comparé : ce site n'est pas accessible depuis l'environnement de test. `index.html` : 6,9 Mo.
- **Fichiers :** `src/rendu/scene.js`, `src/page/page.html`, `src/projet/publier.js`.
- **Tests :** `reflets-reseau` et `reflets-salle` adaptés (image absente, illisible, en retard), même nombre de contrôles. `lumiere-verrieres` mesure maintenant un cube gris clair, même seuil : avec l'image des reflets, le dessus d'un cube blanc est déjà au plus clair (mêmes valeurs dans la version précédente). Batterie complète sur cette étape (moteur et reflets) : test complet 78/78 ; tests ciblés 1029 contrôles OK, 3 échecs dus aux tests eux-mêmes (`format-projet`, `lumiere-verrieres`, `performances`), adaptés puis relancés : tout est OK ; 2 contrôles vidéo non vérifiables ici. Chromium seulement.
- **Annulation :** `git revert` de ce commit.

### 27/12/2026 — Téléphone : le menu visiteur ☰ ne passe plus par-dessus le menu principal
- **Défaut :** ☰ laissé ouvert, puis « Menu » ouvert : le premier couvrait la droite du second. **Maintenant :** ouvrir le menu principal ferme ☰.
- **Fichier :** `src/interface/menu-haut.js`.
- **Tests :** `menu-haut` (25 contrôles au lieu de 24) ; le nouveau échoue sur la version d'avant. Batterie complète non relancée ; test express fait. Chromium seulement.
- **Annulation :** `git revert` de ce commit.

### 27/12/2026 — Plan 2D : l'aperçu 3D se voit de nouveau, et se règle au doigt
- **Défaut (signalé sur téléphone) :** le bouton « Aperçu 3D » était hors de l'écran sur téléphone et tablette. Une fois ouverte, la fenêtre était vide sur tous les appareils, pour deux raisons : la vue 3D était rangée derrière le plan depuis le classement des couches d'écran du 25/12 (fe6cbe6, régression) ; et en qualité haute, les effets d'image n'étaient branchés que sur la caméra du visiteur.
- **Maintenant :** « Aperçu 3D » et « Voir en 3D » restent visibles à droite du menu. L'aperçu a le même rendu que la galerie. Écran étroit : toute la largeur, en bas ; un doigt tourne, deux doigts zooment et déplacent ; boutons plus grands.
- **Pourquoi les tests ne l'avaient pas vu :** ils contrôlaient la place de la fenêtre, pas son image. `apercu-3d` compare maintenant l'image avec et sans la vue 3D.
- **Fichiers :** `src/plan2d/barre-menus.js`, `src/rendu/photo.js`, `src/styles/plan-menus.css`.
- **Tests :** `plan2d/apercu-3d` (nouveau, 20 contrôles : ordinateur, deux téléphones, tablette). Chromium seulement, pas d'appareil réel.
- **Annulation :** `git revert` de ce commit.

### 27/12/2026 — Choisir un espace : couleur des murs libre (TSL)
- **Ajouté (demandé) :** bouton « Autre couleur (TSL)… » sous les couleurs toutes faites. Il ouvre le sélecteur du plan 2D (teinte, saturation, luminosité, code Hex) : aucun nouveau sélecteur. L'espace choisi change de couleur pendant le réglage ; « Appliquer » prend la couleur en cours.
- **Corrigé au passage :** sur un écran d'ordinateur peu haut, la colonne « Votre sélection » passait sous le bas de l'écran sans pouvoir défiler. Les vignettes 3D d'une couleur abandonnée ou d'une fenêtre fermée ne sont plus calculées.
- **Au doigt :** sélecteur entier sur un écran de 360 px, champs et boutons plus grands.
- **Fichiers :** `src/salle/choisir-espace.js`, `src/styles/fenetres.css`, `src/styles/plan-panneaux.css`.
- **Tests :** `ecran/couleur-espace` (nouveau, 15 contrôles). Chromium seulement, pas d'appareil réel.
- **Annulation :** `git revert` de ce commit.

### 28/12/2026 — Liste des tableaux (petit tableur) et nouvelle fiche du visiteur
- **Ajouté (demandé) :** « Ajouter › Liste des tableaux… » (aussi dans l'onglet Œuvres). Une ligne par tableau : image, ordre, nom et date, technique et lieu, description, prix, lien. Arial 14, colonnes centrées, description justifiée dont la ligne grandit avec le texte. « + » ajoute une ligne : elle attend son image, puis le tableau s'accroche. « Enregistrer » écrit une feuille Excel que « Importer (Excel) » relit à l'identique.
- **Pas de données en double :** les cellules lisent et écrivent les œuvres elles-mêmes ; la galerie suit à chaque lettre. Seules les lignes sans image sont à part (`S.lignes`) : gardées dans le projet, jamais publiées.
- **Fiche du visiteur changée (demandé, selon l'image d'exemple) :** titre en gras et année, technique, dimensions et lieu, description justifiée, prix. Boutons « Voir sur le site » et « Demander des informations », en quatre langues.
- **Changements à connaître :** un prix s'écrit toujours avec deux décimales (« 550,00 € » ; avant « 550 € » : test `fiches-excel` adapté) ; « 65 x 50 cm » écrit dans la technique (hauteur x largeur) donne sa taille au tableau, si l'image a ces proportions à 8 % près ; une ligne Excel sans tableau à son numéro n'est plus ignorée, elle attend son image.
- **Demande d'information, limites :** le bouton ouvre la messagerie du visiteur, message déjà rempli ; rien n'est envoyé sans lui, et rien ne s'ouvre sur un appareil sans messagerie. L'adresse est donc aussi écrite sous le bouton. Elle se règle dans l'onglet Expo ; valeur de départ : `<meta name="g3d-contact">` de la page, vide dans le dépôt.
- **Au passage :** l'enregistrement d'un fichier (dossier publié, liste) n'a plus qu'une fonction, `enregistrerFichier` ; sur téléphone, la fiche du visiteur n'est plus décalée de 8 px vers la droite.
- **Fichiers :** `src/oeuvres/liste-oeuvres.js` (nouveau), `src/oeuvres/fiches-excel.js`, `src/oeuvres/fiche.js`, `src/visite/visite.js`, `src/projet/` (projet, format, publier, enregistrer-sous), `src/mobilier/chaises-tables.js` (remplissage du champ E-mail), page, styles, `build.sh` (un nom de plus).
- **Tests :** `ecran/liste-oeuvres` (nouveau, 24 contrôles, ordinateur et téléphone simulé) ; `publication` (12 contrôles au lieu de 11) ; feuille ouverte aussi avec LibreOffice et openpyxl. Pas essayé dans Excel ni sur un appareil réel.
- **Annulation :** `git revert` de ce commit.

### 28/12/2026 — Plan 2D : même espace à gauche et à droite
- **Ajouté (demandé) :** un tableau choisi dans le plan se place à égale distance de ses voisins de gauche et de droite. Bouton « Même espace » dans la barre du haut (seul endroit visible sur téléphone), dans l'onglet Emplacements et dans le menu Galerie › Emplacements des tableaux. Plusieurs tableaux choisis : le même espace entre tous.
- **Règle :** le vide est mesuré de cadre à cadre, pas de centre à centre ; une pile ou une fenêtre compte comme un voisin ; sans voisin d'un côté, c'est le bout du mur ; un tableau accroché au-dessus ou au-dessous ne compte pas. Les voisins ne bougent pas.
- **Aimant :** en glissant un tableau (« Magnétisme » actif), il s'arrête à la position où les deux espaces sont égaux ; les cotes passent alors au vert. Les cotes vont maintenant de cadre à cadre (avant : de centre à centre).
- **Défaut corrigé au passage :** de petits tableaux à moins de 90 cm l'un de l'autre étaient confondus ; glisser l'un emportait ses voisins. Une œuvre appartient désormais au repère le plus proche.
- **Existant vérifié :** « Espacer la sélection » (distance fixe, au moins deux emplacements) est gardé tel quel.
- **Fichiers :** `src/plan2d/` (plan, cotes, souris, mobilier, champs, panneaux, barre-menus), page, `plan-panneaux.css`.
- **Tests :** `plan2d/espacement-voisins` (nouveau, 18 contrôles, ordinateur et téléphone simulé).
- **Annulation :** `git revert` de ce commit.

### 28/12/2026 — Liste des tableaux : colonnes « Technique » et « Taille et lieu »
- **Changé (demandé) :** « Technique et lieu » devient « Technique », suivie d'une nouvelle colonne « Taille et lieu », dans la liste et dans la feuille Excel enregistrée.
- **Pas de nouveau champ :** les deux colonnes sont les deux parties du même texte (`medium`), séparées à la première taille « H x L cm ». La fiche de l'œuvre, celle du visiteur et les expositions déjà enregistrées ne changent pas. Seule une ligne sans image garde son lieu à part (`lieu`) en attendant.
- **Aides :** « 65x50 » devient « 65 x 50 cm » ; un lieu seul prend la taille du tableau ; rien d'écrit : la taille du tableau est montrée en gris, sans être inscrite ; une taille qui déformerait l'image n'est pas appliquée et un message le dit.
- **Excel :** les anciennes feuilles à une seule colonne « Technique et Lieu » sont toujours lues.
- **Fichiers :** `src/oeuvres/liste-oeuvres.js`, `src/oeuvres/fiches-excel.js`, `edition.css`.
- **Tests :** `ecran/liste-oeuvres` (32 contrôles au lieu de 24), `ecran/fiches-excel` (18 au lieu de 16).
- **Annulation :** `git revert` de ce commit.

### 28/12/2026 — Liste des tableaux : déplacer les lignes, l'exposition suit
- **Ajouté (demandé) :** chaque ligne a une poignée ; on la glisse à la souris ou au doigt (la liste défile toute seule près des bords), ou on la déplace avec les flèches du clavier. Échap annule. Changer le numéro dans la colonne Ordre fait la même chose.
- **Dans l'exposition :** les tableaux changent de place sur les murs, pas seulement de numéro. Les places restent où elles sont ; le tableau n° 3 occupe la 3e place de la visite. Si un tableau plus large n'y tient pas, ceux de son mur sont espacés à nouveau ; si la place manque vraiment, rien ne bouge, seul le numéro change, et un message le dit.
- **Limites :** un tableau d'une pile change de numéro mais reste dans sa pile ; un tableau rangé dans le catalogue n'a pas de poignée ; une ligne sans image se range parmi les lignes sans image. Le champ « N° d'ordre » de la fiche de l'œuvre garde son comportement d'avant (le numéro seul change). Feuille Excel liée : un message rappelle qu'elle garde l'ancien ordre.
- **Défaut corrigé au passage :** une espace restait après le titre d'un tableau sans année dans la fiche du visiteur (2 échecs de `fiche-suit-tableau` depuis le 28/12, trouvés par le passage complet).
- **Fichiers :** `src/oeuvres/fiche.js` (`deplacerOeuvre`), `src/oeuvres/liste-oeuvres.js`, `src/visite/visite.js`, `edition.css`.
- **Tests :** `ecran/liste-deplacer` (nouveau, 21 contrôles, souris, clavier et toucher simulé).
- **Annulation :** `git revert` de ce commit.

### 28/12/2026 — Aperçu 3D du plan : fenêtres vides
- **Changé (demandé) :** dans l'aperçu 3D du plan 2D, les fenêtres apparaissent comme des ouvertures vides : ni vitre, ni cadre, ni halo, ni tache de lumière au sol. Avant, la vitre y montrait un reflet sombre et brouillé.
- **Inchangé :** la galerie elle-même (« Voir en 3D », visite, publication) garde ses fenêtres vitrées.
- **Comment :** ces éléments sont listés dans `GE.VIT` à la construction de la salle, puis masqués pendant le dessin de l'aperçu seulement, par le mécanisme qui masquait déjà le toit.
- **Fichiers :** `src/salle/murs-sol.js`, `src/plan2d/barre-menus.js`.
- **Tests :** `plan2d/apercu-3d` (25 contrôles, dont 4 nouveaux : ordinateur, téléphones et tablette simulés).
- **Annulation :** `git revert` de ce commit.

### 28/12/2026 — Onglet Œuvres : bouton « Importer les fiches (Excel)… » retiré
- **Retiré (demandé) :** ce bouton, sous « Ajouter des images ». L'import reste dans « Liste des tableaux… », bouton « Importer (Excel)… » : même fonction, mêmes règles.
- **Gardé :** la ligne « Feuille liée » (Recharger, délier) apparaît toujours dans l'onglet Œuvres quand une feuille est liée.
- **Fichiers :** `src/oeuvres/fiches-excel.js`, `src/oeuvres/liste-oeuvres.js`.
- **Tests :** `ecran/fiches-excel` (18 contrôles) : l'import passe par la liste ; le premier contrôle vérifie maintenant l'absence du bouton.
- **Annulation :** `git revert` de ce commit.

### 28/12/2026 — Nom des fichiers : titre, année, taille et lieu rangés à l'ajout des images
- **Ajouté (demandé) :** « 01 NOM, 2026 65x55cm.jpg » donne le n° 1, le titre NOM, l'année 2026 et la taille 65 x 55 cm ; le tableau prend cette taille. Un lieu peut suivre après une virgule. Consignes « Comment nommer mes images ? » dans l'onglet Œuvres et dans la liste des tableaux.
- **Aussi compris :** « 03-ÉTÉ-100x70cm-2026 », « _ » à la place des espaces, année ou taille seule, « (1) » des copies. Hauteur x largeur ; écrit dans l'autre sens, l'image permet de remettre la taille à l'endroit.
- **Numéros :** « 10 NOM » (sans tiret) est lu comme un numéro si le lot contient « 01 NOM », ou si le nom donne l'année et la taille. « 12 roses » reste un titre.
- **Garde-fous :** taille qui ne va pas avec l'image (écart de plus de 8 %) ou trop haute pour la salle : inscrite, mais le tableau garde sa taille de départ, et un message le nomme. « IMG_2019 » n'est pas une année. Une ligne préparée dans la liste garde la priorité. Sans année ni taille, rien ne change.
- **Limite :** image presque carrée écrite largeur x hauteur : le sens ne peut pas être deviné, la première valeur est la hauteur.
- **Fichiers :** `src/oeuvres/emplacements.js` (`nomNumerote`, `infosNom`, `appliquerNom`), `liste-oeuvres.js`, `videos.js`, `src/projet/projet.js`, `src/page/page.html`, `src/styles/edition.css`.
- **Tests :** nouveau `enregistrement/noms-fichiers` (27 contrôles).
- **Annulation :** `git revert` de ce commit.

### 29/12/2026 — Galerie posée dans une page de site, sur téléphone : boutons aux bords du cadre, menu plus petit
- **Corrigé (signalé avec image, iPhone) :** le bouton ☰ était à 68 px du haut : il gardait la place d'une barre de titre masquée dans une page de site. Il est à 12 px, et la liste des œuvres et l'aide aussi.
- **Corrigé :** les boutons du bas étaient à 34 px du bord : l'iPhone annonce la réserve de sa barre du bas même à un cadre placé au milieu d'une page. Ils sont à 12 px. Ouverte seule, la galerie garde cette réserve (variable `--bas`, `src/styles/base.css`).
- **Changé (demandé) :** sur téléphone, bouton ☰ de 40 px (44 avant), boutons du menu déplié de 40 px (48 avant), icônes de 20 px (24 avant).
- **Fichiers :** `src/styles/base.css`, `fenetres.css`, `visiteur.css`, `icones.css`.
- **Tests :** nouveau `ecran/visiteur-cadre` (9 contrôles), en échec sur l'ancienne version. L'annonce de l'iPhone y est imitée : non essayé sur un iPhone réel.
- **Annulation :** `git revert` de ce commit.

### 29/12/2026 — « À propos » : mention bleue retirée, titre remonté
- **Retiré (demandé) :** le mot « EXPOSITION » en bleu au-dessus du titre (« About » en anglais).
- **Changé :** le titre remonte en haut de la fenêtre, à hauteur de la croix, sur téléphone et sur ordinateur.
- **Gardé :** sans titre d'exposition, la fenêtre s'intitule toujours « Exposition ».
- **Fichiers :** `src/interface/a-propos.js`, `src/styles/fenetres.css`.
- **Tests :** `ecran/visiteur-cadre` (10 contrôles, dont 1 nouveau).
- **Annulation :** `git revert` de ce commit.

### 29/12/2026 — Un clic sur un tableau ne le fait plus bouger
- **Signalé :** en cliquant un tableau pour voir sa fiche, il descend à l'écran.
- **Causes :**
  1. à chaque appui, la vue remontait les yeux de la hauteur du tableau à 1,70 m (hauteur de marche) : 227 px mesurés sur un écran de 640. Même chose avec Entrée et Échap ;
  2. le passe-partout n'était pas rattaché au tableau : le toucher faisait descendre la vue, y compris au doigt, et n'ouvrait pas la fiche ;
  3. dans l'éditeur, le moindre tremblement pendant le clic déplaçait vraiment le tableau (1,30 m → 1,20 m mesuré).
- **Corrigé :** les yeux reviennent à 1,70 m seulement quand on se déplace (glisser, clic au sol, flèches) ; le passe-partout ouvre la fiche, sauf tableau « Non sélectionnable » ; dans l'éditeur, il faut glisser de plus de 5 px à la souris, 10 au doigt.
- **Fichiers :** `src/visite/appareils.js` (`yeuxMarche`), `src/commun/souris-3d.js`, `src/oeuvres/oeuvres.js`.
- **Tests :** nouveau `ecran/tableau-immobile` (18 contrôles) : 8 échecs avant la correction, dont 2 tenaient au test lui-même (point visé), corrigés avec lui.
- **Annulation :** `git revert` de ce commit.

### 29/12/2026 — Page du site : bouton d'agrandissement ⤢ enlevé
- **Signalé (image, ordinateur) :** le bouton « Plein écran » de la page du site recouvrait le menu ☰, remonté en haut du cadre le même jour (régression).
- **Retiré (demandé) :** ce bouton, sur ordinateur et tablette comme déjà sur téléphone. « Plein écran » reste dans le menu ☰.
- **Codes d'intégration :** WordPress et Joomla ne le contiennent plus. Dans une page qui a l'ancien code, la galerie le masque ; il n'est pas nécessaire de recoller le code.
- **Limite :** la galerie ne peut le masquer que si elle est hébergée sur le même site que la page.
- **Fichiers :** `src/visite/boutons.js`, `src/projet/publier.js`.
- **Tests :** `ecran/fiche-telephone` : le contrôle « gardé sur ordinateur » devient « masqué », à la demande.
- **Annulation :** `git revert` de ce commit.

### 29/12/2026 — Boutons : le choix en cours et l'action principale en couleur
- **Demandé (image) :** dans « Publier », des couleurs sur WordPress et Joomla, et un bouton choisi qui reste en couleur (« Automatique »…).
- **Origine :** le choix était bien retenu, mais la règle générale de `boutons.css` était plus forte que celles du choix en cours, de l'action principale, des onglets et de la suppression : leurs couleurs étaient effacées dans toute l'application.
- **Correction :** les exclusions de cette règle passent par `:where()` et n'ajoutent plus de force. L'onglet ouvert, « Aimant », « Grille », « Magnétisme », « Règles », l'outil choisi du plan 2D, « Enregistrer » et « Voir en 3D » retrouvent leur bleu.
- **« Publier » :** WordPress bleu, Joomla orange, appareils bleus ; couleur pleine et coche pour le choix en cours, annoncé aussi aux lecteurs d'écran (`aria-pressed`) ; titre « Votre site fonctionne avec : ».
- **Fichiers :** `src/styles/boutons.css`, `src/styles/visiteur.css`, `src/projet/publier.js`.
- **Tests :** nouveau `ecran/boutons-actifs` (16 contrôles, ordinateur et téléphone, contraste compris) ; écrans comparés avant / après.
- **Annulation :** `git revert` de ce commit.

### 29/12/2026 — Toits : luminaires accrochés, charpentes qui portent, couleurs réglables

- **Demande :** 10 captures : néons, rails et spots qui flottent, spots dans l'ouverture du lanterneau, néons transparents sous la verrière, pièces noires sans réglage de couleur, poutres de la halle qui n'arrivent sur rien, angles de cadre mal finis, hauteur du lanterneau 0,7 m, halle gris clair.
- **Origine :** deux systèmes d'éclairage différents, qui posaient les luminaires à une hauteur fixe sans connaître la structure ; dans la halle, poteaux placés sur le rectangle englobant et non au pied des vrais murs ; dans le lanterneau et la verrière, surfaces exactement superposées et cadres posés bout à bout.
- **Modifié :**
  - `toit/plafonds-detailles.js` : une seule fonction `luminaires()` pour tous les toits. Chaque toit lui indique où il y a un plafond, une poutre, une panne ou un meneau (`supportsToit()` dans `toit/toit.js`) ; un luminaire sans support n'est pas posé. Tiges, rosaces, embouts, boîtiers opaques. `luminairesToit`, `ctLights` et `ctRails` n'existent plus ;
  - halle : portiques d'un vrai mur à l'autre, poteaux aussi dans les renfoncements, pannes et croix coupées aux murs, lanterneaux encadrés, gris clair par défaut ;
  - lanterneau : 0,7 m par défaut, relevé plein puis vitrage dans son cadre ; verrière : cadre de rive d'un seul tenant ;
  - deux pentes, une pente et voûte : profilés H, appuis boulonnés, tirants pris dans des goussets, potelets sous les poutres quand il y a un bandeau vitré ; treillis : montants d'extrémité, platines et goussets ;
  - onglet Toit : « Couleur des luminaires » vaut aussi pour les néons et les spots ; nouveau réglage « Couleur des pièces métalliques » (`S.roof.fc`).
- **Projets existants :** la hauteur et les couleurs déjà enregistrées sont gardées. Une halle dont la couleur n'avait jamais été choisie passe du noir au gris clair.
- **Limite :** sur un petit mur de renfoncement, un rail qui toucherait celui du mur voisin, ou sans aucun support, n'est pas posé.
- **Tests :** nouveau `ecran/luminaires-accroches` (16 toits × 4 éclairages) ; `ecran/lanterneau` adapté à la nouvelle hauteur.
- **Annuler :** `git revert` du commit « Toits : luminaires accrochés… ».

### 29/12/2026 — Assemblage : nom d'image coupé par le compacteur

- **Défaut :** le compacteur coupe les lignes à 400 caractères, parfois au milieu de `{{images/…}}` : l'assemblage s'arrêtait alors en disant l'image absente.
- **Corrigé :** `src/build.sh` recolle ces noms. Preuve : la version précédente des sources donne une page identique à l'octet près.

### 29/12/2026 — Ambiance & rendu photo : bouton Réinitialiser

- **Ajouté :** `rendu/ambiances.js`, `rzReset()` : rendu photo, qualité, reflets, exposition et gorges reviennent aux valeurs de départ. Sol, murs, toit et mobilier ne changent pas.
- **Tests :** nouveau `ecran/reinitialiser-rendu`.

### 29/12/2026 — Réinitialiser : retour à la version enregistrée

- **Demande :** le bouton doit revenir à la version enregistrée, et non aux valeurs de départ du logiciel.
- **Modifié :** `rzReset()` (`rendu/ambiances.js`) relit la dernière version enregistrée ou ouverte, que `projet/sauvegarde-auto.js` gardait déjà pour la pastille orange (`_autoSave.enregistre()`). Les réglages de la carte reviennent toujours. Le sol, les murs, le toit et le mobilier ajouté ne reviennent que si une ambiance les a changés depuis l'enregistrement : les autres modifications ne sont pas effacées.
- **Limites :** jamais enregistrée, l'exposition revient à son état d'ouverture ; après une reprise automatique, sans fichier connu, aux réglages de départ. Si le plan a changé depuis l'enregistrement, les murs gardent la matière de l'ambiance (leurs numéros ne correspondent plus).
- **Tests :** `ecran/reinitialiser-rendu` réécrit (5 contrôles), dont la pastille « non enregistré » qui s'éteint après le retour.

### 29/12/2026 — Fichier › Dernier projet

- **Ajouté :** sous « Ouvrir un projet… », un bouton « Dernier projet » avec son nom dessous (et dans le menu Fichier du plan 2D). Il rouvre le dernier projet enregistré ou ouvert, même après avoir fermé la page.
- **Comment :** `projet/sauvegarde-auto.js` garde une copie du projet dans la base du navigateur (`g3dDernier`), et l'ouvre par le même chemin qu'un fichier (`ouvrirFichier`) : mêmes contrôles, même question si l'exposition ouverte n'est pas enregistrée.
- **Limites :** propre à chaque appareil et navigateur ; effacer les données du site l'efface. Le fichier d'origine n'est pas relié : le premier « Enregistrer » redemande où écrire. Stockage refusé : la copie ne dure que jusqu'à la fermeture de la page.
- **Tests :** nouveau `enregistrement/dernier-projet`.

### 29/12/2026 — Toits : projecteurs allégés, même aspect

- **Défaut :** `performances/performances` en échec depuis la refonte des luminaires : 215 170 triangles par image (limite 32 000, 23 810 avant). Les anneaux de quelques millimètres d'un projecteur comptaient chacun plus de 1 000 triangles, et tous les rails formaient un seul objet, dessiné même quand on ne le regardait pas.
- **Corrigé :** dans `toit/plafonds-detailles.js`, pièces minuscules à peu de facettes, faces cachées retirées, un objet par rail. Résultat : 26 626 triangles et 227 appels de dessin (249 avant la refonte). Limite du test inchangée.
- **Vérifié à l'œil :** plafond plat, treillis, toit à deux pentes, avant et après.

<!-- Modèle d'entrée :
### JJ/MM/AAAA — Étape N.M : titre
- Modifié :
- Pourquoi :
- Tests : suite principale ../54, tests ciblés ../183, mémoire 3D (stable / écart), erreurs JS : 0
- Annulation : git revert <commit>
-->

### 30/12/2026 — Réorganisation, lot 1 : deux gros fichiers découpés
- Modifié : `plan2d/plan.js` → `plan.js` (état et formes), `plan-accrochage.js`, `plan-emplacements.js`, `plan-dessin.js`.
  `toit/plafonds-detailles.js` → `earcut.js`, `plafonds-matieres.js`, `plafonds-luminaires.js`, `plafonds-puits.js`,
  `plafonds-halle.js`, `plafonds-detailles.js` (branchement). Liste de `build.sh` mise à jour. Aucune ligne de code changée.
- Non découpés : `plan2d/barre-menus.js` et `salle/choisir-espace.js` sont chacun un seul bloc `{ … }` à variables
  partagées ; les couper demande de changer le code (à voir avec le lot 2).
- Pourquoi : des fichiers plus courts, un sujet par fichier.
- Tests : `index.html` identique à l'octet près (`cmp`) ; `unitaires-geometrie` 13, `format-seul` 11, `erreurs-muettes` 4 :
  0 échec. Autres tests non relancés (page inchangée).
- Annulation : git revert <commit>

### 30/12/2026 — Réorganisation, lot 2 : calculs de géométrie en un seul endroit
- Modifié : `commun/outils.js` (`ptIn`, `bboxOf`, `segDist`) ; doublons `dansPoly` et `inPoly` retirés ; une quinzaine de boîtes
  de contour calculées à la main remplacées par `bboxOf`. `tests/ecran/objets-souris.js` : seul le nom appelé a changé.
- Pourquoi : un calcul, une seule écriture.
- Tests : scène 3D comparée avant et après sur 16 types de toit (1837 objets identiques) ; batterie complète sur copie figée :
  test complet 54 OK, ciblés 1442 OK, 1 en échec (`moteur-verifie`, corrigé ensuite, voir ci-dessous), 2 non vérifiables ici.
- L'échec : le compactage coupait l'empreinte du lecteur de formes 3D sur deux lignes (page fonctionnelle, test en échec).
  Corrigé dans `build.sh` ; `moteur-verifie` relancé seul : 0 échec.
- Annulation : git revert <commit>
