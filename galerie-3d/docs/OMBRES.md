# Ombres : fonctionnement et réglages

Valable avec « Réalisme renforcé ». Sans cette case, un projet garde ses ombres d'avant. Audit de départ, choix et mesures : `audit/AUDIT_OMBRES.md`.

## Ce qui fait chaque ombre

| Ombre | Technique | Où |
|---|---|---|
| Meuble, socle, sculpture sur le sol | Image calculée d'après la forme et les lumières proches (trois au plus, la plus forte domine) | `lighting/shadow-contact.ts` |
| Objet sur le sol, les murs et certains meubles ; jour à travers une verrière | Carte d'ombre du soleil (PCF) | `lighting/shadow-manager.ts` |
| Cadre sur le mur | Image calculée d'après ses dimensions ; cartes d'ombre des trois premiers tableaux, sauf en Économique | `lighting/shadow-contact.ts` |
| Pied des murs | Bande dégradée | `lighting/shadow-sources.ts` |
| Creux et angles | Occlusion (SSAO), selon la qualité | `effects/image.ts` |

Tous ces fichiers sont dans `packages/render-engine/`.

## Module `render-engine/lighting/`

| Fichier | Rôle |
|---|---|
| `shadow-config.ts` | **Tous les réglages**, en mètres et en forces de 0 à 1 |
| `shadow-quality.ts` | Niveau automatique, occlusion par niveau |
| `shadow-manager.ts` | Création et réglage des cartes d'ombre ; détection d'un objet qui a bougé |
| `shadow-contact.ts` | Calcul des ombres au sol et des cadres |
| `shadow-sources.ts` | D'où vient la lumière du sol (fenêtres, ouvertures, projecteurs), cadre du soleil, pied des murs |
| `shadow-planes.ts` | Images d'ombre posées sur les plans, partagées entre objets identiques, libérées |
| `shadow-rest.ts` | Cartes d'ombre figées quand rien ne bouge |
| `eclairage.ts` | Lumière ambiante et soleil : intensités selon le rendu et le toit |
| `shadow-utils.ts` | Flou |
| `index.ts` | Ce que les autres fichiers peuvent utiliser |

Ces fichiers ne connaissent ni la page ni les objets de la galerie. L'ancien code y accède par `MODULES.nom` (liste dans `apps/web/modules.ts`).
`shadows/ombres.js` fait le lien : il lit la salle et les meubles, pose les images calculées et libère celles qui ne servent plus.

## Niveaux de qualité

Réglage « Qualité » (Murs, Ambiance & rendu photo) : automatique ou choisi.

| | Économique | Élevée | Ultra |
|---|---|---|---|
| Carte du soleil | 512, filtre léger | 512, filtre fin | 512, filtre fin |
| Cartes des tableaux | non | oui | oui |
| Image de l'ombre au sol | 110 points | 170 points | 170 points |
| Occlusion | non | 12 échantillons, sur ordinateur | 32 échantillons |
| Choix automatique | téléphone ; tablette ancienne | tablette ; ordinateur à carte intégrée ancienne | ordinateur |

## Quand les ombres sont recalculées

Quand un objet qui fait de l'ombre bouge, apparaît ou disparaît, ou quand le soleil ou la qualité change. Marcher, cliquer ou taper ne recalcule rien.

## Régler et vérifier

- Force générale : `SOL.force`. Longueur : `SOL.portee` et `SOL.chute`. Flou : `SOL.lumiere`. **Montrer des images avant tout changement** : le rendu
  actuel a été choisi par l'utilisateur le 31/12/2026, contre une version à une seule direction et à contact plus sombre.
- Images de contrôle : `node tests/scene-ombres.js index.html dossier`. Comparer deux versions avec les mêmes vues.
- Tests : `shadow-contact.test.ts`, `shadow-quality.test.ts`, `tests/e2e/ombres.js`, `tests/e2e/ombres-niveaux.js`.

## Limites connues

- L'ombre au sol s'arrête à 1,70 m et n'est calculée que jusqu'à 2 m de haut. Elle ne monte pas sur les murs : c'est la carte du soleil qui le fait.
- Des meubles posés exactement au même endroit additionnent leurs ombres.
- Un objet en verre (opacité sous 50 %) ne fait pas d'ombre du tout ; en réalité, il assombrit très légèrement.
