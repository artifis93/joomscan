# Phase 1 — Analyse complète (22/12/2026)

Analyse seule : **le code de la galerie n'a pas été modifié**. Version étudiée :
celle du commit `2077e52`, avec Babylon.js **6.49.0** (la version que charge la
galerie). Les audits précédents (`AUDIT_TECHNIQUE.md`, `AUDIT_BABYLON.md`)
restent valables pour la description, mais leurs mesures venaient de Babylon 9.40.

Mesures faites sans carte graphique (rendu logiciel) : les nombres d'objets, de
dessins et de textures sont fiables ; les durées ne valent qu'en comparaison.
Numéros de ligne : script principal ; ajouter 382 pour `index.html`.

## 1. Problèmes trouvés, par gravité

### Critique
Aucun trouvé.

### Élevé

| # | Problème | Preuve | Où |
|---|---|---|---|
| E1 | **Une image illisible par le disque bloque tout l'import, sans message.** La lecture n'a pas de cas d'erreur : l'attente ne finit jamais. | 3 images demandées, la 2ᵉ en échec simulé : 1 ajoutée à la liste, **0 affichée**, aucun message | `$('f').onchange` l. 1339 ; même défaut l. 750, 767, 1240, 1315 et `fileImg` l. 24 |
| E2 | **Mémoire graphique avec beaucoup de grandes photos.** Chaque œuvre garde sa texture en 3200 px, même loin ou derrière le visiteur. | 3200 × 2400 = environ **41 Mo par œuvre** (calcul) ; 40 œuvres ≈ 1,6 Go. Risque de page fermée sur téléphone : probable, **non vérifié** ici | `mkTex` l. 637, `accrocher` l. 657 |

### Moyen

| # | Problème | Preuve | Où |
|---|---|---|---|
| M1 | **Le miroir du sol redessine tout**, même hors champ | 130 objets par image ; 8 à 80 suffisent selon la vue. Essai dans la page : dessins par image réduits de **21 à 79 %**. Image identique au pixel sur 4 vues sur 6 ; les 2 autres varient déjà d'elles-mêmes, donc à départager | `rzFloor`, `rzm` l. 2318 |
| M2 | **Texture gardée après suppression d'une œuvre**, jusqu'à l'ouverture d'un autre fichier | 8 ajouts puis retraits : 64 → 72 textures | `TX` l. 637, 657 |
| M3 | **La sauvegarde automatique réécrit toute l'exposition, images comprises**, 2,5 s après chaque clic | 60 œuvres : 97 Mo de texte, **238 ms** de blocage à chaque fois | `tick` / `soon`, section 29 |
| M4 | **Nombre de dessins avec beaucoup d'œuvres** | 10 œuvres : 187 par image ; 40 : 366 ; 100 : 665 | `accrocher` |
| M5 | Fonctions trop longues | `toitDeBase` 24 900 caractères, `salle` 14 300, publication 12 000 | l. 165, 337, 2211 |
| M6 | Beaucoup de noms partagés entre toutes les parties | 625 noms globaux, 49 posés sur `window` | tout le script |

### Faible

| # | Problème | Preuve |
|---|---|---|
| F1 | Erreurs avalées en silence | 196 `catch` vides sur 327 |
| F2 | Variables calculées mais jamais utilisées | 26 |
| F3 | Petits doublons | lecture de fichier ×5, position de la souris `XY` ×5, suppression ×3 |
| F4 | Test `couleurs-barre` cassé par ma simplification 7a (il cherche `window.pxOri`, devenue une constante) ; **la galerie n'est pas touchée** | corrigé sur une copie : 15 contrôles OK |
| F5 | Le fichier d'exposition n'a pas de numéro de format | gênant pour faire évoluer le format |

## 2. Vérifié, sans problème trouvé

- **Fuites :** meubles (tous les modèles), surfaces, textes, qualité et 8 toits,
  créés puis retirés plusieurs fois : aucun objet, matériau ni texture en trop.
  Les œuvres : voir M2.
- **Perte de la carte graphique** provoquée puis rendue : l'image revient, sans erreur.
- **Redimensionnement** (3 tailles, puis plan 2D) : la scène suit.
- **Fichiers abîmés** (images illisibles, mur inexistant, meuble inconnu, réglages
  absents, plan à 2 points) : la galerie reste utilisable et rouvre un fichier normal.
