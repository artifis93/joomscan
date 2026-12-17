# Rapport de test complet — Galerie 3D v174

Date : 17 décembre 2026. Version testée : **v174**, le fichier `index.html` de cette copie.

## Résumé

| Profil | Appareil simulé | Contrôles | Résultat |
|---|---|---|---|
| Ordinateur | écran 1366 × 820, souris | 24 | **24 OK** |
| Téléphone | Pixel 7, tactile | 12 | **12 OK** |
| Tablette | Galaxy Tab S4, tactile | 12 | **12 OK** |
| Visiteur | site publié (ZIP) servi en HTTP | 6 | **6 OK** |
| **Total** | | **54** | **54 OK, aucune erreur JavaScript** |

Le test a fait apparaître un vrai défaut. Il est corrigé dans la v174 :

- **Pastille orange « non enregistré »** : elle pouvait rester allumée après
  un enregistrement réussi, si la sauvegarde automatique écrivait au même
  moment. Elle s'éteint maintenant tout de suite.

Les autres échecs du premier passage venaient du test lui-même : délais trop
courts en rendu logiciel, bouton caché par le défilement, mauvais chemin vers
le site publié. Ils sont corrigés dans `tests/suite.js`.

## Où le test a été fait, et où il ne l'a pas été

| Système / navigateur | Testé ? |
|---|---|
| **Linux** + Chromium 158 (moteur de Chrome et d'Edge) | ✅ Oui, automatiquement |
| Téléphone et tablette Android (simulés dans Chromium) | ✅ Oui, en simulation |
| **Windows 10 / Windows 11** (Chrome, Edge, Firefox) | ❌ Non |
| **Mac** (Safari, Chrome) | ❌ Non |
| iPhone / iPad (Safari) | ❌ Non |
| Firefox (tous systèmes) | ❌ Non |

**Pourquoi** : le test tourne dans un serveur Linux dans le cloud. Il n'y a
pas de machine Windows ou Mac à disposition. Le téléchargement de Firefox et de
WebKit (le moteur de Safari) est bloqué par le réseau de ce serveur. Seul
Chromium est installé.

**Ce que cela veut dire en pratique** : Chrome et Edge utilisent le même
moteur (Chromium) sous Windows 10, Windows 11, Mac et Linux. Le
fonctionnement de la galerie (boutons, plan 2D, enregistrement, publication)
devrait donc être le même dans Chrome et Edge sur tous ces systèmes. Ce qui
peut changer d'une machine à l'autre :

- **la carte graphique et son pilote** : le test utilise un rendu 3D logiciel
  (sans carte graphique). La fluidité mesurée (1 à 2 images/s) n'a donc pas de
  sens ; sur un vrai ordinateur ou téléphone, elle sera bien meilleure ;
- **Safari (Mac, iPhone, iPad)** : WebGL et le stockage du navigateur y
  marchent un peu autrement. Sur iPhone, la sauvegarde automatique peut être
  effacée par Safari après 7 jours sans visite. Le bouton « Enregistrer » y
  télécharge un fichier au lieu d'ouvrir une fenêtre « Enregistrer sous » ;
- **Firefox** : pas de fenêtre « Enregistrer sous » non plus (téléchargement
  direct) ;
- **les polices** : le texte peut être un peu plus large ou plus étroit selon
  le système ;
- **le plein écran** : sur iPhone, Safari ne permet pas le vrai plein écran.

## Détail des contrôles

### Communs à tous les profils (T01 à T08)

| N° | Fonction | Ordinateur | Téléphone | Tablette |
|---|---|---|---|---|
| T01 | Chargement (animation, moteur 3D) | ✅ 16 s | ✅ 11 s | ✅ 31 s |
| T02 | Ajouter 6 images JPG, accrochage automatique | ✅ 6/6 | ✅ 6/6 | ✅ 6/6 |
| T03 | Titre, artiste, année | ✅ | ✅ | ✅ |
| T04 | Viser un tableau (clic ou toucher) | ✅ | ✅ | ✅ |
| T05 | Œuvre suivante / précédente | ✅ | ✅ | ✅ |
| T06 | Visite guidée (lecture / arrêt) | ✅ | ✅ | ✅ |
| T07 | Menu visiteur ☰ et aide | ✅ | ✅ | ✅ |
| T08 | Fenêtre « À propos » | ✅ | ✅ | ✅ |

Les temps de chargement sont ceux du rendu logiciel. Sur une vraie machine,
c'est nettement plus rapide.

### Téléphone et tablette (M01 à M04)

| N° | Fonction | Téléphone | Tablette |
|---|---|---|---|
| M01 | Glisser le doigt vers le haut = avancer | ✅ 1,45 m | ✅ 1,83 m |
| M02 | Glisser sur le côté = tourner | ✅ 38° | ✅ 65° |
| M03 | Anticrénelage réel (4 échantillons), filtre de netteté coupé (anti-scintillement) | ✅ | ✅ |
| M04 | Fluidité | indicatif seulement (rendu logiciel) | idem |

### Ordinateur, mode édition (E01 à E16)

| N° | Fonction | Résultat |
|---|---|---|
| E01 | Passer en édition et revenir en visite | ✅ |
| E02 | « Choisir un espace » : les 15 espaces du catalogue, un par un | ✅ 15/15, 6 œuvres à chaque fois |
| E03 | Œuvres replacées après changement d'espace | ✅ 6/6 |
| E04 | Murs : les 18 textures de la liste | ✅ 18/18 |
| E05 | Murs : « Image perso » (ouvre le choix du fichier) | ✅ |
| E06 | Toit : tous les types | ✅ 14/14 |
| E07 | Mobilier : les 6 styles de canapé | ✅ 6/6 |
| E08 | Textes, affiches et éditeur de mise en page | ✅ |
| E09 | Plan 2D : rectangle, fenêtre, renfoncement, historique, annuler | ✅ |
| E10 | Fenêtre et renfoncement bien présents en 3D | ✅ |
| E11 | Enregistrer l'exposition (.json), pastille orange éteinte | ✅ 217 Ko, 6 œuvres |
| E12 | Rouvrir le fichier : tout est identique (intégrité) | ✅ titre, 6 œuvres, 9 sièges, textes, fenêtre et formes du plan identiques |
| E13 | Sauvegarde automatique dans le navigateur | ✅ |
| E14 | Publier sur un site : ZIP (index.html + expo.json + images) | ✅ 1,15 Mo |
| E15 | Bouton plein écran | ✅ présent (le vrai plein écran ne peut pas s'activer sans écran) |
| E16 | Aucune erreur JavaScript pendant toute la session | ✅ |

### Site publié, vu par un visiteur (V01 à V05)

Le ZIP de l'étape E14 a été décompressé puis ouvert depuis un petit serveur
web, comme sur un vrai site.

| N° | Fonction | Résultat |
|---|---|---|
| T01 | Chargement | ✅ |
| V01 | Boutons d'édition cachés | ✅ |
| V02 | Titre de l'expo dans l'animation d'ouverture et l'onglet | ✅ « Expo QA » |
| V03 | Œuvres lues depuis expo.json | ✅ 6/6 |
| V04 | Pas de sauvegarde automatique ni d'éditeur | ✅ |
| V05 | Clic sur un tableau → la caméra va devant | ✅ |

## À vérifier à la main sur Mac et Windows (10 minutes)

À faire dans **Chrome** ou **Edge**, puis dans **Safari** (Mac) et **Firefox** :

1. Ouvrir `index.html`. L'animation s'affiche, puis la galerie.
2. Glisser 3 images dans la fenêtre. Elles s'accrochent aux murs.
3. Cliquer sur un tableau. La caméra se place devant.
4. Mode édition → Choisir un espace → en appliquer un autre. Les tableaux suivent.
5. Murs → Texture → « Image perso ». La fenêtre de choix de fichier s'ouvre.
6. Plan 2D : tracer un rectangle, ajouter une fenêtre (touche F), un
   renfoncement (touche R), puis Ctrl+Z (⌘+Z sur Mac).
7. « Enregistrer ». Le fichier .json est créé et la pastille orange s'éteint.
8. Recharger la page, puis rouvrir le fichier. Tout est revenu.
9. Modifier sans enregistrer, puis recharger. La fenêtre « Exposition non
   enregistrée retrouvée » apparaît.
10. « Publier sur un site ». Décompresser le ZIP sur un site et l'ouvrir.
11. Sur téléphone : avancer et tourner en glissant le doigt. Les cadres ne
    scintillent pas.

## Relancer le test automatique (Mac M5, Linux)

Le script `tests/lancer-tests.sh` fait tout en une seule commande :

1. il installe Playwright et ses trois navigateurs : Chromium (= Chrome/Edge),
   Firefox et WebKit (= le moteur de Safari) ;
2. il lance le test « ordinateur » dans les trois navigateurs ;
3. il lance les tests téléphone et tablette (simulés dans Chromium) ;
4. il ouvre le site publié comme un visiteur, dans les trois navigateurs ;
5. il écrit le bilan dans `tests/resultats/rapport.txt`.

**Sur le Mac**, il faut une fois pour toutes installer Node.js (version LTS,
sur https://nodejs.org). Ensuite, dans le Terminal :

```sh
git clone -b claude/galerie-3d-analysis-oo7q8q https://github.com/artifis93/joomscan.git
cd joomscan/galerie-3d/tests
bash lancer-tests.sh
```

La première fois, l'installation prend quelques minutes (environ 500 Mo de
navigateurs, rangés dans `~/Library/Caches/ms-playwright`). Le test complet
dure ensuite de 10 à 20 minutes. Des fenêtres ne s'ouvrent pas : les
navigateurs tournent en arrière-plan.

Options :

- `NAVS=webkit bash lancer-tests.sh` : un seul navigateur ;
- `SANS_INSTALL=1 bash lancer-tests.sh` : sauter l'installation, si elle est
  déjà faite.

Un test lancé à la main reste possible :
`NAVIGATEUR=webkit node suite.js ../index.html desktop`.
