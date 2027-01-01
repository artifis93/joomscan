# Décisions techniques

Une ligne par choix, avec sa raison. Une décision remplacée reste ici, avec la mention de ce qui la remplace.

| N° | Décision | Raison |
|---|---|---|
| 1 | Garder Babylon.js 9.40.0, fichiers officiels non modifiés | Version choisie pour la galerie ; un changement de moteur en même temps que la refonte rendrait les écarts d'image inexplicables |
| 2 | Déplacer le code domaine par domaine, sans réécriture d'ensemble | Chaque étape reste livrable et réversible |
| 3 | Laisser l'ancien code collé dans son ordre actuel jusqu'à son remplacement | 66 fichiers utilisent un autre fichier dès leur chargement : l'ordre compte |
| 4 | `ceilings`, `furniture`, `ui/plan2d` et `export` ajoutés aux domaines demandés | Des fonctions existantes n'y avaient pas de place |
| 5 | TypeScript 6.0.3 et non 7 | `typescript-eslint` 8.79 n'accepte pas encore TypeScript 7 |
| 6 | TypeScript strict pour le nouveau code seulement | L'ancien code n'a pas de types ; des exceptions partout auraient masqué les vraies erreurs |
| 7 | L'ancien code est contrôlé d'un seul tenant (`outils/verifier-page.mts`) | Fichier par fichier, ESLint signalerait comme inconnu tout nom défini ailleurs |
| 8 | Les défauts anciens sont notés et ne peuvent que diminuer | Pas de correction massive risquée, mais aucune dégradation possible |
| 9 | esbuild 0.28.2 au lieu de 0.25.12 | Demandé par Vite 8 ; page identique à l'octet près avec les deux versions |
| 10 | Vite sert d'abord aux tests unitaires, puis devient l'assembleur à l'étape 9 | Deux assembleurs en même temps feraient deux pages à vérifier |
| 11 | React décidé à l'étape 8, après un essai sur « À propos » | Son poids et son intérêt se mesurent sur un vrai panneau |
| 12 | Le format des projets (`projects/serialization/format.ts`) est le premier ancien fichier remplacé ; l'ancien code l'appelle par `MODULES` | Il ne touche ni à la page ni à la 3D. Preuve du remplacement : 60 000 projets, dont les anciens et des versions abîmées au hasard, donnent le même texte ou le même refus |
| 13 | Les types gardent les champs inconnus d'un objet (`unknown`) | Un réglage que les types ne décrivent pas encore ne doit jamais disparaître d'un projet |
| 14 | WebGL 2 reste le moteur ; WebGPU non proposé | Essai non concluant sans vraie carte graphique (`MATERIEL.md`) : ni image ni mesure |
