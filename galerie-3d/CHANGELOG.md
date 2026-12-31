# Journal des changements — Galerie 3D

Du plus récent au plus ancien. Le détail technique de la migration est dans `MIGRATION.md`.

## 31/12/2026 — Ombres réalistes

- **« Réalisme renforcé » coché par défaut** dans une exposition neuve. Un projet enregistré sans ce réglage garde son rendu.
- **Meubles ancrés au sol** (avec « Réalisme renforcé ») : l'ombre de contact est calculée d'après la forme de chaque meuble,
  sombre au pied, douce sous un plateau. Avant : une tache ronde identique pour tous.
- **Ombre portée réparée** : elle était calculée mais invisible (marge de précision de 6 m). Douce sous un plafond ; nette sous
  une verrière, dont la structure se dessine au sol.
- **Cadres** : ombre sous le tableau et sur les côtés. Taches des projecteurs aux bords fondus.
- Lumière d'ambiance et reflet du sol réduits, car ils effaçaient les ombres. Sans la case, rien ne change.

## 31/12/2026 — Babylon.js 9.40.0 dans l'artefact

- **Nouveau** : case « Réalisme renforcé » (avec « Rendu photo »), décochée par défaut. Ombres de contact
  plus marquées dans les angles, soleil plus franc, lumière d’ambiance plus faible, reflet du sol plus visible,
  métaux et surfaces lisses qui renvoient davantage la salle (bois, textiles, murs et verres inchangés).
  Décochée, la galerie est identique à avant.
- **Moteur 3D** : passage de Babylon.js 6.49.0 à 9.40.0. Aucune fonction supprimée. La page passe
  d'environ 9,6 à 14,4 millions d'octets.
- **Tests** : deux tests adaptés à la 9.40.0 (version affichée dans le diagnostic, clic tremblé).

## Avant

L'historique des versions 175 à 190 est dans `TESTS.md` et dans l'historique git.
