# Galerie 3D — règles de travail pour toute session

Ce fichier est lu par chaque session de Claude Code qui travaille dans `galerie-3d/`.
Il résume ce qu'il faut respecter pour ne rien casser. Le détail est dans `LISEZMOI.md`,
`TESTS.md`, `docs/` (refonte en cours : `docs/ROADMAP.md`) et `audit/`.

## Langue et comptes rendus

- Répondre en français, simplement. Dire ce qui a été testé, et ce qui ne l'a pas été.
- Pour l'artefact Claude, dire « mis à jour l'artefact », jamais « publié ».
- Ne jamais annoncer qu'un test est réussi s'il n'a pas été lancé.

## Une seule session modifie la galerie à la fois

Deux sessions qui envoient en même temps des modifications sur la branche se marchent dessus :
les tests ont toujours du retard, et l'artefact aussi.
- Avant de commencer : `git fetch` puis `git merge --ff-only` de la branche, et lire les derniers commits.
- Une session qui lance la batterie complète travaille sur une copie figée (`git archive`), pas sur le dossier.
- Ne jamais forcer un envoi (`push --force`) ni réécrire l'historique. En cas de refus : `git fetch`, fusion, puis nouvel envoi.

## Construire la page

- Ne jamais modifier `index.html` à la main : modifier `packages/` ou `apps/web/`, puis `npm run assembler`.
- La page est compactée à l'assemblage (notre code et nos styles, pas le moteur). Une seule fois par machine : `npm ci` dans
  `galerie-3d/` (Vite et esbuild, versions fixées ; sans eux l'assemblage s'arrête et le dit). `G3D_LISIBLE=1 G3D_SORTIE=/chemin/page.html npm run assembler`
  donne la même page non compactée, pour déboguer.
- Vite (`vite.config.mts`) réunit le code TypeScript et React ; `outils/page.mts` le place dans la page avec le reste.
- `apps/web/ordre.txt` contient la liste des fichiers `.js` dans leur ordre d'exécution. Un fichier ajouté doit y être écrit,
  sinon l'assemblage s'arrête. Il s'arrête aussi si deux fonctions portent le même nom (tous les fichiers
  partagent la même portée), ou si des styles sont écrits dans le code (ils vont dans `packages/ui/styles/`).
- Images (textures) : dans `packages/assets/textures/`, appelées dans le code par `'{{images/nom.jpg}}'`.
  L'assemblage les écrit dans la page. Une image absente, inutilisée ou appelée deux fois arrête l'assemblage.
- Moteur 3D : dans `vendor/`, fichiers officiels de Babylon.js 9.40.0, à ne jamais modifier. L'assemblage les écrit dans la page
  à la place de `{{moteur/nom}}`. La galerie ne doit rien demander à un autre site : `tests/integration/moteur-verifie.js` le contrôle.
- Après chaque assemblage, mettre à jour l'empreinte de `index.html` dans `LISEZMOI.md` :
  ``H=$(sha256sum index.html|cut -d' ' -f1); sed -i -E "s/\`[0-9a-f]{64}\`/\`$H\`/" LISEZMOI.md``
- Un changement qui ne doit rien changer à la galerie (rangement, commentaires) doit donner une page
  identique à l'octet près : le vérifier avec `cmp` avant et après.

## Avant d'ajouter du code

- Chercher si une fonction équivalente existe déjà (`audit/CARTOGRAPHIE_FONCTIONS.md`, `grep -rn`).
- Ne pas empiler une fonction sur une autre (`const _f=f; f=function…`) : modifier la fonction d'origine.
- Tout objet 3D créé doit être libéré (`dispose()`) quand il disparaît : `tests/performance/memoire-3d.js` le vérifie.
- Une solution provisoire doit être signalée par un commentaire qui dit ses limites.

## Tester

| Quand | Quoi | Durée |
|---|---|---|
| Après chaque modification, d'abord | `npm run verifier` (types, règles, liens entre fichiers, tests unitaires) | moins d'une minute |
| Après chaque modification | `cd tests && bash lancer-express.sh` | environ 25 min ici, moins sur un Mac |
| Pour un petit changement, entre deux | `cd tests && SANS_SUITE=1 bash lancer-express.sh` | environ 5 min |
| Selon le dossier touché | `cd tests && SANS_SUITE=1 CIBLES="…" bash lancer-tout.sh` (liste ci-dessous) | quelques minutes |
| Une fois par jour, sur une copie figée | `cd tests && bash lancer-tout.sh` | environ 2 h 30 |
| Sur le Mac (Chromium, Firefox, WebKit) | `cd tests && bash lancer-tout.sh` | plus long |

Tests ciblés selon le dossier de `packages/` touché :

| Dossier | `CIBLES=` |
|---|---|
| `gallery/` architecture, walls, rooms, openings, layout | `"murs-courbes murs-suivis marche-murs linteaux plinthes unitaires-geometrie"` |
| `gallery/ceilings` | `"etat-toit raccord-toit lumiere-verrieres toits-plan"` |
| `gallery/artworks`, `assets/` | `"piles superposer-passe-partout tableaux-ecartes textes-taille video emplacements-plan depot-et-reprise fiches-excel liste-oeuvres"` |
| `gallery/furniture` | `"nouveaux-meubles fiche-meubles matieres-objets mobilier-outils formes-3d mobilier-2d mobilier-abime"` |
| `ui/plan2d`, `gallery/layout` | `"e2e-plan2d"` (tout le dossier de tests) |
| `render-engine/` | `"performance ombres realisme vitre-transparente"` (tout le dossier de tests) |
| `projects/`, `export/site`, `core/` | `"integration format-seul"` |
| `ui/` (menus, dialogs, panels, components), `interaction/` | `"menu-haut menu-bas commandes-visibles une-fiche touches glisser-3d objets-souris visiteur-langues"` |
| `ui/styles`, `apps/web` | `"menu-haut menu-bas commandes-visibles visiteur-langues"` |

- Dans un environnement sans Babylon.js installé : `BABYLON_JS=/chemin/babylon.js SANS_INSTALL=1 NAVS=chromium`.
- Les lignes « NON VÉRIFIÉ » (par exemple la vidéo, sans lecteur ici) ne sont ni réussies ni en échec : le dire.
- Un nouveau test va dans le dossier de son thème (`unit`, `e2e`, `e2e-plan2d`, `integration`, `performance`) :
  `cibles.sh` le trouve tout seul.
- Après une batterie, ajouter son bilan à `TESTS.md` : version testée, résultats, ce qui n'a pas été couvert.

## Sauvegarder

- Branche : `claude/galerie-3d-analysis-oo7q8q`. Ne pas envoyer sur une autre branche sans accord.
- Un commit par sujet, avec un message en français qui dit ce qui change pour l'utilisateur.
- Ne pas ouvrir de demande de fusion sans qu'on le demande.
- Ne jamais écrire dans le dépôt un nom de modèle d'IA, une adresse e-mail ou une donnée personnelle.

## Ne jamais faire sans accord

- Supprimer une fonction de la galerie.
- Remplacer l'architecture, changer de version de Babylon.js (9.40.0), ou modifier l'assemblage (`vite.config.mts`, `outils/page.mts`) sans prouver
  que la page reste identique.
- Toucher plusieurs domaines de `packages/` à la fois sans plan annoncé.
- Désactiver, sauter ou affaiblir un test pour qu'il passe.