- **Fonctions appelées mais absentes :** aucune.
- **Simplifications récentes, avant / après avec la 6.49.0 :** 101 états, 638 cas
  de meubles et 24 images identiques.

## 3. Tests avec Babylon 6.49.0

| Batterie | Résultat |
|---|---|
| Suite principale (ordinateur, téléphone, tablette, visiteur) | 53 contrôles sur 54 ; `T04` tablette irrégulier (voir ci-dessous) |
| 24 tests ciblés | 22 verts du premier coup ; `menu-plan` coupé par surcharge puis vert seul (28 contrôles) ; `couleurs-barre` vert après correction du test sur une copie (F4). Total : 348 contrôles |

**`T04` tablette (viser un tableau) n'est pas fiable ici.** Échecs : 2 sur 6 passages
avec la version actuelle, et 1 sur 1 avec une version d'avant les
simplifications du rendu : celles-ci ne sont donc pas en cause. Le rendu
logiciel ne donne que 0,5 image par seconde dans cette définition. Dans un des
passages réussis, la caméra s'est arrêtée avant la fin de son trajet et n'a fini
de se tourner qu'environ 10 s plus tard. Le code l'explique : un garde-fou
abandonne la rotation après 5 s et le trajet après 7 s (l. 2027-2028), trop court
à cette vitesse. L'état lors d'un échec n'a pas pu être relevé : c'est donc
l'explication **probable** de l'échec, pas une preuve. À contrôler sur une vraie
tablette.

## 4. Non vérifié ici

Firefox, Safari, téléphone réel, vraie carte graphique et vraies images par
seconde ; modèles 3D importés, comparés avant / après.

## 5. Plan proposé (phase 3), un commit annulable par ligne

| Ordre | Action | Risque | Preuve attendue |
|---|---|---|---|
| 1 | F4 : réparer le test | nul | test vert |
| 2 | E1 : une seule fonction de lecture de fichier, avec message ; règle aussi une partie de F3 | faible | nouveau test : la 2ᵉ image échoue, les autres s'affichent |
| 3 | M2 : libérer la texture d'une œuvre supprimée | faible (penser à « Annuler ») | `memoire-3d.js` complété |
| 4 | M1 : miroir limité à son champ | moyen | images identiques au pixel |
| 5 | M3 : sauvegarde automatique sans recopier les images inchangées | moyen (données) | `reprise-auto.js` et essai de coupure |
| 6 | E2 : pleine définition de près, version réduite de loin | **moyen à élevé** : touche au rendu | comparaison d'images ; **à valider par vous** |
| 7 | F1, F2, F3 puis M5, M4, M6, par petits lots | faible à moyen | batterie complète |

La phase 4 (sauvegarde) sera une étiquette Git sur la version actuelle, avant le
premier changement.

## 6. Suivi (phase 5)

Faits le 22/12/2026, détail dans `JOURNAL_MODIFICATIONS.md` : F4 (test), E1
(import), M2 (textures supprimées), M1 (miroir). Pour M1, les 2 vues qui
variaient d'elles-mêmes s'expliquent : la galerie ramenait l'inclinaison de la
caméra entre deux images. Caméra fixée, 128 vues sur 128 sont identiques.

M3 (sauvegarde automatique) fait aussi, avec essai de coupure et de navigateur tué.
E2 (grandes photos) fait le 23/12/2026, après votre accord « sans perte de qualité ».
Batterie complète ensuite : suite principale 54/54, 28 tests ciblés réussis
(404 contrôles).

Ligne 7, faite le 23/12/2026 pour F1, F2, F3 et M5 : erreurs ignorées signalées
(une vraie panne révélée et corrigée), variables inutiles et petits doublons
retirés, toit, salle et publication répartis en fonctions nommées. Batterie
complète ensuite : 54/54 et 29 tests ciblés (408 contrôles). Les autres longues
fonctions restent entières, raison au journal.

Restent M4 (nombre de dessins avec beaucoup d'œuvres) et M6 (noms partagés). M5
ajoute 23 noms globaux : c'est le prix de fonctions plus courtes tant que le
projet reste sans modules.
