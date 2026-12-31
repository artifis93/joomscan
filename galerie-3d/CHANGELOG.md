# Journal des changements — Galerie 3D

Du plus récent au plus ancien. Le détail technique de la migration est dans `MIGRATION.md`.

## Non mis à jour dans l'artefact (en cours)

L'artefact utilise encore Babylon.js 6.49.0 : il n'est mis à jour qu'après validation des images.

- **Nouveau** : case « Réalisme renforcé » (avec « Rendu photo »), décochée par défaut. Ombres de contact
  plus marquées dans les angles, soleil plus franc, lumière d’ambiance plus faible, reflet du sol plus visible,
  métaux et surfaces lisses qui renvoient davantage la salle (bois, textiles, murs et verres inchangés).
  Décochée, la galerie est identique à avant.
- **Moteur 3D** : passage de Babylon.js 6.49.0 à 9.40.0. Aucune fonction supprimée. La page passe
  d'environ 9,6 à 14,4 millions d'octets.
- **Tests** : deux tests adaptés à la 9.40.0 (version affichée dans le diagnostic, clic tremblé).

## Avant

L'historique des versions 175 à 190 est dans `TESTS.md` et dans l'historique git.
