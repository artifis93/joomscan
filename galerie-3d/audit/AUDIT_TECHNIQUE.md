# Audit technique — Galerie 3D v190

**Date :** 21/12/2026.

**Version de référence :** commit `f52b5f2`, branche
`claude/galerie-3d-analysis-oo7q8q`.

**Méthode :**

- lecture des sources ;
- analyse de l'arbre syntaxique du script assemblé (acorn) ;
- mesures dans un vrai navigateur (Playwright + Chromium, rendu logiciel
  SwiftShader).

**Aucun code n'a été modifié pour cet audit.**

Documents liés :

- CARTOGRAPHIE_FONCTIONS.md ;
- DETECTION_DOUBLONS.md ;
- MATRICE_TESTS.md ;
- PLAN_REFACTORISATION.md ;
- ARCHITECTURE_CIBLE.md ;
- JOURNAL_MODIFICATIONS.md.

## 1. Écart avec la description de départ

Le cahier des charges cite Three.js, Tailwind CSS et Lucide. **Aucune de ces
bibliothèques n'est utilisée.**

| Annoncé | Réel |
|---|---|
| Three.js | **Babylon.js 6.49**, chargé depuis 3 CDN de secours (cdnjs, jsdelivr, unpkg), empreinte contrôlée |
| Tailwind CSS | CSS écrit à la main : ≈ 33 Ko dans la page, plus 25 feuilles injectées par le script |
| Lucide | Icônes SVG écrites à la main dans le code |

Les recommandations « Three.js » du cahier des charges (renderer,
contrôleurs, géométries…) sont donc transposées à Babylon.js au § 6.

## 2. État général

| Mesure | Valeur |
|---|---|
| Fichier livré `index.html` | 1,13 Mo, généré par `src/build.sh` |
| Script principal | 1,03 Mo, 4 677 lignes |
| Sources | `base.html` (773 Ko : page + CSS + script de base), `real5.js` à `real9.js` (36, 25, 1, 247, 42 Ko), `overlay.html`, `ins_block.js` |
| Images intégrées (base64) | 3 blocs, 290 Ko |
| Fonctions nommées | 1 045, dont 751 au niveau principal |
| Déclarations globales | ≈ 320, plus 46 propriétés `window.*` |
| Fonctions remplacées par surcharge | 28 (jusqu'à 9 versions pour `pxDraw`) |
| Fonctions de plus de 2 000 caractères | 34 (la plus longue, `buildRoof`, fait 25 Ko) |
| `catch` vides | 208 ; 87 autres ne font qu'un `console.warn` |
| Minuteries permanentes (`setInterval`) | 11 |
| Feuilles de style injectées / `!important` | 25 / 261 |
| Longueur moyenne d'une ligne de `base.html` | 265 caractères ; 85 lignes des sources dépassent 500 caractères |
| Tests | Suite principale 54 contrôles + 14 tests ciblés (183 contrôles), **tous réussis** sur la version de référence (Chromium) |

**Verdict.** Le logiciel **fonctionne et il est bien testé pour un
projet de cette taille**. Aucune fuite mémoire n'a été mesurée et les
fichiers piégés sont neutralisés. Sa structure, en revanche, est celle d'un
**empilement chronologique** : 190 versions ont été ajoutées par-dessus les
précédentes, au lieu d'être intégrées dans le code existant. C'est
maintenant le premier frein à la maintenance.

## 3. Défauts structurels, par gravité

### 3.1 Surcharges en chaîne (gravité haute)

28 fonctions sont redéfinies par des couches successives
(`const _f = f; f = function () { … _f() … }`).

| Fonction | Rôle | Versions |
|---|---|---|
| `pxDraw` | dessin du plan | 9 |
| `rzSel` | sélection d'un meuble | 8 |
| `RZD` | catalogue des meubles | 7 |
| `buildRoof` | toit | 6 |
| `loadProject` | ouverture d'un projet | 5 |

Le comportement réel dépend de l'ordre de collage des fichiers. Une pile
d'erreur montre la même fonction 5 fois. Voir DETECTION_DOUBLONS § 3.

### 3.2 Code rangé par date, pas par sujet (gravité haute)

- `real8.js` contient 39 sections numérotées par version (v147 à v190).
  Elles touchent à tout : arbres, chaises, canapés, toits, plan 2D,
  sauvegarde automatique, historique, onglets…
- `base.html` mêle les mêmes sujets, en 2 530 lignes.

Un même domaine, par exemple le mobilier, est réparti entre `base.html`,
`real5`, `real6` et `real8`.

### 3.3 État global modifié de partout, interface rafraîchie par minuterie (gravité moyenne)

Les données de l'exposition (`S`, `works`, `chairs`, `blocks`, `texts`)
sont des variables globales modifiées directement depuis des centaines
d'endroits. Comme aucun signal ne dit « ceci a changé », 9 des 11
minuteries relisent l'état pour mettre l'interface à jour :

| Emplacement | Rôle | Intervalle |
|---|---|---|
| real8.js:195 | Bouton de visite guidée | 0,5 s |
| real8.js:283 | Champ Présentation | 1,5 s |
| real8.js:450 | Aperçu de la présentation | 0,8 s |
| real8.js:613 | Panneau fenêtres | 1,2 s |
| real8.js:738 | Panneau renfoncements | 1,5 s |
| real9.js:100 | Nom du document | 1,5 s |
| real9.js:196 | Coupe de l'aperçu 3D | 1 s |
| base.html:2367 | Compteur d'images et qualité adaptative | – |
| real8.js:1352 | Pleine résolution à l'arrêt | 0,3 s |

Ces minuteries ne coûtent presque rien : elles s'arrêtent quand le panneau
est caché. Mais elles masquent des oublis de mise à jour au lieu de les
corriger.

Il reste 2 minuteries justifiées : la sauvegarde automatique (real8.js:802,
toutes les 30 s) et l'affichage de débogage (base.html:2319, actif
seulement avec `?debug`).

