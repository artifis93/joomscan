# Développer

## Installer (une fois)

Node.js 22.18 ou plus récent, puis dans `galerie-3d/` : `npm ci`.

## Commandes

| Commande | Rôle | Durée |
|---|---|---|
| `npm run assembler` | Produit `index.html` à partir de `packages/`, `apps/web/` et `vendor/` | quelques secondes |
| `npm run verifier` | Types, règles d'écriture, contrôle de l'ancien code, tests unitaires | moins d'une minute |
| `npm run express` | Contrôle après chaque modification (navigateur) | environ 25 min |
| `npm run batterie` | Batterie complète, sur une copie figée | environ 2 h 30 |

Après l'assemblage, mettre à jour l'empreinte de `index.html` dans `LISEZMOI.md` (commande dans `CLAUDE.md`).

## Règles

- Ancien code (fichiers `.js`) : une variable se modifie dans le fichier qui la possède. Ailleurs, on appelle une fonction de ce fichier.
  `npm run lint` refuse toute nouvelle modification à distance et tout nouveau nom posé sur `window`.
- Quand une mesure s'améliore : `node outils/verifier-page.mts --noter`, et enregistrer `outils/etat-architecture.json` avec la modification.
- Nouveau code : TypeScript strict, sans `any`, avec ses tests unitaires à côté (`nom.test.ts`).
- Commentaires et messages en français.
- Règles de sauvegarde et tests ciblés par dossier : `CLAUDE.md`. Contenu des tests : `TESTS.md`.

## Vérification automatique sur GitHub

À chaque envoi qui touche `galerie-3d/`, `.github/workflows/galerie-3d.yml` lance le test express sans le test complet (`SANS_SUITE=1`) : page identique à l'assemblage, empreinte, types, règles, tests unitaires et dix séries dans Chromium. En cas d'échec, le détail est joint à l'exécution (onglet « Actions »). La batterie complète reste à lancer à la main.
