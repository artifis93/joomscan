# Détection des doublons — Galerie 3D v190

Audit fait le 21/12/2026. Aucun code n'a été modifié pour cet audit.

Méthode : analyse de l'arbre syntaxique du script principal (acorn), en
trois passes, puis lecture manuelle de chaque cas.

1. Corps de fonction identiques, à l'espace près.
2. Noms définis plusieurs fois.
3. Formules répétées (aire, point dans un polygone, normales, coordonnées
   souris).

Les numéros de ligne renvoient aux fichiers de `src/`.

## 1. Bilan chiffré

| Mesure | Valeur |
|---|---|
| Groupes de corps de fonction strictement identiques | 13 |
| Caractères de code strictement dupliqués | ≈ 2 300 (0,2 % du script) |
| Noms de fonction définis à plusieurs endroits (portées différentes) | 66 |
| Fonctions **redéfinies par-dessus** la précédente (surcharge) | 28 |
| Fonctions sans aucun appel (code mort vérifié) | 1 (`art`, + son aide `mul`) |

Les copies exactes sont rares. Le vrai problème est ailleurs.

- **Même logique réécrite autrement** : aire d'un polygone, fabriques de
  matériaux, caches de matériaux.
- **Une fonction remplacée jusqu'à 8 fois** par des couches successives
  (voir § 3).

## 2. Doublons de logique

| # | Traitement | Où (fichier:ligne) | Remarque | Priorité |
|---|---|---|---|---|
| D1 | Aire signée d’un polygone (formule du lacet) | base.html:495 (en ligne), base.html:780 `area`, base.html:1121, base.html:1671 `area`, base.html:1896 `polyArea`, real5.js:20 | 6 écritures, dont une déjà nommée `polyArea`, à réutiliser partout. Une seule fonction `polyArea(P)` suffit. | Haute |
| D2 | Point dans un polygone | base.html:369 `ptIn` (référence) ; base.html:1761 `inPoly` (simple renvoi) ; base.html:523 et real8.js:506 `inP` (renvoi local) | `inPoly` et les deux `inP` n'ajoutent rien. | Basse |
| D3 | Découpage d'un polygone par une droite (`scan`) | base.html:527 et real8.js:505 | Copie exacte de 254 caractères. | Moyenne |
| D4 | Décalage d'un contour (normales des sommets) | base.html:1147 et base.html:1298 | Copie exacte de 322 caractères (`OFF`). | Moyenne |
| D5 | Interpolation `lerp` | base.html:1162 et base.html:1299 | Copie exacte. | Basse |
| D6 | Normales de triangles calculées à la main (produit vectoriel) | base.html:714, 746, 1277 ; real5.js:17 | Babylon fournit `VertexData.ComputeNormals`. À vérifier au cas par cas : certains maillages veulent des arêtes vives. | Basse |
| D7 | Fabriques de matériaux PBR | base.html:382 `pbr(h,r,m)` et base.html:2662 `rzP(h,r,m,o)` | Même construction. `rzP` règle en plus `environmentIntensity` et accepte des options. | Haute |
| D8 | Caches de matériaux | `rzMat` (base.html), `MC` / `mat(k,f)` (real8.js:500), `PC` (base.html), `TX` (textures de murs) | 4 caches aux règles de vie différentes. Aucune fuite mesurée (AUDIT_TECHNIQUE § 6), mais un matériau partagé libéré par erreur donnerait un objet noir. | Haute |
| D9 | Lecture d'un nombre saisi (virgule acceptée, bornes) | base.html:375 `num` ; base.html:2858 `num(v,a,b,d)` (fiche des meubles) ; real8.js:168 `num(v,a,b,df)` | Les deux dernières bornent, avec un comportement légèrement différent sur la chaîne vide. | Moyenne |
| D10 | Coordonnées souris dans un canvas (`getBoundingClientRect`) | real8.js:939, 1135, 1490 (3 copies exactes de `XY` sur le plan) ; real8.js:582, 728 (2 copies sur un autre canvas) ; real9.js | 3 copies exactes plus des variantes. Une aide `ptrIn(canvas, e)` suffit. | Basse |
| D11 | Surbrillance du meuble choisi (`renderOutline`) | 3 copies exactes (base.html:2784, base.html:2858, real6.js:126) | À regrouper dans `outlineChair(c)`. | Basse |
| D12 | Fixation parent / matériau / métadonnées d'un morceau de meuble | base.html:921, 938, 946 (3 copies exactes) | Petite aide `part(m, r, mat, c, x, y, z)`. | Basse |
| D13 | Panneau « boîte de dialogue » (création, fermeture par Échap, déplacement) | base.html (Espaces), real8.js (éditeur de texte, TSL, À propos), real9.js (aide, Formes, aperçu) | Chaque panneau a son code de déplacement et de fermeture. | Moyenne |
| D14 | Interrogation périodique de l'interface (`setInterval`) | 11 minuteries (voir AUDIT_TECHNIQUE § 5) | Même motif « relire l'état toutes les N ms » au lieu d'un signal « état modifié ». | Moyenne |
| D15 | Collision de noms sans lien | `hx` = taille d'une œuvre (base.html:463) et conversion de couleur (base.html:784, real8.js) | Pas un doublon, mais un piège à la lecture. | Basse |