### 3.4 Gestion des erreurs silencieuse (gravité moyenne)

208 `catch` vides et 87 `catch` qui ne font qu'un `console.warn`.

- **Bon côté** : une erreur dans un panneau ne bloque pas la galerie.
- **Mauvais côté** : des erreurs passent inaperçues. Par exemple,
  l'ouverture d'un fichier incomplet plantait au milieu du chargement, sans
  message à l'utilisateur ; corrigé aujourd'hui.

Il n'y a pas de point unique pour journaliser les erreurs.

### 3.5 Format de fichier sans version (gravité moyenne)

L'exposition enregistrée ne porte pas de numéro de version. La
compatibilité avec les anciens fichiers repose sur des valeurs par défaut
dispersées. Trois exemples :

- `S.door` est recréé dans `loadProject` ;
- `S.rects` est complété à l'ouverture du plan ;
- les œuvres et cubes incomplets sont normalisés (ajouté aujourd'hui).

### 3.6 Trois mécanismes qui pilotent la même résolution de rendu (gravité moyenne)

`eng.setHardwareScalingLevel` est piloté à trois endroits :

- base.html:2367 : baisse si moins de 28 images par seconde ;
- real8.js ≈ 780 : sur écran tactile, filtre les changements trop rapides ;
- real8.js:1352 : remet la pleine résolution à l'arrêt.

Ils fonctionnent ensemble (test `lissage-3d.js`), mais leur interaction
n'est écrite nulle part. C'est un candidat naturel à une fonction unique
« qualité adaptative ».

### 3.7 Code difficile à lire (gravité moyenne)

- Lignes de plusieurs centaines de caractères.
- Noms d'une à trois lettres : `S`, `SF`, `PX`, `TX`, `GE`, `RZD`, `PC`,
  `hx`, `col`, `cur`…
- Fonctions locales homonymes : `add` ×12, `sync` ×6.
- Commentaires de version (`/* v71 : … */`) au lieu de commentaires qui
  disent ce que fait le code.

### 3.8 Dépendances implicites (gravité basse à moyenne)

- 46 propriétés `window.*` servent de passerelles entre couches, par
  exemple `_PXH`, `_pxAct`, `_PXM` et `_winMemo`.
- 17 gardes `typeof f === 'function'` protègent des appels vers des
  fonctions qui pourraient ne pas encore exister. C'est le signe d'un
  ordre d'initialisation fragile.
- 4 attributs HTML en ligne contiennent du code (3 `onchange`, 1 `onclick`).

## 4. Doublons (résumé)

Le détail est dans DETECTION_DOUBLONS.md.

- **Peu de copier-coller exact** : ≈ 2 300 caractères, soit 0,2 %.
- **Logique réécrite plusieurs fois** :
  - aire d'un polygone : 6 fois ;
  - fabriques de matériaux : 2 ;
  - caches de matériaux : 4 ;
  - lecture de nombre bornée : 3 ;
  - coordonnées souris : 5 ;
  - code de panneau flottant : environ 6.
- **Code mort vérifié** : `art` et `mul`. Les autres morceaux connus ont
  déjà été retirés : `if(false)`, `IC0`, `dirty()`, pile `PU`, chargeurs
  d'image en triple.

## 5. Fonctions à simplifier

| Fonction | Taille | Problème |
|---|---|---|
| `buildRoof` (base.html:504) | 25 Ko + 5 surcharges | Tous les types de toit dans une fonction |
| `buildRoom` (base.html:676) | 14 Ko | Sol, murs, chants, ouvertures dans une fonction |
| `spDraw` (base.html:1145) | 8,4 Ko | Vignettes des espaces |
| `pgPlant` (real6) / `roofDetails` (real8) / `ctHalle` (real5) | 7 Ko chacune | Géométrie et matériaux mêlés |
| `sprBuild` (base.html:1284) | 5,5 Ko | Scène des vignettes |
| `winUI`, `openTSL`, `pxDraw`, `buildWorks` | ≈ 4 Ko chacune | Interface, événements et calcul mêlés |
| `m3Parse`, `m3Parse3ds` (real8) | 3,6 et 2,6 Ko | Lecteurs de formats 3D, **sans aucun test** |

## 6. Moteur 3D (Babylon.js) : ressources et performances

### 6.1 Mesures faites pendant l'audit

Exposition de test : 6 œuvres, 9 meubles, 1 texte, 2 cubes, toit à deux
pentes. Au départ : 252 maillages, 69 matériaux, 86 textures, 15 lumières.

| Opération répétée | Maillages | Matériaux | Textures | Écouteurs sur `window` |
|---|---|---|---|---|
| 10 × reconstruction complète (`rebuildAll`) | stable | stable | stable | stable (84) |
| 10 × toit, 10 × meubles, 10 × œuvres | stable | stable | stable | stable |
| 5 × ouvrir / fermer le plan 2D | stable | stable | stable | stable |
| 5 × rouvrir le projet (`loadProject`) | stable | stable | stable | stable |
| 5 × 4 changements de type de toit | −2 (normal : moins de pièces) | −1 | −1 | stable |
| 15 × créer une forme dans le plan puis annuler | +6 matériaux, +12 textures au **premier** cycle (remplissage d'un cache), puis stable | | | stable |

**Conclusion : aucune fuite mesurée** sur ces parcours. Les reconstructions
libèrent bien maillages, matériaux et textures. Les écouteurs ne se
multiplient pas.

Non mesurés :

- les œuvres vidéo (`VideoTexture`) ;
- les formes 3D importées ;
- les changements d'espace en boucle (la suite principale les parcourt
  tous une fois, sans erreur).

### 6.2 Inventaire

| Élément | Constat |
|---|---|
| Moteurs (`Engine`) | 2 : la galerie, et un moteur hors écran pour les vignettes des espaces. Celui-ci crée puis libère une scène par vignette (`scene.dispose()` vérifié). |
| Boucle de rendu | 1 seule (`eng.runRenderLoop`, base.html:2378) |
| Caméras | Visite (`UniversalCamera`), aperçu 3D du plan (`ArcRotateCamera`, créée une fois et réutilisée), caméras des vignettes |
| Post-traitement | `DefaultRenderingPipeline` (MSAA, FXAA), `SSAO2RenderingPipeline`, `MirrorTexture` (reflets du sol), `ReflectionProbe`, `ShadowGenerator` ×3 |
| Créations dans le code | 42 `StandardMaterial`, 11 `PBRMaterial`, 20 `Texture`, 25 `Mesh`, 25 `VertexData`, ≈ 80 appels `MeshBuilder` |
| Libération | 37 appels `dispose`, sous 3 formes : `dispose()`, `dispose(false, true)` (avec matériaux), `onDisposeObservable` |
| Caches | 4 caches de matériaux et textures (`rzMat`, `MC`, `PC`, `TX`) aux règles différentes |

### 6.3 Pistes d'optimisation sans perte de qualité

À mesurer avant et après sur votre machine, pas sur le rendu logiciel de
test.

1. `freezeWorldMatrix()` sur les maillages immobiles : murs, sol, toit,
   meubles hors déplacement.
2. `scene.skipPointerMovePicking = true` en mode visite : le survol n'y
   sert pas.
3. Rendu à la demande quand rien ne bouge (caméra immobile, pas de vidéo,
   pas d'animation). Gain d'énergie important sur portable et téléphone.
   À faire avec prudence : la pleine résolution à l'arrêt en dépend.
   *Précision du 21/12/2026 (AUDIT_BABYLON.md) : les cartes d'ombres sont
   déjà gelées au repos (`refreshRate = 0` après 1,5 à 2,5 s sans
   interaction). La piste porte donc sur le reste du rendu.*
4. Une seule fonction « qualité adaptative » à la place des 3 mécanismes
   (§ 3.6).

Aucune de ces pistes ne touche aux matériaux, aux lumières ni à
l'anticrénelage.

## 7. Sécurité et robustesse (déjà traitées)

Points corrigés et testés avant l'audit :

- projet piégé : HTML, police ou image contenant du code ;
- adresse du site et titre dans la page publiée ;
- fichier de projet incomplet ;
- fichier d'enregistrement devenu inaccessible ;
- Ctrl+S qui ouvrait « Enregistrer la page » du navigateur.

Points restants à vérifier :

- les **lecteurs de fichiers 3D** (`m3Parse`, `m3Parse3ds`) lisent des
  fichiers binaires fournis par l'utilisateur, sans test ;
- 82 affectations `innerHTML`. Celles qui portent des données de
  l'utilisateur passent par `esc` ou `rtClean` ; une revue systématique
  reste à faire.

## 8. État des tests (résumé)

Le détail est dans MATRICE_TESTS.md.

- **Version de référence** :
  - suite principale : 54/54 en Chromium ;
  - tests ciblés : tous réussis.
- **Non exécutés ici** : Firefox et WebKit (non installés dans cet
  environnement).
- **Faiblesses des tests** :
  - 167 attentes fixes : échecs aléatoires possibles sur machine chargée ;
  - tests « boîte blanche » liés aux noms internes : c'est le **risque
    n° 1** de la refactorisation ;
  - tests ciblés absents du script de lancement ;
  - code de démarrage recopié 14 fois.
- **Zones non couvertes** : formes 3D importées, reprise de la sauvegarde
  automatique, vidéos, calque image, Pathfinder (union, intersection),
  fauteuil tapissé, mode iframe.

## 9. Risques de régression

Voir PLAN_REFACTORISATION, dernier tableau. Les 3 principaux :

1. **Fusion des surcharges.** L'ordre des effets peut changer. Il faut
   des tests qui vérifient cet ordre.
2. **Renommages.** Ils cassent les tests sans casser l'appli. Parade : la
   façade de test d'abord.
3. **Matériaux partagés.** Un matériau libéré à tort donne un objet noir.
   Parade : les compteurs 3D et des captures d'écran comparées.

## 10. Recommandation

Consolider sans réécrire, dans l'ordre de PLAN_REFACTORISATION :

1. **Étape 0, le filet de sécurité** : tests communs, test mémoire, tests
   des zones non couvertes, façade de test.
2. **Étape 1, petits nettoyages.**
3. **Étape 4, fusion des surcharges**, une zone critique à la fois, en
   commençant par les matériaux puis `loadProject`.

La réorganisation des fichiers (étape 5) ne vient qu'ensuite : déplacer du
code avant d'avoir fusionné ses surcharges multiplierait les risques.

## 11. Audit ciblé du 25/12/2026 : styles, toit, reflets, projets

Le § 3 décrit l'état du 21/12 ; depuis, 3.1, 3.2, 3.4, 3.5 et le code dans les attributs HTML
(3.8) sont réglés.

### 11.1 Défauts confirmés, tous corrigés

| Défaut | Endroit | Preuve |
|---|---|---|
| Quatre blocs `#vm` concurrents, 79 déclarations sans effet, deux `color-scheme` | `src/page/page.html` | Comparaison des styles calculés |
| « Sans éclairage » (`#rlx`) reconstruisait le toit deux fois ; un curseur, à chaque pas | `src/toit/reglages.js` | `etat-toit.js` |
| Code dans la page pour `#rlo`, `#rrc`, `#rep`, `#rlx` | `src/page/page.html` | `etat-toit.js` |
| Couleur des rails passée d'un projet au suivant (`window._railC`) | `src/toit/toit.js` | `etat-toit.js` |
| Reflets changés en pleine visite, fichier téléchargé deux fois, sans délai limite | `src/rendu/scene.js` | `reflets-reseau.js` |
| Carte graphique interrompue : aucun message | `src/rendu/repos.js` | `reflets-reseau.js` |
| Fichier de projet sans version ; messages sans cause | `src/projet/projet.js` | `format-projet.js` |
| Page publiée polluée par l'état de l'écran et les extensions (`PRISTINE`) | `src/commun/outils.js` | `format-projet.js` |
| Menu `#vm` coupé dans une fenêtre basse | `src/page/page.html` | `menu-bas.js` |
| Bandeau d'erreur technique montré aux visiteurs | `src/page/fin.html` | `diagnostic.js` |

### 11.2 Soupçons écartés après vérification

- `#main` (`type="text/plain"`) n'est ni tronqué ni inactif : `fin.html` l'exécute.
- `URLC` ne fuit pas : c'est une `WeakMap`.
- La perte de contexte WebGL était déjà réparée par Babylon.js : image identique au pixel près.
- `#ed .tabs`, `.ptabs` et `#rtabs` sont trois composants distincts, sans règle croisée.
- Les bulles du menu `#vm` tiennent à l'écran de 360 à 1920 px de large.
- Triangulation, formes combinées et placement des tableaux : aucune erreur sur
  20 000 tirages (`unitaires-geometrie.js`).

### 11.3 Risques résiduels et points aveugles

Voir ETAT_ET_FEUILLE_DE_ROUTE, § 4 : Firefox, Safari, appareils tactiles réels, fluidité réelle,
fichier `environmentSpecular.env` exact.
