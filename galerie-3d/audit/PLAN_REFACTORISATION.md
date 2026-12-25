# Plan de refactorisation — Galerie 3D

Audit fait le 21/12/2026.

**Avancement au 22/12/2026**

| Étape | État |
|---|---|
| 0 | Faite |
| 1.1, 1.3, 1.4 | Faites (simplification 1) |
| 4.3 | Faite, sans le numéro de version du format (à valider avec vous) |
| 4.4 | Faite : `saveAs` en une seule version |
| 4.5 | Faite |
| 4.7 | Faite : `buildRoof` en une seule fonction à étapes |
| 4.6 | Faite : tailles, réglages, construction, déplacement, plantes, gorges, rendu général |
| Hors plan | Plus aucune fonction empilée : compléments par `APRES`, `OUVRIR`, `TOIT`, `PXC`, `RZF`, `RZT` |
| Autres | À faire (1.2, 1.5, 1.6, 2, 3, 4.1, 4.2, 4.8, 4.9, 5 à 7) |

## Règles communes à toutes les étapes

1. **Un commit par sous-étape**, sur la branche de travail. Chaque commit
   s'annule seul avec `git revert`. La version de référence est le commit
   `f52b5f2`.
2. **Contrôle après chaque sous-étape** :
   - syntaxe du `index.html` assemblé ;
   - suite principale (54 contrôles) ;
   - tous les tests ciblés (183 contrôles) ;
   - zéro erreur JavaScript ;
   - compteurs 3D (test `memoire-3d.js`, à créer en étape 0).

   Les tests se lancent **un par un** : en parallèle, ils échouent au
   hasard.
3. **Une seule zone critique modifiée à la fois** : ouverture / sauvegarde,
   rendu 3D, plan 2D, mobilier.
4. **Aucun changement visible** : ni rendu, ni textes, ni format de
   fichier. Une exception sera proposée à part : l'ajout d'un numéro de
   version au format.
5. Chaque étape est notée dans JOURNAL_MODIFICATIONS.md : quoi, pourquoi,
   tests passés, comment annuler.
6. Firefox et WebKit ne sont pas installés ici. Un passage complet
   `bash lancer-tests.sh` sur votre Mac est recommandé aux étapes 4 et 5.

## Étape 0 — Filet de sécurité (aucun code de l'appli touché)

