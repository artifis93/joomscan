# Migration Babylon.js 6.49.0 → 9.40.0 : diagnostic et plan (30/12)

Aucun code de la galerie n'a été modifié. Les essais sont faits sur une copie.
Détails complémentaires : `AUDIT_BABYLON_9.md` (essai et images), `AUDIT_VITRES.md`, `AUDIT_TECHNIQUE.md` (21/12),
`CARTOGRAPHIE_FONCTIONS.md` (inventaire des fonctions), `MATRICE_TESTS.md`.

## 1. Version cible

9.40.0 est la version marquée « dernière stable » au registre npm. Version actuelle : 6.49.0.

## 2. État du projet (mesuré)

98 fichiers sources hors moteur, 6 844 lignes, 1,04 Mo, environ 500 fonctions de premier niveau, assemblés en un seul
fichier HTML par `src/build.sh`. Découpage par thème déjà en place : `commun`, `rendu`, `salle`, `toit`, `oeuvres`,
`mobilier`, `plan2d`, `projet`, `interface`, `visite`, `video`, `styles`, `page`. Le script assemblé garde une portée commune.

Depuis l'audit du 21/12 : plus aucune surcharge de fonction en chaîne ni bloc `catch` vide trouvés par recherche de texte.

## 3. Diagnostic par criticité

**Critique** : aucun défaut bloquant connu en 6.49.0.

**Haute**
1. Jamais essayé sur de vraies cartes graphiques ni de vrais appareils tactiles ; Firefox et WebKit une seule fois, sur une
   version ancienne. La fluidité réelle n'est pas mesurée.
2. `rendu/grandes-photos.js` écrit directement en WebGL et utilise des membres internes du moteur : non garanti d'une
   version à l'autre, et incompatible avec WebGPU.

**Moyenne**
3. Portée commune à tous les fichiers (dépendances implicites, 84 usages de `window._…`).
4. Très grands fichiers : `plan2d/barre-menus.js` (45 Ko), `salle/choisir-espace.js` (34 Ko), `salle/murs-sol.js`, `toit/toit.js`.
5. Matériaux créés à de nombreux endroits (47 `StandardMaterial`, 12 `PBRMaterial`, 35 `pbr()`). Seul le verre est centralisé.
6. Aucun profil de matériau modifiable par l'utilisateur.

