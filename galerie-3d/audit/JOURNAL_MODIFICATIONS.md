# Journal des modifications — refactorisation de la Galerie 3D

Ce journal reçoit **une entrée par sous-étape** du PLAN_REFACTORISATION.
Chaque entrée indique :

- ce qui a été modifié, et pourquoi ;
- les tests passés ;
- le commit qui permet d'annuler la sous-étape (`git revert <commit>`).

## Version de référence

| Élément | Valeur |
|---|---|
| Commit | `f52b5f2` |
| Étiquette Git | `reference-audit-v190`, **locale seulement** : le dépôt distant refuse l'envoi d'étiquettes depuis cet environnement. Le commit `f52b5f2` est bien sur la branche distante. |
| Branche | `claude/galerie-3d-analysis-oo7q8q` |
| Fichier livré | `index.html`, titre « Galerie 3D v190 (test Babylon) », SHA-256 dans LISEZMOI.md |
| Tests | Suite principale 54/54 (Chromium) ; enregistrer-fichier 5/5, menu-plan 28/28, fichier-incomplet 8/8, fichier-piege 3/3 sur cette version exacte ; les autres tests ciblés sont réussis sur les versions de la journée (voir TESTS.md) |
| Données de démonstration et configurations | `tests/expo_desktop.json`, images de test, `src/build.sh` : inchangés |

Pour revenir à cette version : `git checkout f52b5f2`. Pour poser l'étiquette sur votre Mac : `git tag reference-audit-v190 f52b5f2`.

Les 3 dernières corrections de la recherche de bugs ont été faites **avant**
la demande d'audit, puis testées et incluses dans ce commit de référence :

- Ctrl+S partout dans l'éditeur ;
- fichier d'enregistrement devenu inaccessible, maintenant signalé ;
- trous qui se chevauchent, maintenant refusés.

Elles sont décrites dans TESTS.md.

## Entrées

### 21/12/2026 — Audit et diagnostic

- **Modifications du code :** aucune.
- **Ajouté :** dossier `audit/` avec les 7 livrables.
- **Mesures faites :**
  - arbre syntaxique du script assemblé ;
  - doublons ;
  - surcharges ;
  - compteurs de ressources Babylon et d'écouteurs après des opérations
    répétées.
- **Outils de mesure :** scripts temporaires, non ajoutés au dépôt. Ils
  deviendront les tests de l'étape 0 si le plan est accepté.
- **En attente :** votre autorisation pour commencer l'étape 0.

<!-- Modèle d'entrée :
### JJ/MM/AAAA — Étape N.M : titre
- Modifié :
- Pourquoi :
- Tests : suite principale ../54, tests ciblés ../183, mémoire 3D (stable / écart), erreurs JS : 0
- Annulation : git revert <commit>
-->