| Sous-étape | Contenu | Pourquoi d'abord |
|---|---|---|
| 0.1 | Étiquette Git de la version de référence | Retour arrière garanti |
| 0.2 | `tests/outils.js` : démarrage commun ; les 14 tests ciblés l'utilisent, sans changer ce qu'ils vérifient | Moins de code copié dans les tests |
| 0.3 | `tests/lancer-tout.sh` : suite principale puis tous les tests ciblés, avec un bilan unique | Ne plus oublier un test |
| 0.4 | `tests/performances/memoire-3d.js` : compteurs de maillages, matériaux, textures et écouteurs après des reconstructions répétées (mesure faite pendant l'audit : stables) | Garantir qu'aucune étape n'introduit de fuite |
| 0.5 | Tests des zones non couvertes, par risque : formes 3D importées, reprise de la sauvegarde automatique, vidéos, calque image, Pathfinder | Filet pour les étapes suivantes |
| 0.6 | Façade `window.G3D_TEST` ; les tests passent par elle au lieu des globales internes | Les renommages ne cassent plus les tests |
| 0.7 | Attentes fixes (`waitForTimeout`) remplacées par des attentes sur condition dans les tests | Moins d'échecs aléatoires |

## Étape 1 — Doublons et code mort vérifiés

Petites modifications sans risque, chacune testée seule.

| Sous-étape | Contenu | Réf. |
|---|---|---|
| 1.1 | Retirer `art` et `mul` (jamais appelées, vérifié) | DETECTION_DOUBLONS § 4 |
| 1.2 | Vérifier la section « Ancien code d'intégration » (real8 § 11) ; la retirer si le mode iframe n'en dépend pas | idem |
| 1.3 | Une seule `polyArea` (6 écritures aujourd'hui) | D1 |
| 1.4 | `inPoly` et les `inP` locaux → `ptIn` ; une seule `scan`, un seul `OFF` décalage de contour, un seul `lerp` | D2 à D5 |
| 1.5 | Une seule lecture de nombre bornée `numIn(v, min, max, défaut)` | D9 |
| 1.6 | Aides `ptrIn(canvas, e)`, `outlineChair(c)`, `part(…)` | D10 à D12 |

## Étape 2 — Noms et conventions

| Sous-étape | Contenu |
|---|---|
| 2.1 | Renommer les fonctions locales trop courtes et ambiguës (`add` ×12, `sync` ×6, `fill`, `save`, `open`…) en noms préfixés par leur module |
| 2.2 | Lever la collision `hx` (taille d'œuvre) / `hx` (couleur) |
| 2.3 | Réécrire les lignes de plus de 500 caractères en une instruction par ligne, **sans changer le code** (vérification : l'arbre syntaxique reste identique, hors espaces) |

## Étape 3 — Simplifier les fonctions trop longues

À faire une par une, avec un test de rendu avant / après (capture d'écran
comparée, plus les signatures de maillages déjà utilisées pour les toits).

| Fonction | Taille | Découpage proposé |
|---|---|---|
| `buildRoof` | 25 Ko, plus 5 surcharges | Un constructeur par type de toit (plafond, verrière, deux pentes…), avec des aides communes |
| `buildRoom` | 14 Ko | Sol, murs, chants, ouvertures, fenêtres, plinthes |
| `spDraw` | 8 Ko | Dessin des vignettes d'espace : géométrie / habillage / texte |
| `pgPlant`, `pgPot`, `pgTree` | 4 à 7 Ko | Feuillage / tronc / pot |
| `roofDetails` | 7 Ko | Par type de détail |
| `ctHalle`, `ctLights` | 3 à 7 Ko | Structure / éclairage |
| `winUI`, `openTSL`, `pxDraw` | ≈ 4 Ko chacune | Construction du panneau / événements / mise à jour |

## Étape 4 — Centraliser (cœur du travail)

Ordre choisi pour limiter les risques : du plus isolé au plus central.

| Sous-étape | Contenu | Zone critique |
|---|---|---|
| 4.1 | **Matériaux** : fusion `pbr` / `rzP`, un seul cache, règle de libération écrite. Aucune fuite mesurée aujourd'hui : le test 0.4 doit rester à zéro après la fusion | Rendu 3D |
| 4.2 | **Erreurs** : `warn(lieu, e)` unique ; revue des 208 `catch` vides (garder ceux des nettoyages, journaliser les autres) | Toutes, sans effet visible |
| 4.3 | **`loadProject`** : fusion des 5 couches en une fonction + points d'extension `projetOuvert` ; `normaliser()` unique ; numéro de version du format (à valider avec vous) | Ouverture / sauvegarde |
| 4.4 | **`saveAs` / `save`** : une seule chaîne d'enregistrement | Ouverture / sauvegarde |
| 4.5 | **Plan 2D** : fusion des surcharges de `pxDraw` (9), `pxFill` (4), `setTool` (4), `pxApply`, `pxRot`, `pxMarquee` | Plan 2D |
| 4.6 | **Mobilier** : fusion de `rzSel` (8), `RZD` (7), `buildChairs` (4), `rzPipe`, `rzCove`, `rzPlant` | Mobilier |
| 4.7 | **Toit** : fusion des 6 versions de `buildRoof` (avec l'étape 3) | Rendu 3D |
| 4.8 | **Interface** : signal `changed(…)` ; les 11 minuteries d'interface deviennent des abonnements (on garde celle de la sauvegarde automatique) | Interface |
| 4.9 | **Panneaux flottants** : une seule aide pour déplacer et fermer (Échap) les fenêtres (aperçu, Formes, aide, TSL, éditeur de texte, Espaces) | Interface |

## Étape 5 — Réorganiser les sections

Passer de `base.html` + `real5…9.js` (rangés par date) aux fichiers par
domaine décrits dans ARCHITECTURE_CIBLE § 2.

- Déplacement **pur**, fichier par fichier, sans changement de code.
- Contrôle : l'`index.html` assemblé contient exactement les mêmes
  instructions. L'ordre peut changer seulement là où les dépendances le
  permettent ; c'est vérifié par l'arbre syntaxique et par les tests.
- `build.sh` est mis à jour en même temps.

## Étape 6 — Réduire les dépendances inutiles

| Sous-étape | Contenu |
|---|---|
| 6.1 | Ramener les 46 propriétés `window.*` (passerelles entre couches) à la façade de test et aux vrais points d'entrée |
| 6.2 | Réduire les 300 déclarations globales en regroupant chaque domaine dans un objet ou un bloc |
| 6.3 | **Fait le 25/12/2026** (`src/styles/`) : les feuilles de style injectées par le script deviennent du CSS. Reste : revoir les 261 `!important` (la plupart compensent des styles injectés dans le désordre) |

## Étape 7 — Documentation technique

- En-tête de chaque fichier source : rôle, dépendances, ce qu'il expose.
- Un commentaire par fonction centrale.
- `DOCUMENTATION_TECHNIQUE.md` : modèle de données, cycle de vie des
  ressources 3D, points d'extension, comment ajouter un meuble, un espace
  ou un type de toit.
- Mise à jour de la cartographie.

## Étape 8 — Évaluer les modules ES6 (décision, pas réalisation)

Rapport à la fin des étapes 1 à 7. Il répondra à 5 questions :

- les dépendances entre fichiers sont-elles devenues acycliques ?
- reste-t-il des globales partagées ?
- le fichier doit-il toujours s'ouvrir depuis le disque (`file://`) ?
  Les modules ES6 y sont **bloqués** par les navigateurs : il faudrait
  garder l'assemblage en un seul fichier, avec un outil de regroupement.
- quel est l'effet sur le site publié ?
- quel est l'effet sur les tests ?

## Risques de régression, par probabilité

| Risque | Où | Parade |
|---|---|---|
| Ordre d'exécution des surcharges changé par la fusion | Étapes 4.3 à 4.7 | Tests existants + un test qui vérifie l'ordre des effets (ex. : ouvrir un projet → plan rouvert, état « enregistré ») |
| Tests cassés par un renommage alors que l'appli marche | Étapes 2, 4, 6 | Façade `G3D_TEST` (0.6) d'abord |
| Matériau libéré alors qu'il est encore partagé (objet noir ou rose en 3D) | Étape 4.1 | Compteurs 3D + captures d'écran comparées |
| Fichiers anciens qui ne s'ouvrent plus | Étape 4.3 | Projets de démonstration et `fichier-incomplet.js` relancés |
| Rendu visuel modifié | Étapes 3 et 4.7 | Signatures de maillages (méthode déjà utilisée : 0 différence sur 126 toits) + captures |
| Échecs aléatoires des tests confondus avec des régressions | Toutes | Attentes sur condition (0.7) ; un test qui échoue est relancé seul avant toute conclusion |
| Firefox / Safari non vérifiés ici | Toutes | Passage complet sur votre Mac aux étapes 4 et 5 |
