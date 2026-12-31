# Passage de Babylon.js 6.49.0 à 9.40.0

Les chemins cités (`src/…`) sont ceux d'avant le rangement dans `packages/` et `vendor/`.
Le diagnostic complet et le plan sont dans `audit/AUDIT_MIGRATION.md`, l'essai préalable dans `audit/AUDIT_BABYLON_9.md`.

## Ce qui a changé

| Élément | Avant | Après |
|---|---|---|
| Moteur (`src/moteur/`) | `babylon-6.49.0.js`, `lecteur-formes-6.49.0.js` | les fichiers officiels 9.40.0 (npm `babylonjs`, `babylonjs-loaders`) |
| Import d'un objet 3D (`mobilier/formes-importees.js`) | `SceneLoader.LoadAssetContainerAsync` (déprécié) | `LoadAssetContainerAsync` avec `pluginExtension` |
| Adresses de secours et empreintes SHA-512 (`page/fin.html`) | 6.49.0 | 9.40.0 |
| Version annoncée (`commun/outils.js`, `projet/publier.js`, `page/page.html`, tests) | 6.49.0 | 9.40.0 |

## Différences de comportement observées

- **Caméra** : la 9.40 applique l'inertie selon le temps écoulé, et non plus image par image. Les distances
  et les angles obtenus sont les mêmes (mesuré : glisser 100 px, flèche pendant 1 s, à 60 et à 10 images par
  seconde). Seul un test qui figeait l'animation voyait une différence.
- **Images** : pratiquement identiques sur une salle d'exemple en rendu logiciel. La 9.x change le rendu de la
  translucidité, des métaux rugueux et de la transparence : à surveiller sur les plantes, les abat-jour et le mobilier métal.

## Revenir en arrière

Annuler le commit « Galerie : passage au moteur 3D Babylon.js 9.40.0 » (`git revert`), puis les commits
de tests qui le suivent, et reconstruire la page (`npm run assembler`).

## Non vérifié

Safari, Firefox, téléphone réel, carte graphique réelle, WebGPU, export vidéo H.265, adresse de secours unpkg
(cdnjs et jsDelivr ont été vérifiées le 31/12 : mêmes empreintes que dans la page).
WebGPU n'est pas activé : voir `audit/AUDIT_MIGRATION.md`, section 5.