**Basse**
7. 109 usages de `innerHTML` (échappement vérifié lors d'une série précédente ; à surveiller).
8. Huit lignes de plus de 1 000 caractères.

## 4. Compatibilité 9.40.0

Vérifié par `audit/outils/verifier-api.js` (à relancer à volonté) : **108 noms Babylon employés, aucun disparu** en 9.40.0 ;
2 marqués obsolètes (`SceneLoader` et `SceneLoader.LoadAssetContainerAsync`).
Limite : les propriétés posées sur les objets (`mat.alpha = …`) ne sont contrôlées que par les tests.

Changements officiels : https://doc.babylonjs.com/breaking-changes

| API ou comportement actuel | En 9.40.0 | Modification | Risque | Test |
|---|---|---|---|---|
| `SceneLoader.LoadAssetContainerAsync` (`mobilier/formes-importees.js`) | Obsolète, encore présent | Fonction `LoadAssetContainerAsync` | Faible | `formes-3d` |
| Translucidité PBR (`plantes`, `plantes-detaillees`, `objets`) | Calcul corrigé (7.51, 7.54, 8.2) : feuillages et abat-jour peuvent changer d'aspect | `legacyTranslucency` si besoin | Moyen | images + `matieres-objets` |
| Métaux rugueux PBR | Nouveau mélange de l'éclairage ambiant (7.45) | Drapeau `DEFAULT_MIX_IBL_RADIANCE_WITH_IRRADIANCE` | Moyen | images |
| `transparencyMode` (10 usages) | Toujours respecté (7.47.3) | Vérifier chaque usage | Moyen | `vitre-transparente`, fantômes d'édition, images |
| Instances fines (`thinInstanceSetBuffer`) | Tampon fixe par défaut (7.0) | Rien tant qu'il n'est pas modifié après coup | Faible | images |
| Membres internes (`grandes-photos.js`) | Tous encore présents | Revérifier le comportement | Moyen à élevé | `grandes-photos` |
| Moteur audio historique | Désactivé par défaut (7.52) | Aucun : la galerie ne l'emploie pas | Nul | `audio` |
| Moteur en ES2015 | Navigateurs très anciens exclus | Aucun pour les navigateurs actuels | Faible | `navigateurs-anciens` |
| Empreintes, adresses de secours, noms de fichiers | Liés à la version | À mettre à jour | Sûr à faire | `moteur-verifie`, `publication` |

Non concernés : décorateurs TypeScript, scènes en repère droit, CSG, WebVR, `ShaderMaterial` et shaders maison (aucun).

## 5. WebGPU

Impossible à essayer ici (le navigateur ne le démarre pas). Obstacles identifiés : `grandes-photos.js` (WebGL direct),
création du moteur asynchrone (`commun/outils.js` crée le moteur et la scène dès la première ligne), second moteur dans
`salle/choisir-espace.js`, lecture d'image asynchrone pour les exports. WebGL 2 reste donc la voie principale ; WebGPU
serait une étape séparée, après la migration, à valider sur vraie machine.

## 6. Bénéfices attendus

Aucun gain d'image ni de vitesse sans travail supplémentaire (mesuré : voir `AUDIT_BABYLON_9.md`), et la page passe de
9,2 à 13,7 Mo. Intérêt : rester sur un moteur maintenu, et pouvoir ensuite activer ombres ambiantes, lumières de surface,
WebGPU. Les deux premières demandent des fichiers du site de Babylon.js, à intégrer à la page (licence à vérifier).

## 7. Plan de migration

Chaque étape : un commit, `lancer-express.sh`, images comparées, et arrêt si un problème critique apparaît.

| Étape | Contenu | Retour arrière |
|---|---|---|
| 0 | Référence : étiquette sur le commit actuel, images de référence, mesures, bilan de la batterie | — |
| 1 | Préparation en 6.49 : version et empreintes à un seul endroit ; remplacer l'appel obsolète s'il existe en 6.49 | annuler le commit |
| 2 | Branche dédiée : moteur et lecteur 9.40.0, empreintes, adresses de secours | abandonner la branche |
| 3 | Corriger les écarts visuels (translucidité, métaux, transparence), un par un | commit par commit |
| 4 | Vérifier `grandes-photos.js` sur vraie carte graphique | idem |
| 5 | Batterie complète, Mac (Chrome, Safari, Firefox), téléphone | — |
| 6 | Fusion sur décision ; l'artefact n'est mis à jour qu'avec accord | revenir au commit précédent |
| 7+ | Séparément : profils de matériaux, qualité Ultra/Élevée/Standard, nouveaux effets, WebGPU | chacun indépendant |

Les lots 3 à 5 de la refactorisation restent en attente d'accord ; ne pas les mêler à la migration.
`MIGRATION.md` et `CHANGELOG.md` seront créés à partir de l'étape 1.

## 8. Résultats de la batterie sur la copie 9.40.0

Test complet 54/54 ; 1622 contrôles réussis, 4 en échec (tests calés sur la 6.49 : `diagnostic`, `tableau-immobile` ;
corrigés et relancés avec succès), 2 non vérifiables ici (vidéo). Détail dans `TESTS.md`.

## 8 bis. Performances mesurées (31/12)

Salle d'exemple, 1366 × 820, Chromium **sans carte graphique**, 5 mesures par version, alternées, valeurs médianes :

| | 6.49 | 9.40.0 |
|---|---|---|
| Ouverture de la page jusqu'à la galerie prête | 23,2 s | 21,1 s |
| Temps d'une image | 917 ms | 842 ms |
| Mémoire JavaScript | 54 Mo | 78 Mo |
| Maillages / matières | 73 / 28 | 73 / 28 |

Limites : les temps absolus n'ont pas de sens sur une vraie machine (rendu logiciel) ; seul l'écart entre les deux versions
est à regarder. La mémoire graphique n'est pas mesurée. À refaire sur le Mac.

## 8 ter. Comparaison visuelle 6.49 / 9.40.0 (31/12)

Les 17 meubles et plantes de base et les 20 types de toit photographiés dans les deux versions (rendu logiciel) : aucune
différence visible. L'olivier paraît différent sur une ouverture ordinaire parce que sa forme est tirée au hasard ; avec la
même graine, les deux sont identiques. Non comparés : canapés au-delà du modèle par défaut, images sur les matières, téléphone.

## 9. Non couvert

Safari, Firefox, téléphone, carte graphique réelle, WebGPU, export vidéo H.265.
