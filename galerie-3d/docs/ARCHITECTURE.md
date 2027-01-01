# Architecture

## Aujourd'hui

132 fichiers JavaScript et les modules TypeScript et React, rangés par domaine dans `packages/`. Vite réunit les modules (`apps/web/modules.ts`) ; `outils/page.mts` les place
en tête de la page, suivis des fichiers JavaScript, qui partagent une seule portée. L'ordre de `apps/web/ordre.txt` est l'ordre d'exécution. La page livrée est un seul fichier `index.html`, moteur 3D compris, qui ne demande rien à Internet.

Les liens entre ces fichiers sont mesurés par `outils/verifier-page.mts` et notés dans `outils/etat-architecture.json` :

| Mesure | Départ de la refonte | Après l'étape 9 | But |
|---|---|---|---|
| Plus grande boucle de fichiers qui dépendent les uns des autres | 46 | 7 | 0, aux étapes 7 et 8 |
| Variables modifiées depuis un autre fichier que le leur | 46 | 0 | 0 |
| Noms posés sur `window` pour relier des fichiers | 56 | 51 | 0, pendant les simplifications |
| Appels d'un domaine vers un domaine placé au-dessus de lui | 63, comptés à partir de l'étape 5 | 0 | 0 |

L'état commun passe morceau par morceau dans `packages/core/` (étape 4). Fait : la sélection. Tous la lisent dans `CHOIX` (`CHOIX.meuble`) et ne la
changent que par `CHOIX.choisir`, `oublier` et `oublierSi`. De même pour la marche et le regard : `VISITE.but`, changés par `VISITE.changer`, `arreter` et `regarderDroit`. Le contenu : `EXPO.tableaux`, `meubles`, `cubes`, `textes`, changés par `EXPO.remplacer` et `retirer`. Le geste en cours en 3D : `EDITION`. La salle construite : `SALLE.hauteur` et `SALLE.geo` ; les étapes du toit : `TOIT`.

Le contrôle échoue si l'une de ces mesures se dégrade.

## Cible

Un monolithe modulaire : une seule application, découpée en domaines aux frontières contrôlées.

```
apps/web, apps/desktop
   └─ ui ──────────► core (commandes, événements, types)
   └─ export ──────► projects, render-engine, core
   └─ interaction ─► gallery, render-engine, core
   └─ gallery ─────► render-engine, assets, core
   └─ projects, assets, render-engine ─► platform, core
core ne dépend de rien
```


**Interface et 3D.** L'interface envoie une commande (« déplacer ce tableau »), `core` modifie l'état et émet un événement, puis
`gallery` met la scène à jour. L'interface n'a jamais d'objet Babylon.js en main, et la scène n'est jamais recréée par un changement de panneau.

```
galerie-3d/
├── apps/
│   ├── web/src/            main.tsx, app/, routes/ (éditeur, visiteur)
│   └── desktop/src-tauri/  créé à l'étape Tauri, pas avant
├── packages/
│   ├── core/           application, events, lifecycle, types
│   ├── render-engine/  engine, scene, camera, lighting, materials,
│   │                   reflections, shadows, performance
│   ├── gallery/        architecture, rooms, walls, floors, ceilings,
│   │                   openings, artworks, furniture, layout
│   ├── interaction/    navigation, selection, manipulation, controls
│   ├── ui/             components, panels, menus, dialogs, state, plan2d, styles
│   ├── assets/         textures, models, fonts, loaders, processors
│   ├── projects/       serialization, persistence, validation
│   ├── export/         site, video
│   └── platform/       hardware, storage, diagnostics
├── vendor/             Babylon.js, mp4-muxer et pdf.js officiels, avec licences
├── tests/              unit, integration, e2e, performance
├── docs/               ARCHITECTURE, MODULES, TECHNICAL_DECISIONS, MIGRATION,
│                       ROADMAP, TESTS, DEVELOPMENT
├── scripts/            sauvegarde et lanceurs
├── public/             vignettes des espaces
├── index.html          page livrée
└── package.json, tsconfig.json, vite.config.ts, eslint.config.js,
    README.md, CHANGELOG.md, .gitignore
```


Un dossier n'est créé que lorsqu'il reçoit du code.

## Ce qui ne change pas

- Babylon.js 9.40.0, fichiers officiels non modifiés.
- Une page unique, utilisable depuis le disque, dans l'artefact et sur un site, sans demande vers Internet.
- Les projets enregistrés par toutes les versions précédentes s'ouvrent (`tests/projets-anciens/`).
