# Ombres : fonctionnement et réglages

Valable avec « Réalisme renforcé ». Sans cette case, un projet garde ses ombres d'avant. Audit de départ, choix et mesures : `audit/AUDIT_OMBRES.md`.

## Ce qui fait chaque ombre

| Ombre | Technique | Où |
|---|---|---|
| Meuble, socle, sculpture sur le sol | Image calculée d'après la forme et la lumière la plus forte à cet endroit | `lighting/shadow-contact.ts` |
| Objet sur un autre objet ou sur un mur proche | Carte d'ombre du soleil (PCF) ; plafond fermé, le sol n'en reçoit pas | `lighting/shadow-manager.ts` |
| Jour à travers une verrière | La même carte ; le sol la reçoit | `lighting/shadow-manager.ts` |
| Cadre sur le mur | Image calculée d'après ses dimensions | `lighting/shadow-contact.ts` |
| Pied des murs | Bande dégradée | `shadows/ombres.js` |
| Creux et angles | Occlusion (SSAO), selon la qualité | `scene/photo.js` |

Tous ces fichiers sont dans `packages/render-engine/`.

## Module `render-engine/lighting/`

| Fichier | Rôle |
|---|---|
| `shadow-config.ts` | **Tous les réglages**, en mètres et en forces de 0 à 1 |
| `shadow-quality.ts` | Niveau automatique, occlusion par niveau |
| `shadow-manager.ts` | Création et réglage des cartes d'ombre ; détection d'un objet qui a bougé |
| `shadow-contact.ts` | Calcul des ombres au sol et des cadres |
| `shadow-utils.ts` | Flou |
| `index.ts` | Ce que les autres fichiers peuvent utiliser |

Ces fichiers ne connaissent ni la page ni les objets de la galerie. L'ancien code y accède par `MODULES.nom` (liste dans `apps/web/modules.ts`).
`shadows/ombres.js` fait le lien : il lit la salle et les meubles, pose les images calculées et libère celles qui ne servent plus.

## Niveaux de qualité

Réglage « Qualité » (Murs, Ambiance & rendu photo) : automatique ou choisi.

| | Économique | Élevée | Ultra |
|---|---|---|---|
| Carte du soleil, plafond fermé | 512, filtre léger | 1024, filtre moyen | 1024, filtre fin |
| Carte du soleil, verrière | 512 | 1024 | 2048 |
| Image de l'ombre au sol | 110 points | 170 points | 170 points |
| Occlusion | non | 12 échantillons, sur ordinateur | 32 échantillons |
| Choix automatique | téléphone ; tablette ancienne | tablette ; ordinateur à carte intégrée ancienne | ordinateur |

Temps d'une image de la scène d'essai, calculée sans carte graphique (à comparer entre elles seulement) : 372 ms, 577 ms, 635 ms.
La mesure « Élevée » date d'avant le retour au flou fin de l'occlusion.

## Quand les ombres sont recalculées

Quand un objet qui fait de l'ombre bouge, apparaît ou disparaît, ou quand le soleil ou la qualité change. Marcher, cliquer ou taper ne recalcule rien.

## Régler et vérifier

- Contact au pied trop fort ou trop faible : `SOL.contact.force`. Dossier trop visible : `SOL.effacement.hauteur`. Longueur : `SOL.portee`.
- Images de contrôle : `node tests/scene-ombres.js index.html dossier`. Comparer deux versions avec les mêmes vues.
- Tests : `shadow-contact.test.ts`, `shadow-quality.test.ts`, `tests/e2e/ombres.js`, `tests/e2e/ombres-niveaux.js`.

## Limites connues

- L'ombre au sol s'arrête à 1,70 m et n'est calculée que jusqu'à 2 m de haut. Elle ne monte pas sur les murs : c'est la carte du soleil qui le fait.
- Des meubles posés exactement au même endroit additionnent leurs ombres.
- Un objet en verre (opacité sous 50 %) ne fait pas d'ombre du tout ; en réalité, il assombrit très légèrement.