Doublons déjà supprimés avant cet audit (pour mémoire) :

- les 3 chargeurs d'image → `fileImg` ;
- le chargeur interne d'`optImgs` → `imgOf` ;
- la double fonction d'échappement `esc` / `esc2` ;
- l'ancienne pile d'annulation `PU`.

## 3. Surcharges successives (« monkey-patching »)

C'est le défaut structurel principal. Chaque version a ajouté son
comportement en **remplaçant** une fonction existante par une nouvelle qui
appelle l'ancienne :

```js
const _lp = loadProject;
loadProject = function () { const r = _lp.apply(this, arguments); /* … */ return r };
```

Résultat : pour savoir ce que fait `pxDraw()`, il faut lire 9 endroits,
dans l'ordre du collage.

| Fonction | Nombre de versions | Emplacements des surcharges |
|---|---|---|
| `pxDraw` (dessin du plan 2D) | 9 | base.html ×2, real8.js ×6, … |
| `rzSel` (sélection d'un meuble) | 8 | base.html, real6.js, real8.js ×5 |
| `RZD` (catalogue des meubles) | 7 | base.html, real6.js, real8.js ×4 |
| `buildRoof` (toit) | 6 | real5.js, real8.js ×4 |
| `loadProject` (ouverture d'un projet) | 5 | base.html, real8.js ×2, real9.js |
| `buildChairs`, `pxFill`, `setTool` | 4 chacune | real8.js |
| `applySurf`, `buildWorks`, `syncPanel`, `updTitle`, `rzPipe` | 3 chacune | base.html, real8.js |
| 15 autres fonctions | 2 chacune | `buildRoom`, `spDraw`, `sp3Pick`, `sp3Apply`, `moveChair`, `tour`, `renderLines`, `pxApply`, `pxRot`, `pxMarquee`, `saveAs`, `rzCove`, `rzCanvases`, `rzPlant`, `m3Parse` |

Conséquences observées :

- **Ordre d'exécution caché.** Par exemple `loadProject` : la normalisation
  (base) passe avant la reprise du plan (real9) et le marquage de la
  sauvegarde automatique (real8). Inverser deux blocs change le résultat.
- **Coût.** `pxDraw` traverse 9 fonctions à chaque image du plan 2D.
- **Débogage difficile.** Une pile d'erreur montre `loadProject` 5 fois
  (vu dans `tests/enregistrement/fichier-incomplet.js`).
- **Tests fragiles.** Les tests appellent `loadProject`, `pxDraw`, etc. par
  leur nom global.

Recommandation : fusionner chaque chaîne en **une seule fonction** avec des
étapes nommées. Une seule chaîne à la fois, testée entre chaque (voir
PLAN_REFACTORISATION, étape 4).

## 4. Code mort vérifié

| Élément | Emplacement | Vérification |
|---|---|---|
| `art(s,r,p,round)` : œuvres d'exemple générées | base.html:959 | Aucun appel dans le script. Aucun attribut `on…=` du HTML ne l'appelle, il n'y a ni `window[...]` ni `eval`, et les 14 tests ciblés ne l'utilisent pas. |
| `mul(a)` : générateur pseudo-aléatoire | base.html:958 | Utilisée seulement par `art`. |
| « Ancien code d'intégration » | real8.js, section 11 | À vérifier : le titre de la section l'annonce comme ancien. Il faut voir s'il sert encore au mode iframe (section 16). |

Le reste du code mort connu a déjà été retiré : `if(false)`, `IC0`,
`dirty()`, l'ancienne pile `PU`.

## 5. Noms définis plusieurs fois

Ces 66 noms vivent dans des **portées différentes** : ce ne sont pas des
conflits. Mais les plus courts nuisent à la lecture et à la recherche dans
le code.

| Nom | Nombre de définitions |
|---|---|
| `add` | 12 |
| `sync` | 6 |
| `poly`, `fill`, `arc`, `put`, `cur`, `walk`, `open`, `save` | 4 chacun |
| `num`, `quad`, `side`, `done`, `OFF`, `step`, `end`, `base`, `live`, `close`, `show`, `box`, `paint` | 3 chacun |

Recommandation : préfixer les fonctions locales par leur module (`pvOpen`,
`fmSave`…) lors de l'étape 2 du plan. Ce n'est pas urgent.
