# Rapport de test complet — Galerie 3D v175

Dates : 17 décembre 2026 (Linux) et 18 décembre 2026 (Mac M5). Versions testées : v174, puis **v175** (le fichier `index.html` de cette copie).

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

## Test sur Mac M5, v175 — résultat final : 114 / 114 OK

Second passage sur le Mac M5 (macOS 27.3) le 18 décembre 2026, avec la v175 et
le test corrigé. **Aucun échec, aucune erreur JavaScript.**

| Profil | Chromium 161 (Chrome / Edge) | WebKit 27.2 (Safari) | Firefox 162 |
|---|---|---|---|
| Ordinateur (24 contrôles) | ✅ 24/24 | ✅ 24/24 | ✅ 24/24 |
| Téléphone simulé (12) | ✅ 12/12 | — | — |
| Tablette simulée (12) | ✅ 12/12 | — | — |
| Site publié, visiteur (6) | ✅ 6/6 | ✅ 6/6 | ✅ 6/6 |

Temps de chargement sur le Mac (ordinateur) : WebKit 2,7 s, Firefox 5,6 s,
Chromium 13,8 s. Le Chromium de test dessine la 3D sans la carte graphique,
d'où sa lenteur ; le vrai Chrome est bien plus rapide. Les fichiers .json
enregistrés pèsent de 217 à 382 Ko selon le navigateur, car chacun compresse
les images à sa façon ; la réouverture est identique dans les trois (E12).

## Premier passage sur Mac M5 (v174) — 18 décembre 2026

Lancé sur le Mac avec `tests/lancer-tests.sh` sur la v174 : Playwright 1.66,
Chromium 161, Firefox 162, WebKit 27.2 (le moteur de Safari).

| Profil | Navigateur | Résultat |
|---|---|---|
| Ordinateur | Chromium (Chrome / Edge) | **24/24 OK** |
| Ordinateur | WebKit (Safari) | 23/24 : un échec, défaut réel corrigé en v175 (voir plus bas) |
| Ordinateur | Firefox | non lancé : le navigateur n'a pas démarré au premier essai (voir plus bas) |
| Téléphone (simulé) | Chromium | 10/12 : deux échecs dus au test, corrigés (voir plus bas) |
| Tablette (simulée) | Chromium | **12/12 OK** |
| Visiteur (site publié) | Chromium | **6/6 OK** |
| Visiteur (site publié) | WebKit (Safari) | **6/6 OK** |
| Visiteur (site publié) | Firefox | 6/6 en fonctionnement ; une fausse erreur, due au test, corrigée |
| **Total** | | **86 OK, 4 échecs analysés ci-dessous** |

Sur le Mac, WebKit charge la galerie en 6 s environ, contre 10 à 15 s pour
Chromium dans les mêmes conditions de test.

**Analyse des échecs :**

1. **WebKit, E02 (Choisir un espace) — défaut réel, corrigé en v175.**
   L'« Espace neutre », 15e espace du catalogue, n'a pas d'image de maquette.
   La galerie la cherchait quand même (`sp/iso14.jpg`). Chrome ignore en
   silence l'image manquante, Safari signale une erreur. L'image était
   masquée proprement, donc sans gêne visible. La v175 ne la cherche plus.
2. **Téléphone, M01 et M02 (glisser le doigt) — défaut du test, corrigé.**
   Le test précédent (T08) laissait la fenêtre « À propos » ouverte. Sur
   l'écran du Pixel 7, elle couvrait l'endroit où le doigt glisse. Sur une
   page neuve, le glisser fonctionne sur le Mac : 4,08 m parcourus. Le test
   ferme maintenant tout avant de glisser.
3. **Firefox, visiteur T01 — fausse erreur, corrigée dans le test.** Pour
   fonctionner sans Internet, le test bloque les ressources en ligne de
   Babylon. Firefox signale ce blocage comme une erreur « Cross-Origin ».
   Ces messages sont maintenant ignorés.
4. **Firefox, ordinateur — navigateur non démarré.** Au tout premier lancement
   après l'installation, Firefox a quitté aussitôt (« Could not find profile
   folder »). Lancé de nouveau ensuite, il démarre normalement : c'était
   sans doute la vérification de macOS sur une application neuve.

## Où le test a été fait, et où il ne l'a pas été

| Système / navigateur | Testé ? |
|---|---|
| **Linux** + Chromium 158 (moteur de Chrome et d'Edge) | ✅ Oui, automatiquement |
| Téléphone et tablette Android (simulés dans Chromium) | ✅ Oui, en simulation |
| **Windows 10 / Windows 11** (Chrome, Edge, Firefox) | ❌ Non |
| **Mac M5** (Chromium, WebKit = Safari, Firefox) | ✅ Oui : 114/114 OK en v175 |
| Vrai Safari de macOS, iPhone / iPad | ❌ Non (WebKit en est le moteur, mais ce n'est pas exactement Safari) |
| Firefox | ✅ Mac ; ❌ Windows |

**Pourquoi** : le premier test a tourné sur un serveur Linux dans le cloud,
où seul Chromium est installé. Le second a tourné sur votre Mac M5. Aucune
machine Windows n'était disponible.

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

## Gestes à essayer sur de vrais appareils

Les tests automatiques ne remplacent pas ces essais : ni vraie carte graphique, ni vrai Safari, ni
vrai doigt. Noter pour chaque ligne : appareil, navigateur, numéro, OK ou ce qui s'est passé.
En cas de souci, « Copier le diagnostic » (menu Fichier) donne un texte à coller, sans image ni texte
de l'exposition.

Sur téléphone et tablette, ouvrir la galerie par une adresse Internet (site publié ou lien) : un
fichier `.html` reçu par message peut n'y montrer qu'un aperçu, sans la 3D.

### Téléphone et tablette (5 minutes par appareil)

| N° | Geste | Ce qui doit se passer |
|---|---|---|
| A1 | Ouvrir la galerie | La salle apparaît ; noter le nombre de secondes |
| A2 | Glisser un doigt vers le haut, puis sur le côté | On avance, puis on tourne, sans à-coups |
| A3 | Toucher un tableau éloigné | On va se placer devant, bien centré |
| A4 | Devant ce tableau, le toucher une fois, puis fermer | Sa fiche s'ouvre et se ferme |
| A5 | Toucher deux fois vite, puis écarter et pincer deux doigts | Le tableau grossit, puis revient |
| A6 | Boutons ⏮ et ⏭ en bas | Tableau précédent, tableau suivant |
| A7 | ☰ puis ▶ (visite guidée) ; l'arrêter après 3 tableaux | La visite avance seule et s'arrête |
| A8 | Marcher le long d'un mur en regardant les cadres | Les bords ne scintillent pas |
| A9 | Coucher l'appareil, puis le redresser | Tout reste visible, aucun bouton coupé |
| A10 | Passer à une autre application 1 minute, puis revenir | La galerie est toujours là |
| A11 | Crayon (mode édition) → Ajouter → « Des images… », 3 photos de l'appareil | Elles s'accrochent aux murs, dans le bon sens |
| A12 | Déplacer un tableau au doigt | Il suit le doigt et reste où on le lâche |

### Ordinateur (10 minutes, puis à refaire dans un autre navigateur : Chrome ou Edge, Safari, Firefox)

| N° | Geste | Ce qui doit se passer |
|---|---|---|
| B1 | Couper Internet, puis ouvrir `index.html` | La galerie s'ouvre quand même ; rétablir Internet ensuite |
| B2 | Glisser 3 images dans la fenêtre | Elles s'accrochent aux murs |
| B3 | Cliquer sur un tableau en mode visite | La caméra se place devant |
| B4 | Mode édition → « Choisir un espace », en appliquer un autre | Les tableaux suivent |
| B5 | Murs → Texture → « Image perso » | Le choix du fichier s'ouvre, l'image couvre le mur |
| B6 | Plan 2D : rectangle, fenêtre (F), renfoncement (R), puis Ctrl+Z (⌘+Z sur Mac) | Chaque forme apparaît, la dernière s'annule |
| B7 | Ajouter → « Une vidéo… » | Elle se lit sur le mur et s'arrête à la demande |
| B8 | « Enregistrer » | Un fichier `.json` est créé, la pastille orange s'éteint |
| B9 | Recharger la page, puis Fichier → « Ouvrir un projet… » | Tout est revenu |
| B10 | Modifier sans enregistrer, puis recharger | « Exposition non enregistrée retrouvée » apparaît |
| B11 | Fichier → « Publier sur un site… », mettre en ligne tout le ZIP avec le dossier `moteur/` | L'adresse s'ouvre sur ordinateur et sur téléphone |
| B12 | Laisser la visite guidée tourner 5 minutes | Elle reste fluide ; noter si l'appareil chauffe ou souffle |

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

**Tout lancer d'un coup** : `bash lancer-tout.sh` enchaîne le test complet
puis chaque test ciblé (dans Chromium), un à la fois, et écrit un seul bilan
dans `tests/resultats/bilan-tout.txt`. Comptez environ 1 h 30 à 2 h en
rendu 3D logiciel, moins sur le Mac. `SANS_SUITE=1 bash lancer-tout.sh`
lance seulement les tests ciblés. Un test ciblé ajouté dans un dossier est
pris en compte tout seul.

**Rangement.** Les tests ciblés sont dans cinq dossiers : `unit` (sans
navigateur, quelques secondes), `e2e`, `e2e-plan2d`, `integration` et
`performances`. Pour n'en lancer qu'une partie, par dossier ou par nom :
`CIBLES="e2e-plan2d fiche-meubles" SANS_SUITE=1 bash lancer-tout.sh`.
`exemple.json` est l'exposition d'essai (six tableaux) ouverte par trois d'entre eux.

**Noms internes (façade de test).** Les tests utilisent environ 60 noms
internes de l'application (`S`, `PX`, `pxDraw`, `loadProject`…). La liste
est dans `INTERNES`, en tête de `tests/outils.js`, et chaque test vérifie à
l'ouverture qu'ils existent encore. Si une modification du code en renomme
un, une ligne « ÉCHEC façade de test » le nomme. On répare alors en une
ligne, dans `ALIAS` (ancien nom → nouveau), sans retoucher les tests.

Une ligne **NON VÉRIFIÉ** signale un contrôle impossible dans
l'environnement du test, avec la raison. Exemple : sous Linux sans carte
graphique, le lecteur vidéo de Chromium met plus de 4 s à charger une
vidéo, donc deux contrôles de `video.js` ne peuvent pas y être faits. Ce
n'est ni une réussite ni un échec : à refaire sur le Mac.

Les tests ciblés (`menu-plan.js`, `cube-enregistrement.js`, etc.) partagent
leur démarrage dans `tests/outils.js` : la fonction `ouvrir()` lance
Chromium, ouvre la galerie et attend la fin de l'ouverture. Un nouveau test
commence par :

```js
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]);
  // … contrôles avec ok('nom', condition, détail) …
  ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();
```

## v180 — mobilier dans le plan 2D, cadenas du plan d'origine

Test ciblé `tests/plan2d/mobilier-2d.js` (Chromium, Linux) : 11/11 OK.

- noms numérotés par type (« Fauteuil 1 », « Chaise 2 »…) et info-bulle au survol ;
- flèche noire : glisser un meuble le déplace dans le plan et dans la 3D ;
- rond bleu : rotation, Maj = pas de 15° ;
- historique « Déplacer : … », « Pivoter : … », Annuler revient à l'état d'avant ;
- Suppr retire le meuble, Annuler le remet ;
- cadenas « Plan 3D d'origine » fermé : la pièce ne bouge ni à la souris, ni aux
  flèches du clavier, ni à la flèche blanche, avec un message ; cadenas ouvert :
  elle se déplace.

## v181 — sélection au rectangle, barre du haut, cadenas, cotes des fenêtres

Test ciblé `tests/plan2d/selection-2d.js` (Chromium, Linux) : 14/14 OK.

- calque « Mobilier » (œil + cadenas) dans la liste des calques ;
- rectangle de la flèche noire : choisit les meubles et les emplacements de tableaux
  en plus des formes ; glisser un meuble choisi déplace toute la sélection ;
- barre du haut : meuble (dimensions, orientation, X/Z), forme (orientation,
  « verrouillée »), fenêtre (largeur, hauteur, allège, mur, orientation), sélection
  multiple (« 6 objets choisis · 1 forme · 2 meubles · 3 emplacements ») ;
- cadenas « Mobilier » : ni la souris ni les flèches ne déplacent un meuble ;
- cadenas « Formes du plan » : ni une fenêtre ni la pièce ne bougent ;
- déplacement d'une fenêtre : cotes jusqu'aux emplacements voisins du même mur.

## v182 — couleurs (nuancier TSL, couleur courante) et barre du haut modifiable

Test ciblé `tests/plan2d/couleurs-barre.js` (Chromium, Linux) : 15/15 OK.

- Aspect : nuancier + Hex seulement ; double-clic sur une couleur = sélecteur TSL
  (carré saturation × luminosité, barre de teinte, champs T / S / L / Hex) ;
  la couleur réglée reste dans le nuancier et s'applique à la forme choisie ;
- pastille de couleur courante sous les loupes ; les nouvelles formes la prennent ;
  « Par défaut » la retire ;
- barre du haut : orientation, X, Z d'un meuble, longueur d'une table, L / P /
  orientation d'une forme, largeur d'une fenêtre, modifiables au clavier ;
  champs grisés quand le cadenas est fermé.

## v183 — orientation libre, flèche de rotation au coin, arrondis de coins

Test ciblé `tests/plan2d/rotation-arrondis.js` (Chromium, Linux) : 17/17 OK.

- barre du haut : orientation d'une forme tapée au clavier (ex. 37,5) ou choisie
  dans la liste de préréglages (0, 15, 30, 45, 60, 90, 120, 135, 150, 180, 210,
  225, 270, 315) ; boutons « pivoter à droite / à gauche » remis dans le bon sens ;
- flèche de rotation : curseur courbe juste à l'extérieur d'un coin du cadre,
  glisser = rotation (Maj = pas de 15°), historique « Pivoter » ;
- petits ronds dans les coins : flèche noire = tous les coins, flèche blanche =
  un seul coin, Alt+clic = arrondi → inversé → chanfrein ; volume 3D arrondi ;
- Propriétés : « Options d'arrondi » (4 coins + chaîne pour lier les rayons,
  ou « Coin i » jusqu'à 12 points) ; rien pour la pièce de base ; cadenas respecté.

Non-régression : sélection 2D 13/13 + 0 erreur, couleurs-barre 15/15,
mobilier-2d 11/11.

## v184 — sens de la flèche de rotation

La flèche courbe s'oriente selon le coin survolé (et suit la souris pendant la
rotation), le creux tourné vers l'objet comme dans Illustrator.
`tests/plan2d/rotation-arrondis.js` : 18/18 OK (nouveau contrôle : flèche à 0°, 90°,
180°, 270° pour les coins haut-gauche, haut-droit, bas-droit, bas-gauche).
Suite complète bureau : 24/24.

## v185 — panneaux du plan 2D en onglets

Les panneaux de droite sont regroupés en 3 blocs d'onglets, par priorité :
- Objet : Propriétés · Aspect · Aligner · Pathfinder ;
- Plan : Calques · Historique · Œuvres · Emplacements ;
- Pièce : Ouverture · Fenêtre · Renfoncement · Fond.

Un clic sur l'onglet actif (ou ▾) replie le bloc ; les onglets choisis sont
gardés ; l'onglet utile s'ouvre selon l'outil (Fenêtre, Renfoncement,
Ouverture, Emplacements). Annuler / Rétablir de l'Historique : icônes dessinées.

`tests/plan2d/onglets-plan.js` : 18/18 OK. Non-régression : suite complète 24/24
(E09 ouvre maintenant l'onglet Historique avant de cliquer « Annuler »),
rotation-arrondis 18/18, couleurs-barre 15/15 (ouvre l'onglet Aspect),
sélection 2D 13/13, mobilier-2d 11/11.

## v186 — mobilier en couleurs, cible du petit plan, outils regroupés

`tests/ecran/mobilier-outils.js` (Chromium, Linux) : 21/21 OK.

- mobilier dessiné par famille et en couleur : chaises et fauteuils marron
  (dossier plus foncé, accoudoirs), tables et banque d'accueil blanches, canapés
  et bancs gris foncé (dossier, accoudoirs, coussins), plantes vertes (feuilles),
  socles et vitrines gris clair, potelets à cordon rouges ; trait de 2 px ;
- onglet Mobilier (bloc Objet) : couleur de chaque famille réglable (sélecteur
  TSL), « Choisir » sélectionne la famille, « Couleurs d'origine » ;
  Pathfinder rejoint l'onglet Aligner ;
- petit plan d'orientation : mêmes couleurs ; cible 30 px (au lieu de 40) ;
  clic = caméra au centre de la pièce, ou à la place libre la plus proche ;
- barre d'outils : 4 familles (formes simples, formes à angles, ouvertures,
  emplacements), triangle dans le coin, appui long / clic sur le coin /
  clic droit = menu, Alt+clic = outil suivant, raccourcis clavier conservés.

Non-régression : onglets-plan 18/18 (Mobilier remplace Pathfinder dans la
liste), rotation-arrondis 18/18, couleurs-barre 15/15, sélection 2D 13/13,
mobilier-2d 11/11.

## v187 — lignes fines nettes en 3D

Cause des « marches d'escalier » (pieds de chaises, cadres, plinthes) : quand
l'ordinateur ralentit, la 3D baissait sa résolution (jusqu'à 1/1,8) et ne la
remontait plus caméra arrêtée ; un filtre de netteté accentuait les bords.
Maintenant : MSAA ×4 + FXAA, filtre de netteté coupé ; pleine résolution dès que
la caméra s'arrête, baisse de résolution seulement en mouvement.

`tests/performances/lissage-3d.js` : 6/6 OK. Comparaison v186 / v187 sur une chaise et un
banc : bords nets en v187. Non-régression : suite complète 24/24,
mobilier-outils 21/21.

## v188 — nouveaux meubles, bouton cible d'origine

Quatre objets ajoutés dans l'onglet Mobilier :
- **Fauteuil lounge**, dans Assises : cadre en bois en traîneau (chêne clair,
  chêne foncé, noyer ou noir), assise et dossier en bouclette (crème, taupe,
  sable ou gris).
- **Chaise coque**, dans Assises : coque d'une seule pièce, en tissu (moutarde,
  cognac, gris) ou laquée (jaune, rouge, anthracite, blanc). Dimensions de la
  cote : 55,5 × 53 × 79 cm, assise à 44 cm. Pieds coniques en hêtre, noirs ou
  assortis à la coque.
- **Table réfectoire**, dans Tables : plateau blanc, gris ou chêne, pieds
  carrés blancs, noirs ou alu. Longueur réglable.
- **Table bois**, dans Tables : plateau chêne clair, chêne foncé, blanc ou noir,
  pieds en acier fuselés et inclinés. Longueur réglable.

Dans le plan 2D, le fauteuil et la chaise sont classés dans « Chaises et
fauteuils » (marron), les deux tables dans « Tables » (blanc). Le bouton cible
de la vue 3D revient à 40 px avec une icône de 24 px ; le curseur cible du petit
plan reste à 18 px.

`tests/ecran/nouveaux-meubles.js` : 10/10 OK. Il vérifie le bouton à 40 px, les
tuiles, les dimensions mesurées en 3D (chaise 55,8 × 53,4 × 79,5 cm), le
contact avec le sol, les variantes, la longueur, les familles du plan et
l'absence d'erreur JS.

Non-régression :
- suite complète : 24/24 ;
- mobilier-outils : 21/21, avec le contrôle de taille du bouton cible passé à
  40 px ;
- lissage-3d : 6/6 ;
- onglets-plan : 17/17 ;
- rotation-arrondis : 18/18 ;
- couleurs-barre : 15/15 ;
- sélection 2D : 13/13 ;
- mobilier-2d : 11/11.

## v189 — fiche par meuble, cube dans le plan 2D, coussins arrondis

- **Fiche à gauche par meuble.** Quand un meuble est choisi en mode édition
  (chaises, bancs, canapés, socles, plantes, potelets, vitrines, nouveaux
  meubles), une fiche s'ouvre à gauche, avec quatre onglets :
  - **Modèle** : Modèle, Structure, Longueur, Hauteur du socle… L'onglet est
    caché quand l'objet n'a rien à régler.
  - **Matière principale** (assise, coque, plateau, coussins…) et
    **Structure** (pieds, cadre) : couleur, matière (d'origine, tissu, cuir,
    bois, métal brossé, marbre, béton, unie ou image importée), répétition du
    motif, « Importer une texture… » et « Revenir aux réglages d'origine ».
  - **Actions** : Dupliquer, Supprimer.

  Les réglages valent pour ce meuble seul et sont gardés dans le fichier
  enregistré (champ `mo`). La table et le fauteuil tapissé gardent leur fiche.
- **Barre du bas.** Il ne reste que la rotation et Supprimer : les champs vides
  « Modèle / Longueur / Hauteur du socle » ne s'affichent plus pour une chaise.
- **Panneau « Couleurs du mobilier »** (bois et métal de toutes les chaises) :
  retiré.
- **Cube dans le plan 2D.** Il est dessiné dans sa couleur. Avec la flèche
  noire, on peut le choisir, le déplacer (la 3D suit), le bouger aux flèches du
  clavier et le supprimer avec Suppr.
- **Fauteuil lounge.** Les coussins ont des arêtes arrondies (3,5 cm).

`tests/ecran/fiche-meubles.js` (avec l'image `tests/damier.png`) : 16/16 OK.

Non-régression :
- suite complète : 24/24 ;
- nouveaux-meubles : 10/10 ;
- mobilier-outils : 21/21 ;
- mobilier-2d : 11/11 ;
- sélection 2D : 13/13 ;
- onglets-plan : 17/17 ;
- rotation-arrondis : 18/18 ;
- couleurs-barre : 15/15 ;
- lissage-3d : 6/6.

## Corrections après la v189

Défauts trouvés en relisant le code, puis vérifiés dans le navigateur :

- **Couleur du canapé** : le champ de couleur avait le même identifiant
  qu'un autre champ. Il ne réagissait donc pas.
- **Retour arrière dans un texte modifiable** : la touche supprimait l'objet
  choisi (l'affiche, par exemple) au lieu d'effacer une lettre.
- **Fuites de textures** : les textures n'étaient pas libérées à la
  réouverture d'un projet ni à la suppression d'un tableau.
- **Fuite des couleurs de meubles** : chaque couleur essayée dans la fiche
  d'un meuble (en glissant le sélecteur, des dizaines) créait une matière et
  deux textures, jamais libérées. 120 couleurs : 154 matières au lieu de 33.
  Après une pause d'une seconde et demie, celles qu'aucun objet n'utilise
  plus sont libérées (34 matières).
- **Enregistrer avec un cube** : l'enregistrement plantait (« Converting
  circular structure to JSON ») et aucun fichier n'était créé.
- **Ouvrir un projet** : des réglages du projet précédent restaient actifs
  (salle, éclairage, chaises).
- **Ouvrir un fichier qui n'est pas une exposition** (liste de nombres ou
  d'objets quelconques) : le message « Fichier de projet invalide »
  s'affichait, mais l'exposition ouverte avait déjà perdu ses œuvres et ses
  cubes. Ces fichiers sont maintenant refusés avant toute modification. Si le
  chargement échoue en cours de route, l'exposition est remise comme avant.
- **Importer un fichier qui n'est pas une image lisible** (HEIC d'iPhone,
  PDF, fichier abîmé) : l'import restait bloqué sans message, et les images
  suivantes de la même sélection n'étaient jamais importées. Le fichier est
  maintenant ignoré avec un message, et les autres sont importés. C'est
  corrigé pour les œuvres, les images de texte, les textures de toit, de
  meuble et de sol, et le fond de plan. Une vidéo illisible n'est plus
  ajoutée comme une œuvre noire.
- **Mémoire qui grossit** : chaque reconstruction des cubes laissait une
  matière en mémoire, et chaque réglage du toit (y compris en glissant une
  couleur) en laissait 4 à 8, plus une texture. Ces matières orphelines sont
  maintenant libérées. Sur 126 combinaisons de toit (13 types, variantes),
  le rendu est identique avant et après, et aucun objet n'utilise une
  matière libérée.
- **Raccourci R** : une chaise étant sélectionnée, taper « r » dans une zone
  de texte multiligne (code de publication) la faisait tourner.
- **Historique du plan 2D** :
  - les cubes en font maintenant partie (Annuler / Rétablir après un
    déplacement ou Suppr) ;
  - « Pivoter : meuble » n'est plus perdu quand une flèche du clavier suit
    vite la rotation ;
  - Annuler juste après une action ne recule plus de deux étapes.
  - un clic sur une ligne de l'historique juste après une action mène à la
    bonne étape, même quand l'historique est plein (50 étapes) ; il menait
    une étape trop loin. L'action en attente garde aussi son libellé.
- Code mort retiré : ancien « Choisir un espace », `IC0`, appels à `dirty()`.

Nouveau test ciblé `tests/enregistrement/cube-enregistrement.js`, 12 contrôles :

- ajout d'un cube ;
- enregistrement (.json téléchargé) et réouverture ;
- dans le plan 2D : déplacer, Ctrl+Z / Ctrl+Y, Suppr, Annuler, et Suppr
  suivi tout de suite de Ctrl+Z.

Sur la v189 d'origine, 8 de ces contrôles échouent. La réouverture n'y est pas
testée, faute de fichier enregistré.

- **Fichier d'exposition piégé** : un `.json` modifié à la main pouvait
  exécuter du code dans l'éditeur. Les points d'entrée étaient l'image ou les
  dimensions d'une œuvre (liste « Ordre des œuvres » du plan), et la police ou
  la couleur d'une ligne de texte mural (aperçu et éditeur). Ces valeurs sont
  maintenant échappées. L'éditeur de présentation analyse le texte sans
  l'exécuter. Il ne perd plus la fin d'une présentation qui contient
  `</div>`.
- **Publication** : un titre contenant `$'` ou `$&` abîmait la page publiée,
  et une adresse de site avec un guillemet ou une espace cassait le code à
  coller. Les deux sont corrigés.
- Deux copies locales de la fonction d'échappement HTML sont retirées au
  profit de la fonction commune.

- **Mémoire de l'historique du plan** : chaque étape gardait une copie
  complète de l'état, textures importées des meubles comprises. Avec 8
  meubles texturés, cela faisait 2,7 Mo par étape, soit environ 140 Mo pour
  50 étapes. Chaque image n'est plus gardée qu'une fois : quelques Ko par
  étape, et Annuler restaure toujours les textures.
- **Ancienne pile d'annulation du plan retirée** : elle ne servait plus
  depuis l'historique, mais copiait encore tout l'état à chaque clic dans le
  plan (jusqu'à 80 copies).
- **Téléphone** : à la première ouverture du plan, le panneau de droite est
  replié. Avant, il ne laissait au dessin qu'une bande de quelques
  centimètres (zoom 8 %). Fenêtre › Panneaux le rouvre. Sur écran tactile,
  les lignes de menu sont plus hautes, et « Voir en 3D » reste visible au
  bord droit de la barre de menus.
- Test de robustesse des menus : les 97 commandes du plan, sous-menus
  compris, s'exécutent sans erreur ni valeur invalide. Plein écran et
  Publier sont exclus, car ils ouvrent une fenêtre du système.
- Chargement des images choisies (calque du plan, effets, motifs du
  mobilier) : une seule fonction `fileImg` au lieu de trois copies.
  L'optimisation des images de publication réutilise `imgOf`. Vérifié :
  image réduite en JPEG, fichier illisible signalé. Dans `menu-plan.js`,
  l'attente du téléchargement Ctrl+S passe de 5 à 20 s : le moteur
  graphique logiciel dépassait parfois 5 s.
- Ouvrir un projet incomplet (ancien, ou modifié à la main) ne plante
  plus. Avant, une œuvre ou un texte sans mur, ou un cube sans taille ni
  couleur, arrêtait l'ouverture au milieu et laissait la galerie à
  moitié reconstruite. Ces œuvres et textes sont maintenant non
  accrochés, et ces cubes reçoivent les valeurs par défaut.
- Panneau Formes : un rectangle à arrondi maximal (rayon = demi-côté)
  produisait des sommets confondus. Ils sont maintenant retirés. Valeurs
  extrêmes vérifiées (0 côté, rayon ou épaisseur trop grands, taille
  nulle) : contours valides, sans doublon.
- Suite complète : 54/54. Tests ciblés fichier-piege, menu-plan,
  cube-enregistrement, fiche-meubles et fichier-incomplet : tous OK.
- « Enregistrer » (Ctrl+S) : si le fichier choisi n'est plus accessible
  (droit retiré, disque débranché), l'exposition est téléchargée à la
  place. Avant, le message disait quand même « Enregistré dans … » et la
  galerie gardait ce fichier en mémoire. Maintenant le message le dit,
  et le prochain « Enregistrer » redemande où enregistrer.
- Percer en grille : des trous qui se chevauchent (entraxe plus petit
  que le trou) créaient des piliers empilés. C'est maintenant refusé
  avec un message.
- Ctrl+S, Maj+Ctrl+S et Ctrl+O marchent partout dans l'éditeur : vue 3D
  et champs de saisie compris. Avant, hors du plan 2D, Ctrl+S ouvrait «
  Enregistrer la page » du navigateur, qui n'enregistre pas
  l'exposition. L'exposition publiée n'est pas concernée.
- Après ces 3 corrections : suite complète 54/54 ; enregistrer-fichier
  5/5, menu-plan 28/28, fichier-incomplet 8/8, fichier-piege 3/3.

Nouveau test ciblé `tests/enregistrement/fichier-piege.js`. Il échoue sur la version
précédente (code exécuté, texte perdu) et réussit sur celle-ci.

Nouveau test ciblé `tests/enregistrement/fichier-incomplet.js` (8 cas). Il échoue sur
la version précédente (2 cas plantent) et réussit sur celle-ci.

Nouveau test ciblé `tests/enregistrement/enregistrer-fichier.js` (5 contrôles). Il
échoue sur la version précédente (3 contrôles) et réussit sur celle-ci.
`menu-plan.js` vérifie aussi le refus des trous qui se chevauchent
(28 contrôles).

## v190 — plan 2D : barre de menus, aperçu 3D, panneau Formes

Dans le plan 2D, la rangée de boutons du haut de l'écran est remplacée par une
**barre de menus façon Illustrator**, posée au-dessus de la ligne
d'informations :

- **Fichier** : Ouvrir (Ctrl+O), Enregistrer (Ctrl+S), Enregistrer sous
  (Maj+Ctrl+S), Importer (images, vidéo, image de fond), plan seul, Publier,
  Fermer le plan. Une fois le fichier ouvert ou enregistré, « Enregistrer »
  réécrit ce même fichier sans redemander de nom (Chrome et Edge). Ailleurs,
  le fichier est téléchargé comme avant.
- **Édition** : Annuler, Rétablir, Dupliquer, Répéter, Supprimer, instantané,
  effacer l'historique.
- **Objet** : Transformer (pivoter, miroir), Aligner et répartir,
  Pathfinder, formes paramétriques, perçage, couleur, verrouillage.
- **Sélection** : tout, désélectionner (Maj+Ctrl+A), inverser, la pièce, et
  chaque famille de mobilier.
- **Affichage** : zooms, ajuster, 100 %, règles, grille, magnétisme,
  repères, aperçu 3D.
- **Galerie** (propre à la galerie) : voir en 3D, mode visite ou édition,
  choisir un espace, ouverture, fenêtres, renfoncements, emplacements des
  tableaux, ordre des œuvres, couleurs du mobilier, plein écran.
- **Fenêtre** : chaque panneau de droite (coché s'il est affiché), outils,
  panneaux, aperçu 3D, Formes, puis la liste des **écrans** (vue 3D en visite
  ou en édition, plan 2D, choix d'un espace, publication) et
  « Réinitialiser la disposition ».
- **Aide** : raccourcis clavier (F1).

Les menus s'ouvrent au clic ou au clavier : F10 ou Alt+F, puis les flèches,
Entrée et Échap. Un menu ouvert suit la souris d'un titre à l'autre. Les
commandes impossibles sont grisées. Les actions faites par un menu entrent
dans l'historique du plan comme les autres.

« Voir en 3D », « Aperçu 3D » et « Formes » sont à droite de la barre de
menus, donc toujours visibles.

**Aperçu 3D** (Maj+F3) : une petite fenêtre montre la salle en 3D pendant
qu'on dessine, et suit chaque modification.

- Elle se déplace par sa barre de titre et se redimensionne par le coin. Elle
  s'agrandit par ⤢ ou un double-clic sur la barre.
- Vue en orbite : glisser pour tourner, Maj ou clic droit pour déplacer,
  molette pour zoomer, double-clic pour recentrer.
- « Coupe » enlève tout ce qui dépasse des murs (toit, plafond), pour voir
  l'intérieur. « Visiteur » montre la vue du visiteur.
- En revenant à la 3D, la vue normale est rétablie.

**Panneau Formes** : il fonctionne comme les primitives d'un logiciel 3D.

- **Créer** : polygone, étoile, ellipse, arc (anneau ouvert), rectangle
  arrondi ou croix, avec seulement les réglages utiles à chaque forme.
  Après la création, changer un réglage modifie la forme tant qu'elle reste
  sélectionnée. Chaque changement est une étape de l'historique.
- **Percer** : un trou rectangulaire, rond ou polygonal, avec un décalage.
  « Plusieurs trous » ouvre une grille (colonnes, rangées, entraxes).
  - Dans la pièce (forme de base), chaque trou devient un pilier.
  - Une autre forme est entaillée. Un trou fermé à l'intérieur d'une forme
    est refusé avec un message, car le plan ne sait pas représenter un
    anneau.

Nouveau test ciblé `tests/plan2d/menu-plan.js`, 27 contrôles :

- menus, survol, clavier, cases cochées ;
- création d'une forme, réglage qui la modifie, annulation ;
- perçage de la pièce, trou fermé refusé, entaille ;
- aperçu 3D (placement, agrandissement, rotation, retour à la vue normale) ;
- aide, Ctrl+S, aucune erreur.

Après ces ajouts : suite complète 54 / 54 OK et tests ciblés 166 / 166 OK
(dont `menu-plan.js` 27 / 27). Sur tablette et téléphone, ouvrir un menu ne
fait pas apparaître le clavier virtuel.


## lancer-tests.sh — tests ciblés inclus

Après le test complet (ordinateur, téléphone, tablette, visiteur),
`lancer-tests.sh` lance aussi tous les tests ciblés (liste dans
`cibles.sh`), dans Chromium, l'un après l'autre.
- Chaque ligne de résultat commence par `[cible:nom]`, et la sortie brute de
  chaque test va dans `resultats/cible-<nom>.txt`.
- Le bilan final compte les contrôles OK, les échecs et les contrôles
  « non vérifiés ».
- Un test qui s'arrête sur une erreur compte comme un échec.

Options :
- `SANS_CIBLES=1` : les sauter ;
- `CIBLES="e2e-plan2d fiche-meubles"` : n'en lancer que certains (un dossier ou un nom).

`lancer-tout.sh` appelle `lancer-tests.sh` avec `SANS_CIBLES=1`, puisqu'il lance
lui-même les tests ciblés : rien n'est lancé deux fois.

Vérifié ici :
- lissage-3d passé par le script : 6 OK ;
- fichier de test introuvable : compté en échec ;
- test qui écrit une ligne ÉCHEC : comptée ;
- ligne NON VÉRIFIÉ : comptée à part ;
- test qui plante : compté en échec.

La suite complète et les autres navigateurs n'ont pas été relancés pour cette
modification, qui ne touche que les scripts.

## Batterie complète du 25/12 (commit 0b2bcc9) et correction de reflets-reseau

Lancée avec `lancer-tout.sh`, Chromium seulement : Firefox et WebKit ne sont
pas installés dans cet environnement.
- Test complet (ordinateur, téléphone, tablette, visiteur) : 54/54 OK.
- Tests ciblés : 860 contrôles OK, 2 en échec, 2 non vérifiables ici (vidéo).

Les 2 échecs viennent de `performances/reflets-reseau.js` (« au retour :
reflets et image identiques », « fichier en retard : rien ne change en cours de
visite »). Ils sont intermittents : relancé seul, le test passe une fois sur
deux.
- **Constat.** L'écart vaut toujours soit 0, soit exactement 1, c'est-à-dire
  que tous les octets de l'image diffèrent.
- **Cause.** Le test lisait les pixels après une pause (`setTimeout`). Entre
  le dernier rendu et la lecture, le navigateur avait parfois déjà affiché puis
  vidé l'image, et la lecture revenait vide. La galerie elle-même n'est pas en
  cause.
- **Correction.** Le dernier rendu et la lecture des pixels se font maintenant
  dans la même tâche, sans pause entre les deux.

Après correction : 4 passages sur 4 à 6/6. Le code de la galerie (`src/`,
`index.html`) n'a pas changé entre 0b2bcc9 et cette correction : les autres
résultats valent pour la version actuelle.

## Batterie complète du 26/12 (commit ab6f7d8) — tout est OK

Lancée avec `lancer-tout.sh`, Chromium seulement : Firefox et WebKit ne sont
pas installés dans cet environnement.
- Test complet (ordinateur, téléphone, tablette, visiteur) : 54/54 OK.
- 67 tests ciblés : 890 contrôles OK, 0 échec, 2 non vérifiables ici (vidéo).
- `performances/reflets-reseau.js`, corrigé le 25/12, passe aussi dans la
  batterie.

L'artefact contient cette version (ab6f7d8). Les 7 commits arrivés pendant la
batterie (c80489a → c7781f6 : affiche étirée, Coller en 3D avec le plan ouvert,
valeurs absurdes de fenêtre, cube hors de la salle, 500 m au plus dans le
panneau Formes, regard contre un mur) ne sont pas couverts par cette batterie.

## Batterie complète du 26/12 (commit b05b636) — tout est OK

Lancée avec `lancer-tout.sh`, Chromium seulement : Firefox et WebKit ne sont
pas installés dans cet environnement.
- Test complet (ordinateur, téléphone, tablette, visiteur) : 54/54 OK.
- 70 tests ciblés : 919 contrôles OK, 0 échec, 2 non vérifiables ici (vidéo).

L'artefact contient cette version (b05b636). Les 12 commits arrivés pendant la
batterie (442e65b → 6efd94a) ne sont pas couverts par cette batterie.

## Étapes 1 et 2 de la feuille de route (26/12) : règles de travail, test express, textures

**Étape 1.** `CLAUDE.md` : les règles lues par chaque session (construire la page,
empreinte, tests selon le dossier touché, une seule session à la fois, sauvegarde).
`tests/lancer-express.sh` : test express à lancer après chaque modification.
- Il vérifie que la page est bien celle que produit `build.sh`, que l'empreinte de
  `LISEZMOI.md` est la bonne, lance le test complet sur ordinateur (Chromium) puis
  les calculs et dix tests rapides, au moins un par dossier.
- Durée mesurée ici (rendu 3D sans carte graphique) : 24 minutes, dont 20 pour le test
  complet. `SANS_SUITE=1` : 4 minutes.
- Premier passage : il a trouvé deux défauts, corrigés. L'empreinte de `LISEZMOI.md`
  était restée à une ancienne page ; mon script cherchait `erreurs-muettes` dans le
  mauvais dossier (il retrouve maintenant les tests par leur nom, comme `CIBLES`).

**Étape 2.** Les 3 textures intégrées au code (tissu, relief du tissu, mur blanc :
290 Ko en base64) sont des fichiers `.jpg` dans `src/images/`. `build.sh` les écrit
dans la page, qui reste un fichier unique.
- `mobilier/chaises-tables.js` passe de 180 à 20 Ko, `rendu/scene.js` de 136 à 12 Ko.
- **Page identique à l'octet près** (`cmp`) avant et après.
- L'assemblage s'arrête si une image est absente, inutilisée ou appelée deux fois
  (les trois cas essayés), ou si un `{{…}}` reste dans la page.
- `enregistrement/erreurs-muettes.js` comparait la taille de `src/` à celle de la page
  pour prouver qu'il avait tout lu : il compte maintenant les images à leur taille dans
  la page. Ce qu'il vérifie ne change pas.

**Résultats** :
- test express complet : page, empreinte, test complet sur ordinateur 24/24 OK, et
  les tests rapides OK, sauf les deux défauts ci-dessus ;
- après correction, test express `SANS_SUITE=1` : tout est OK (80 contrôles) ;
- pas de batterie complète relancée : la page est identique, seuls les deux tests qui
  lisent `src/` pouvaient changer, et ils passent.

## Batterie complète du 26/12 au soir (commit ca7e1e4)

Lancée avec `lancer-tout.sh`, Chromium seulement : Firefox et WebKit ne sont
pas installés dans cet environnement. Durée : 3 h 20.
- Test complet (ordinateur, téléphone, tablette, visiteur) : 54/54 OK.
- 79 tests ciblés : 994 contrôles OK, 2 échecs, 2 non vérifiables ici (vidéo).

Les 2 échecs viennent d'un seul test, `ecran/fiche-meubles.js` : dans le plan 2D, le
clic sur le cube est resté sans effet, et Suppr n'avait donc rien à retirer.
- Échec intermittent, pas un défaut de la galerie : sur la même version, le test passe
  8 fois sur 8 lancé seul, ainsi que sur les versions d'avant et d'après 744c1d8
  (« un meuble ou un cube ne sort plus de la salle »).
- Corrigé dans le test (bbb6e20) : avant le clic, il attend que le plan soit ouvert,
  l'outil flèche choisi et que rien ne couvre le cube. Sinon, il dit ce qui le
  couvrait. Ce qu'il vérifie ne change pas. Après la correction : 3 passages sur 3 à 16/16.

L'artefact contient cette version (ca7e1e4). Les 5 commits arrivés pendant la
batterie (325f6e9 → 5bcc7ef) ne sont pas couverts par cette batterie.

## Batterie complète du 26/12, nuit : moteur 3D et reflets fournis avec la galerie

Copie figée de la version livrée, Chromium seulement (Firefox et WebKit ne sont pas
installés dans cet environnement ; ni téléphone ni tablette réels). Durée : 1 h 45,
en deux moitiés parallèles.
- Test complet (ordinateur, téléphone, tablette, visiteur, calculs) : 78/78 OK.
- 81 tests ciblés : 1029 contrôles OK, 3 échecs, 2 non vérifiables ici (vidéo).

Les 3 échecs venaient des tests, pas de la galerie. Adaptés, puis relancés seuls : tout est OK.
- `format-projet` : la page publiée renvoie maintenant au dossier `moteur/`. Il compare
  toujours tout le reste, au caractère près.
- `performances` : la limite de 1,5 Mo porte sur la galerie sans le moteur fourni
  (1,21 Mo) ; le poids total est affiché à côté (6,57 Mo, en Mo de 1 048 576 octets).
- `lumiere-verrieres` : avec l'image des reflets, le dessus d'un cube blanc est déjà au
  plus clair et ne peut plus s'éclaircir. Mêmes valeurs dans la version précédente quand
  elle recevait cette image : ce n'est pas une régression. Il mesure un cube gris clair,
  avec le même seuil.

## Batterie complète du 27/12 (commit 5a98ec5) — tout est OK

Lancée avec `lancer-tout.sh`, Chromium seulement : Firefox et WebKit ne sont
pas installés dans cet environnement. Durée : 2 h 30.
- Test complet (ordinateur, téléphone, tablette, visiteur) : 54/54 OK.
- 81 tests ciblés : 1032 contrôles OK, 0 échec, 2 non vérifiables ici (vidéo).
- Elle couvre le moteur 3D et l'image des reflets fournis avec la galerie
  (c5ebcd0, d72524b), et `fiche-meubles` corrigé le 26/12 (bbb6e20) : 16/16.

L'artefact contient cette version (5a98ec5) : une seule page de 6,9 Mo, moteur 3D
compris. Je n'ai pas pu vérifier l'affichage dans l'artefact lui-même.
Les 2 commits arrivés pendant la batterie (2f7eed4, 9296d6d) ne sont pas couverts.

## Test express du 27/12 (commit 8109d6f) — tout est OK

Pour la correction du menu visiteur sur téléphone (2f7eed4), arrivée pendant la
batterie précédente. Chromium seulement.
- `lancer-express.sh` : page = `build.sh`, empreinte, test complet sur ordinateur
  24/24, calculs et 10 tests rapides : tout est OK, en 16 minutes.
- Test complet en mode téléphone : 12/12 OK.
- Menus et commandes (`menu-bas`, `menu-haut`, `commandes-visibles`,
  `visiteur-langues`, `touches`) : 57 contrôles OK, 0 échec.

Pas de batterie complète sur cette version : la modification tient en une ligne du
menu du haut.

## Tests ciblés du 27/12 (commit cc9cfc2) — tout est OK

Pour l'aperçu 3D du plan 2D (76c68f3) et la couleur des murs en TSL (cc9cfc2).
Chromium seulement ; téléphones et tablette simulés, aucun appareil réel.
- Test complet (ordinateur, téléphone, tablette, visiteur) et calculs : 78/78 OK.
- Test express : tout est OK.
- Tests ciblés du plan 2D, des menus, de la couleur, de l'enregistrement et du rendu
  3D : 485 contrôles OK, 0 échec.

Les autres tests ciblés (œuvres, mobilier, toits…) n'ont pas été relancés. L'artefact
contient cette version ; son affichage dans l'artefact lui-même n'a pas été vérifié.

## Tests ciblés du 27/12 au soir — vitrine, raccord mur/toit, aperçu 3D, fiches Excel

Chromium seulement, dans le conteneur de travail (rendu logiciel). Aucun appareil réel.
- Vitrine (54f6721) : nouveau `vitrine` 20/20 ; mobilier (`formes-3d`, `fiche-meubles`,
  `mobilier-2d`, `matieres-objets`, `nouveaux-meubles`, `mobilier-outils`, `mobilier-abime`) : 99 OK.
- Raccord mur/toit et menu des toits sans message (62ab040) : `etat-toit`, `raccord-toit`,
  `lumiere-verrieres`, `toits-plan`, nouveau `raccord-mur-toit` 10/10, `vitrine`, enregistrement,
  `une-fiche`, `catalogue` : 138 OK, 0 échec.
- Aperçu 3D, coupe au-dessus des murs (b9ce334) : tout le dossier `plan2d` (14 tests) : OK, 0 échec.
- Fiches Excel et prix des œuvres : nouveau `fiches-excel` 13/13 ; œuvres, menus, visiteur,
  enregistrement, `selection-2d`, `toits-plan` : 238 OK, 0 échec.

Non concluant ici : `memoire-3d` ferme le navigateur vers la fin (étapes « panneau Formes » ou
« gorges allumées »), aussi sur la version précédente a089232 : le problème n'est pas dû à ces
changements. À reprendre à part. Pas de batterie complète sur cette série.

## Batterie complète du 27-28/12 (copie figée de b50ae21) et série de débogage

Chromium seulement, rendu logiciel du conteneur ; téléphone et tablette simulés, aucun appareil réel.
- Test complet : 54 OK, 0 échec.
- Tests ciblés : 1 111 contrôles OK, 1 échec, 2 non vérifiables ici (vidéo, sans lecteur).
  L'échec : `signal-etat` attendait l'ancienne coupe de l'aperçu 3D (1 cm sous le haut des murs) ;
  la coupe passe maintenant 4 mm au-dessus (b9ce334). Contrôle mis à jour (0b62187) : 10/10.
- `memoire-3d` : 15/15 dans la batterie et lancé seul. Les plantages précédents venaient de
  plusieurs séries de tests lancées en même temps, pas de la galerie.

Série de débogage (après b50ae21), chaque correction avec ses tests ciblés :
- erreurs qui passaient en silence (toit après les murs, glTF sans ses fichiers joints) : salle,
  mobilier, vitrine, erreurs-muettes, etat-toit : 136 OK ;
- enveloppe jamais exécutée de « À propos » retirée : menus, visite, une-fiche : 81 OK ;
- fiches Excel : feuille illisible plus relue en boucle, liens insérés dans Excel, prix selon la
  langue : `fiches-excel` 16/16 (vérifié en échec sans la correction), visite et menus : 97 OK.
Contrôles ponctuels sans test permanent : textes échappés partout (titres, descriptions, liens
http/https/mailto seulement) ; observateurs du rendu stables sur 8 opérations répétées ; aucun bouton
sans nom ; fichiers d'exposition abîmés refusés sans toucher à l'exposition ouverte ; 120 œuvres
accrochées : ouverture en 4,9 s, aucune erreur.
Non couvert : Firefox, WebKit (absents ici), appareils réels.
Test express sur la dernière version (0b62187) : page = build.sh, empreinte, test complet sur ordinateur
24/24 et 10 tests rapides : tout est OK, en 19 minutes.

## Batterie du 28/12 (copie figée de bf9301c) — tout est OK
Les 89 tests ciblés : 1 189 contrôles OK, 0 échec, 2 non vérifiables ici (`video` : ce navigateur met 13,5 s à lire une vidéo
de 4 Ko, plus que l'attente de l'application). Test express ensuite : page = build.sh, empreinte, test complet sur ordinateur
24/24 et 10 tests rapides, tout est OK en 14 minutes.
Un premier passage, sur a07be13, avait trouvé 2 échecs dans `fiche-suit-tableau` (espace en trop après un titre sans année) :
corrigé dans bf9301c. Après cette copie : aperçu 3D sans vitres (fb0886d), 6 tests de fenêtres et de plan, 116 contrôles OK.
Test complet sur téléphone, tablette et visiteur non relancé. Non couvert : Firefox, WebKit (absents ici), appareils réels.
Dernière version (4dd356b : aperçu sans vitres, bouton d'import retiré) : 13 tests de la liste, des menus et de l'accrochage,
242 contrôles OK ; test express tout est OK en 17 minutes.
Noms de fichiers lus à l'ajout (9b228f6) : 18 tests ciblés (noms, liste, Excel, menus, accrochage, vidéo), 310 contrôles OK, 2 non
vérifiables ici (vidéo) ; test express avec test complet sur ordinateur : tout est OK en 15 minutes.

## Plafonds, réglages de toit et retouches — 28 décembre 2026 (Linux, Chromium)

**Batterie complète** sur une copie figée du commit `576ed90` (plafonds et réglages) :
1258 contrôles OK, **1 en échec**, 2 non vérifiables ici (vidéo, sans lecteur).

- Échec : `espacement-voisins`, « bouton de la barre du haut » — l'historique nomme l'action
  « Modifié hors du plan ». Le même échec a lieu sur la version d'avant les plafonds
  (`9a16a46`). Non corrigé.

**Après cette batterie** (lanterneau, fiches, plinthes à 0, raccord, ouverture d'entrée,
texte d'introduction, boutons), seuls des tests ciblés ont été lancés, pas la batterie entière.

- Contrôles modifiés parce que le comportement demandé a changé : `plinthes` (0 accepté),
  `raccord-mur-toit` (trait fin #8f8c86 par défaut), `liste-oeuvres` (adresse non affichée).
- Non testé : Firefox, WebKit, appareils réels ; boutons sur téléphone et dans le plan 2D
  (à l'œil).

## Série de tests, débogage et simplification — 29 décembre 2026 (Linux, Chromium)

**Batterie complète** sur une copie figée du commit `f65f812` : test complet 54 contrôles OK,
tests ciblés 1 278 OK, **0 échec**, 2 non vérifiables ici (vidéo, lecteur trop lent).

Corrigé pendant la série :
- historique du plan : une action faite juste après l'ouverture perdait son nom
  (`espacement-voisins`, échec signalé le 28/12) ;
- « Choisir un espace » appliqué avec le plan 2D ouvert : erreur, le plan se ferme maintenant
  (trouvé par clics au hasard) ;
- écrans de 320 et 360 px : la barre du bas, le panneau d'édition et « Appliquer » débordaient ;
- test `reflets-reseau` : le grain animé faussait la comparaison d'images, il est figé pendant la mesure.

Simplification : styles sans aucun élément retirés, titre de la page écrit directement.

Autres contrôles (sans test permanent) : clics au hasard, 660 actions sur trois tailles d'écran
après correction, aucune erreur ; cinq tailles d'écran de 320 × 568 à 1920 × 1080, aucune erreur.
La dernière retouche des onglets sous 340 px n'a pas été revue en capture.

Non testé : Firefox, WebKit, appareils réels, mode sombre du Mac.

## Anglais, téléphone et page compactée — 29 décembre 2026 (Linux, Chromium)

**Batterie complète** sur une copie figée du commit `cdb9ac7` (page compactée et version anglaise) :
test complet 54 contrôles OK ; tests ciblés 1 281 OK, 8 en échec, 2 non vérifiables ici (vidéo).

Les 8 échecs, corrigés ensuite et relancés avec succès sur la version actuelle :
- `commandes-visibles` (7 tailles d'écran) : les nouveaux champs anglais sont dans un bloc replié ;
  le test l'ouvre avant de contrôler ;
- `moteur-verifie` (lecteur de formes 3D) : le test cherchait des guillemets que le compactage change.

Après cette batterie (retouches téléphone, traduction à la publication), seuls des tests ciblés ont été lancés :
`fiche-telephone`, `introduction`, `une-fiche`, `menu-haut`, `traduction` (traducteur simulé),
`publication`, `format-seul`, `unitaires-geometrie`, `erreurs-muettes`, `copies`, `anglais`,
`visiteur-langues`, `liste-oeuvres`, `commandes-visibles`, `moteur-verifie` : 0 échec.

Non testé : Firefox, WebKit, appareils réels, traduction réelle par Claude ou par Chrome.

## Tests du 29/12 (index.html identique à la version livrée) — tout est OK
Boutons du visiteur dans une page de site, « À propos », clic sur un tableau : `tableau-immobile` 18 contrôles OK, puis 18 tests
ciblés (clic, déplacement, fiches, téléphone, mémoire 3D), 268 contrôles OK, 2 non vérifiables ici (vidéo) ; test express avec
test complet sur ordinateur : tout est OK en 18 minutes. Juste avant la correction du clic : 8 tests, 79 contrôles OK
(anglais, introduction, plafonds, traduction). Batterie complète non relancée. Non testé : Firefox, WebKit, iPhone réel.

## Tests du 29/12, suite (index.html identique à la version livrée) — tout est OK
Toits et luminaires refaits, projecteurs allégés, « Réinitialiser » vers la version enregistrée, « Dernier projet » :
test express avec test complet sur ordinateur (24 contrôles OK) en 20 minutes ; tests ciblés toits, performances et enregistrement :
488 contrôles OK, 0 en échec. Sur la version précédente, `performances` avait échoué (215 170 triangles par image, limite 32 000) :
corrigé, 26 626 mesurés. Menus (`menu-haut`, `menu-plan`, `commandes-visibles`) testés juste avant l'allègement des projecteurs : OK.
Batterie complète non relancée. Non testé : Firefox, WebKit, iPhone réel.

## Tests du 30/12 — tout est OK (Linux, Chromium)
Batterie complète sur une copie figée de `ab5d14d` (ouvertures multiples, « Percer », audio) : test complet 54 OK,
tests ciblés 1430 contrôles OK, 0 en échec, 2 non vérifiables ici (vidéo : lecteur trop lent).
Les deux commits suivants (« Percer en travers » : formes pleines, faces en plusieurs pans, formes en L) n'étaient pas
dans cette copie : test express sur la copie figée de `a4095b7` (24 contrôles sur ordinateur et tests rapides : tout est OK,
20 minutes) et tests ciblés `percer-travers` 12 OK, `percer-glisser`, `ouvertures`, géométrie, menus, plan et mémoire 3D : 0 échec.
Batterie complète non relancée sur `a4095b7`. Non testé : Firefox, WebKit, appareils réels. Le perçage en X ou Z de la forme
de l'utilisateur n'a été vérifié que sur des formes reproduites, pas sur son projet.

Puis correction « le plan ne montre que les trous vraiment percés » : essai au hasard (160 formes, 39 percées, aucun défaut en 3D),
`percer-travers` 13 OK, `percer-glisser`, `ouvertures`, `selection-2d`, `menu-plan`, géométrie, commandes, marche : 0 échec,
puis test express sur copie figée : tout est OK. Batterie complète non relancée après cette correction.

## Exporter en vidéo (30/12, Linux, Chromium à rendu logiciel)
Nouveaux tests `calculs/video-montage` (9 contrôles) et `ecran/export-video` (9 contrôles) : tout est OK. Ils ont trouvé, avant
correction, une caméra qui rasait le bout d’une cloison. Essai complet en 320 × 180 avec musique : fichier .mp4 en H.264,
20 s, son présent, images relues. Relancés après la modification, sans échec : moteur vérifié, format du projet, erreurs muettes,
vidéos au mur, commandes visibles, menu du haut, une seule fiche, publication, anglais, visite guidée.
**Non testé** : le H.265 et le H.264 sur un vrai appareil (ce Chromium ne propose pas le H.265), le 1080p et le 4K en entier,
la durée de calcul avec une carte graphique, Safari, Firefox, téléphone réel, la mise en ligne sur YouTube.
Batterie complète non relancée avec la vidéo.

Correction trouvée au passage : depuis le découpage en fichiers, le compactage coupait l’empreinte du lecteur de formes 3D et
`moteur-verifie` échouait (la page fonctionnait).

## Réorganisation, lot 2 (30/12, Linux, Chromium à rendu logiciel)
Batterie complète sur la copie figée du lot 2 (sans la vidéo) : test complet 54 OK ; tests ciblés 1442 contrôles OK, 1 en échec,
2 non vérifiables ici (vidéos au mur : lecteur trop lent). L'échec est `moteur-verifie` (empreinte coupée par le compactage),
corrigé depuis : relancé seul sur la version actuelle, 0 échec.

## Polices, logos, aperçu, angle droit du plan 2D, bord des ouvertures (30/12, Linux, Chromium à rendu logiciel)
Nouveaux tests `ecran/video-textes` (10 contrôles) et `plan2d/angle-droit` (5 contrôles) : tout est OK. Relancés sans échec :
export-video, publication, moteur vérifié, format du projet, raccord des toits, raccord mur-toit, ouvertures.
`format-projet` : le contrôle « page publiée = fichier de départ » admet une seconde différence voulue (outils vidéo vidés).
Bord des ouvertures : défaut reproduit et revu en capture avant et après.
**Non testé** : une police importée (Satoshi), un vrai fichier .ai d’Illustrator (essai avec un petit fichier compatible PDF),
Safari, Firefox, téléphone réel. Batterie complète non relancée.

`performances` : la limite de 1,5 Mo de la page ne compte plus les polices de la vidéo ni le lecteur des logos .ai, comme elle
ne comptait déjà pas le moteur 3D (accord du 30/12). Mesure : 1,29 Mo (9,16 Mo au total) ; le test passe.

## Vitres transparentes (30/12)

Réglage « Transparence (%) » des fenêtres (0 = vitre d'origine). Au-delà de 0 : reflet en direct de la salle (miroir, trois vitres
au plus, aucun sur téléphone), plus fort en biais, réglé comme un verre d'indice 1,6. Nouveau test `ecran/vitre-transparente`.
Non vérifié : fluidité avec trois vitres sur une vraie carte graphique, Safari, Firefox, téléphone.

Batterie complète du 30/12 (copie figée) : test complet 54/54 ; tests ciblés 1475 réussis, 2 en échec (`erreurs-muettes` et
`performances`, corrigés et relancés ensuite avec succès), 2 non vérifiables ici.

À savoir : avec une transparence, la vitre reste presque opaque (elle montre surtout le reflet) ; c'est l'aspect choisi le 30/12,
après comparaison avec une version réellement transparente. À reprendre avec l'audit `audit/AUDIT_VITRES.md`.

## Migration vers Babylon.js 9.40.0 (30 et 31/12)

Batterie complète sur une copie figée de la migration (commit 53fa5c1), Linux, Chromium sans carte graphique, en deux fois
(la première arrêtée par la limite de temps, les 30 séries restantes relancées) : test complet 54/54, **1622 contrôles réussis,
4 en échec, 2 non vérifiables** (vidéo : lecteur trop lent ici).

Les 4 échecs venaient des tests, restés calés sur l'ancienne version, et ont été corrigés puis relancés avec succès :
- `diagnostic` (1) : il attendait la mention « moteur 6.49 » ;
- `tableau-immobile` (3) : le test figeait l'animation et tremblait toujours de 2 px. La 9.40 amortit la caméra selon le temps
  réel ; rotation et trajet totaux mesurés identiques à la 6.49. Le tremblement est maintenant vérifié à part.

Ajouté ensuite : réglage des métaux et surfaces lisses avec « Réalisme renforcé » (`ecran/realisme`, 9/9).

Non couvert : Safari, Firefox, téléphone, carte graphique réelle, WebGPU, export vidéo H.265.

Manipulations au hasard (nuit du 31/12) : 19 séries de 220 actions (clics sur les boutons visibles, listes, cases, quelques
touches), aux tailles 1400 × 900, 900 × 650 et 390 × 760 : aucune erreur JavaScript, mémoire stable. Ce n'est pas un test sur
un vrai téléphone : la petite taille est une fenêtre étroite, sans tactile.

Contrôle de fin de nuit (31/12, commit 5307307 moins la documentation) : suite express entièrement réussie, puis 189 contrôles
ciblés (dossiers `performances` et `salle`, réalisme, vitres) sans échec. La batterie complète n'a pas été relancée depuis le
commit 53fa5c1. Téléphone simulé (tactile, 390 × 760) : même affichage en 6.49 et 9.40.0. Les empreintes des deux fichiers de
secours (moteur et chargeur glTF) correspondent aux paquets npm 9.40.0.

Adresses de secours (31/12) : le moteur sur cdnjs et jsDelivr, et le chargeur glTF sur jsDelivr, répondent et ont les
empreintes attendues par la page. unpkg n'a pas été essayé.

## Mur coupé, vitres claires, pieds des meubles (31/12, Linux, Chromium à rendu logiciel)

- Test ajouté : `e2e/mur-coupe` (8 contrôles) ; deux contrôles ajoutés à `e2e/vitre-transparente` (on voit à travers la vitre, lissage
  gardé au changement de taille). Sur l'ancienne page, `mur-coupe` et « on voit à travers » échouent, comme attendu.
  Le contrôle des pieds noirs, lui, passe aussi sur l'ancienne page : il ne prouve pas la correction, vérifiée sur image.
- Express sans le test complet : tout OK. Ciblés sans échec : murs-courbes, murs-suivis, marche-murs, linteaux, plinthes,
  unitaires-geometrie, fenetre-et-reperes, ombres, realisme, lumiere-verrieres, raccord-toit, images-reference, vitre-transparente (13),
  percer-travers, percer-glisser, ouvertures, piles, tableaux-ecartes, emplacements-plan, import-images.
- `une-fiche` : 3 échecs machine très chargée, 9 sur 9 relancé au calme.
- Seuil changé : reflet en biais attendu au-dessus de 0,5 (avant 0,8), car il a été baissé volontairement ; de face, le seuil est plus
  strict (12 % au lieu de 30 %).
- Non couvert : test complet et batterie complète sur cette version, Safari, Firefox, téléphone, carte graphique réelle.

## Ombres dirigées, reflets, ouvertures du plan 2D (31/12, Linux, Chromium à rendu logiciel)

- Contrôles ajoutés : `e2e/ombres` (l'ombre d'un pied part à l'opposé de la lumière, sans rond autour) et `e2e-plan2d/ouvertures`
  (un meuble posé dans une ouverture reste visible ; échoue sur l'ancienne page, comme attendu).
- Seuils changés volontairement : reflet de face entre 0,4 et 0,6, en biais au-dessus de 0,8.
- Temps de calcul des ombres, 40 meubles : environ 0,1 s avant, 2,1 s avec la première version dirigée, puis 0,16 s pour le premier
  lot après étalement ; tout est fini en 3 s environ sur cette machine chargée.
- Au moment de cet enregistrement, les tests ciblés et l'express sans le test complet sont encore en cours : bilan à ajouter.
- Non couvert : test complet, batterie complète, Safari, Firefox, téléphone, carte graphique réelle.

## Salle saisie par l'extérieur, vitres (31/12, Linux, Chromium à rendu logiciel)

- Test ajouté : `e2e-plan2d/salle-dehors` (13 contrôles à la souris). Il a trouvé un défaut, corrigé : la flèche noire faisait tourner la
  salle quand on tirait un coin extérieur.
- `vitre-transparente` a échoué avec un reflet à 50 % : un panneau noir dehors n'assombrissait la vitre que de 42 niveaux sur 60 attendus.
  Le reflet passe à 38 % (65 mesurés). Le seuil de 60 est gardé ; la fourchette du reflet de face passe à 0,3–0,5 pour suivre ce choix.
- Le premier contrôle attendait une fenêtre neuve à 0 % ; il attend maintenant 90 %, changement voulu.

Bilan complété pour cette version : 21 fichiers de tests ciblés sans échec ; la série a été arrêtée avant la fin, car la page a changé ensuite.

## Ombres, lots 1 à 6 (31/12, Linux, Chromium à rendu logiciel)

- Tests ajoutés : `shadow-contact.test.ts` et `shadow-quality.test.ts` (31 tests unitaires avec les anciens), `e2e/ombres-niveaux` (9). `e2e/ombres` passe de 16 à 22.
- Version finale : ombres 22, ombres-niveaux 9, realisme 14, nouveaux-meubles 10, fiche-meubles 16, lumiere-verrieres 11,
  projets-anciens 16, export-video 10 : tout OK.
- Juste avant la correction du verre, sans échec : memoire-3d 15, rendu-repos 8, performances 5, ressources 5, reflets-salle 6, miroir-sol 10,
  lissage-3d 6, grandes-photos 19, reinitialiser-rendu 5, vitre-transparente 14, matieres-objets 16, formes-3d 21, mobilier-outils 21,
  objets-souris 11, glisser-3d 4, format-seul 11, unitaires-geometrie 13, menu-haut 25, commandes-visibles 7, visiteur-langues 5,
  toits-plan 20, apercu-3d 25, raccord-toit 39.
- `export-video` avait échoué : il attendait la taille 2048 écrite en dur, or la carte du soleil est maintenant de 1024 sous un plafond fermé.
  Il compare maintenant aux tailles d'avant l'export, et contrôle en plus qu'elles doublent pendant le calcul.
- `images-reference` : non relancé, à refaire après validation des ombres.
- Non couvert : test complet, batterie complète, Safari, Firefox, téléphone, tablette, carte graphique réelle.

## Ombres : rendu d'avant remis (31/12, Linux, Chromium à rendu logiciel)

- L'utilisateur préfère les ombres d'avant les lots 3 et 4. Contrôle du retour : 14 images d'ombre, réglages des cartes et du soleil identiques.
- Contrôles retirés avec le rendu abandonné : dossier effacé, renfort au contact, une seule lumière, ombre entre meubles. Les autres sont gardés.
- Sur cette version : 29 tests unitaires, ombres 17, ombres-niveaux 9, realisme 14, nouveaux-meubles 10, lumiere-verrieres 11,
  vitre-transparente 14, rendu-repos 8, projets-anciens 16, export-video 10 : tout OK.
- Non couvert : test complet, batterie complète, images-reference, Safari, Firefox, téléphone, carte graphique réelle.

## Étape 3, format des projets en TypeScript (31/12, Linux, Chromium à rendu logiciel, commit d86466d)

- 60 000 projets (5 anciens et un complet, puis abîmés au hasard) : même texte ou même refus que l'ancien `format.js`, hors champs nommés « constructor » ou « toString », mal lus avant.
- 38 tests unitaires ; 35 fichiers ciblés (integration, unit, audio, copies, vidéo, percer-travers, nouveaux-meubles, images-reference) : 34 OK, 339 contrôles.
- `traduction` s'était arrêté : il appelait une fonction interne retirée. Test corrigé sans changer ses contrôles, relancé : 9 OK.
- Non couvert : test complet sur cette version, Safari, Firefox, téléphone, carte graphique réelle.

## Batterie complète du 31/12 (Linux, Chromium à rendu logiciel, commit ea25a6b) et étape 4, lots 1 et 2

- Batterie sur ea25a6b, reprise après un redémarrage de la machine : 124 lignes, 1636 contrôles OK, test complet 54 OK. Trois lignes en échec :
  - `introduction` : le test déclenchait lui-même l'image piégée qu'il écrivait dans la page. La galerie ne l'exécute jamais (vérifié cas par cas). Test corrigé, projet piégé ajouté : 16 OK.
  - `fiche-meubles` : une fois, le cube n'a pas suivi la souris dans le plan 2D. Cause inconnue, non reproduit (5 relances du test et plus de 15 gestes répétés). Le test note maintenant ce que la page reçoit si cela revient.
  - `scene-ombres` : ce n'est pas un test, lancé par erreur sans dossier d'images ; retiré de la liste.
  - 2 contrôles vidéo non vérifiables ici (lecteur trop lent).
- Lot 1, sélection (3c86f8e) : 36 fichiers ciblés, tout OK après correction du test `introduction`.
- Lot 2, caméra et visite (951ad5b, version de l'artefact) : test complet 54 OK, 26 fichiers ciblés, 331 OK, dont images-reference ; `fiche-meubles` relancé deux fois : 16 OK.
- Non couvert : batterie complète sur 951ad5b, Safari, Firefox, vrai téléphone, vraie carte graphique.

## Cube et hauteur des murs (31/12, Linux, Chromium à rendu logiciel)

- Version 951ad5b (artefact) : les 95 fichiers restants, 1239 contrôles OK, 0 échec, 2 vidéos non vérifiables ici.
- Cube et hauteur des murs : 29 fichiers ciblés, 396 contrôles OK, 2 échecs :
  - `couleurs-barre` : la hauteur n'était pas grisée quand la pièce d'origine est verrouillée. Corrigé ; relancé avec `hauteur-murs` : 15 et 11 OK.
  - `images-reference`, vue du plan 2D : écart limité à la barre du haut (nouveau champ). Image de référence à refaire après accord.
- Limite basse des murs ajoutée, image de référence du plan 2D refaite avec accord (version de l'artefact) : test complet 54 OK, 12 fichiers ciblés,
  226 contrôles OK, 0 échec, dont images-reference 9 ; murs-suivis 29 OK.
- Non couvert : batterie complète sur cette version, Safari, Firefox, vrai téléphone.

## Batterie sur la version « cube et hauteur des murs » (31/12, Linux, Chromium à rendu logiciel)

- 124 fichiers : 112 dans cette série (1399 contrôles OK), 12 juste avant (226 OK), test complet 54 OK.
- 1 échec, `moteur-verifie` : le compactage avait coupé une ligne entre le guillemet et l'empreinte du lecteur 3D. Même valeur pour le navigateur. Assemblage corrigé, page
  identique à cette coupure près, relancé : 7 OK. 2 contrôles vidéo non vérifiables ici.

## Étape 4, lot 3 : contenu de l'exposition (01/01/2027, Linux, Chromium à rendu logiciel)

- Batterie entière sur la page livrée : 124 fichiers, test complet 54 OK, 55 tests de calcul OK, images de référence et projets anciens compris.
- 1 fichier en échec, `unitaires-geometrie` : ce test fournit un faux contenu au code découpé, sous l'ancien nom `works`. Test adapté sans retirer de contrôle, relancé : 13 OK.
- 2 contrôles vidéo non vérifiables ici (lecteur vidéo trop lent). Non testés : Safari, Firefox, vrai téléphone, vraie carte graphique.

## Étape 4, lot 4 : salle et toit (01/01/2027, Linux, Chromium à rendu logiciel)

- Batterie entière sur la page livrée : 125 fichiers, test complet 54 OK, 58 tests de calcul OK, images de référence et projets anciens compris. Durée : 1 h 20.
- 1 fichier en échec, `tableau-immobile` : le test lisait le sol sous son ancien nom `floor`. Nom ajouté à la table des anciens noms de `tests/outils.js`, aucun contrôle retiré,
  relancé : 19 OK. La page n'a pas changé.
- Nouveau test `demarrage-propre` : la galerie s'ouvre sans erreur ni avertissement, salle et meubles construits.
- 2 contrôles vidéo non vérifiables ici. Non testés : Safari, Firefox, vrai téléphone, vraie carte graphique.

## Étape 5 : moteur 3D (01/01/2027, Linux, Chromium à rendu logiciel)

- Batterie entière : 125 fichiers, 1626 contrôles ciblés OK, 4 en échec, test complet 54 OK, images de référence et projets anciens compris. Les 4 échecs :
  - `ombres` (1) : le test appelait la boucle d'affichage par un nom retiré. Test corrigé, même contrôle, relancé : 17 OK.
  - `une-fiche` (3, par intermittence) : vrai défaut, sans lien avec le moteur. Un clic très bref sur un cube finissait sur le sol, parce que le cube choisi est redessiné : le
    visiteur se mettait à marcher. Corrigé dans la page livrée, contrôle ajouté ; relancé 4 fois : 10 OK.
- Après cette correction, 8 fichiers relancés sur la page livrée : 77 contrôles OK, 0 échec. La batterie entière n'a pas été refaite sur cette page.
- 2 contrôles vidéo non vérifiables ici. Non testés : Safari, Firefox, vrai téléphone, vraie carte graphique.

## Étape 6 : galerie (01/01/2027, Linux, Chromium à rendu logiciel)

- Batterie entière : 125 fichiers, 1627 contrôles ciblés OK, 3 en échec, test complet 54 OK, images de référence et projets anciens compris.
- Les 3 échecs sont ceux de `une-fiche`, même défaut que dans la batterie de l'étape 5 (clic très bref sur un cube). Corrigé dans la page livrée ; 8 fichiers relancés dessus :
  64 contrôles OK, 0 échec. La batterie entière n'a pas été refaite sur cette page.
- 20 vues identiques à la version d'avant ; plus de 700 000 calculs comparés à l'ancien code, aucune différence.
- 2 contrôles vidéo non vérifiables ici. Non testés : Safari, Firefox, vrai téléphone, vraie carte graphique.

## Étape 7 : gestes et déplacements (01/01/2027, Linux, Chromium à rendu logiciel)

- Batterie entière : 126 fichiers, 1643 contrôles ciblés OK, 0 en échec, test complet 54 OK, gestes tactiles simulés compris.
- 2 contrôles vidéo non vérifiables ici. Non testés : Safari, Firefox, vrai téléphone, vraie carte graphique.

## Étape 8 : interface (01/01/2027, Linux, Chromium à rendu logiciel)

- Batterie entière : 126 fichiers, 1642 contrôles ciblés OK, 1 en échec, test complet 54 OK, images de référence et projets anciens compris.
- L'échec : page de 1,55 Mo sans le moteur 3D, pour une limite de 1,5 Mo (arrivée de React). Corrigé sans changer la limite : 1,47 Mo.
  `performances`, `moteur-verifie`, `video` et `video-montage` relancés sur la page corrigée : 34 contrôles OK, 0 échec.
- 2 contrôles vidéo non vérifiables ici. Non testés : Safari, Firefox, vrai téléphone, vraie carte graphique.

## Étapes 9 et 10, simplifications et page allégée (01/01/2027, Linux, Chromium à rendu logiciel)

- Une seule batterie entière sur la version finale : 126 fichiers, 1643 contrôles ciblés OK, 0 en échec, test complet 54 OK, 2 contrôles vidéo non vérifiables ici.
- 20 vues 3D (trois qualités, vitres, mobilier, ombres) : identiques au pixel près à la page de l'étape 7.
- Catalogue : identique. « Superposer » : mêmes images, à la barre de défilement qui s'efface près et à 1 niveau sur 255 dans deux images.
- Fiches du visiteur : seul écart, le bouton « Site » vide d'une œuvre sans site a disparu (défaut corrigé à l'étape 8).
- Géométrie et matières : 316 combinaisons de toits, meubles et salles et 35 plantes, 0 écart.
- Non testés : Safari, Firefox, vrai téléphone, vraie carte graphique, WebGPU, artefact ouvert dans l'application.

## Téléphone : ombres et ouverture d'un projet (01/01/2027, format téléphone simulé)

- Défaut reproduit : bord des ombres crénelé en qualité Économique, celle du téléphone. Les comparaisons d'images étaient faites en format ordinateur.
- Ouverture au doigt : 6 projets (v174 à v190 et `exemple.json`) ouverts, « Dernier projet » compris. Blocage signalé par l'utilisateur non reproduit.
- Tests ciblés après correction : 64 contrôles OK, 0 échec (ouvrir-telephone, ombres-niveaux, dernier-projet, menu-haut, demarrage-propre, ouvrir-sans-perdre, performances) ; 182 tests unitaires OK. Batterie entière non relancée.

## « Réalisme renforcé » dans les anciens projets (01/01/2027, Chromium à rendu logiciel)

- 21 séries ciblées : 203 contrôles OK, 0 échec (réalisme, ombres, images de référence, anciens projets, format, reprise, publication, mémoire, performances…).
- 182 tests unitaires OK. Batterie entière non relancée. Vrai téléphone non testé ici.

## Ombres près d'un mur, galerie vide sans introduction (01/01/2027, Chromium à rendu logiciel)

- 23 séries ciblées : 251 contrôles OK, 0 échec. 185 tests unitaires OK.
- Comparé sur images : chaise et cube à 40 cm d'un mur, salles de 12 et 24 m. Batterie entière non relancée. Vrai téléphone non testé.
- Bord dentelé vu sur une capture de téléphone, sous une chaise : non reproduit ici.

## Menu des ambiances, 10 nouvelles (01/01/2027, Chromium à rendu logiciel)

- 12 séries ciblées : 168 contrôles OK, 0 échec (nouvelle série `e2e/ambiances`, 7 contrôles). 185 tests unitaires OK.
- Images des 10 nouvelles ambiances regardées une à une, salle de 12 × 8 m. Batterie entière non relancée. Vrai téléphone non testé.

## Projecteurs : deux par tableau (01/01/2027, Chromium à rendu logiciel)

- 15 séries ciblées : 161 contrôles OK (nouvelle série `e2e/spots-tableaux`, 11 contrôles, et 5 tests unitaires : 190 en tout).
- `e2e/images-reference` : les 5 vues qui montrent des rails différaient, comme voulu ; références remplacées après accord, puis 9 contrôles OK.
- `e2e/une-fiche` échouait déjà sur la version précédente : le test visait le centre du meuble, ombre comprise. Visée corrigée, 10 contrôles OK.
- Batterie entière non relancée. Vrai téléphone non testé.

## Cadres des tableaux : 20 modèles (01/01/2027, Chromium à rendu logiciel)

- 18 séries ciblées : 334 contrôles OK, 0 échec (nouvelle série `e2e/cadres`, 14 contrôles, et 6 tests unitaires : 196 en tout).
- Images des 20 modèles regardées. Images de référence inchangées : les projets existants gardent le cadre simple.
- Non testés : vrai téléphone, fluidité avec beaucoup de cadres sculptés, batterie entière sur cette version.

## Batterie complète (01/01/2027, de 19 h 30 à 21 h 03, Chromium à rendu logiciel)

- Version testée : projecteurs et ambiances, sans les cadres (commit 56acc30). Test complet : 54 contrôles OK. 129 séries ciblées : 1667 contrôles OK, 2 en échec, 2 non vérifiables ici.
- Les 2 échecs, dans `e2e/marche-murs`, montraient un vrai défaut, intermittent : depuis Babylon.js 9.40, l'élan du visiteur n'était plus arrêté quand on le changeait de place (il glissait de 1 à 5 m).
- Corrigé (`arreterVisiteur`). Le test fixe la durée d'image et a un contrôle de plus, qui échoue sur l'ancienne version et passe sur la nouvelle. 13 séries relancées sur la version corrigée : 133 contrôles OK.
- Non testés : vrai téléphone, Safari, Firefox, vraie carte graphique.
- Cadres et arrêt du visiteur réunis : 14 séries, 127 contrôles OK, 0 échec.

## Même allure partout, regard arrêté, onglet « Affichage 3D » (01/01/2027, Chromium à rendu logiciel)

- Mesuré avant correction, flèche à l'écran tenue une seconde : 0,31 m à 20 images par seconde, 0,95 m à 60, 1,90 m à 120. Après : 0,93 à 0,95 m partout (`e2e/rythme`, 12 contrôles, et 3 tests unitaires : 199 en tout).
- 20 séries ciblées : 350 contrôles OK. `e2e/tableau-immobile` échouait d'abord : ses images simulées duraient 4 ms et non 1/60 s ; durée fixée dans le test, 6 passages sur 6, sur l'ancienne page comme sur la nouvelle.
- Onglet « Affichage 3D » : image avant et après identique, ordinateur et téléphone simulé.
- Environ 2 200 gestes au hasard : aucun défaut de la galerie. 24 ouvertures et 30 retouches avec les 20 cadres : aucun objet 3D laissé en mémoire.
- Non testés : vrai téléphone, écran à 120 images par seconde, batterie entière sur cette version.

## Fiche d'un tableau en React, vérification sur GitHub (01/01/2027, Chromium à rendu logiciel)

- Huit images avant et après (ordinateur et téléphone simulé, fiche simple et fiche remplie) : aucun pixel différent, une étiquette vide retirée mise à part.
- 12 séries ciblées : 226 contrôles OK. Dans `e2e/tableaux-ecartes`, le test change maintenant d'unité comme un utilisateur (il envoie l'événement du choix).
- Vérification automatique sur GitHub : réussie dès son premier passage.
- Non testés : vrai téléphone, batterie entière sur cette version.

## Batterie complète du 2 janvier 2027 (téléphone, réglages en React, publication)

Copie figée de la version dbc722f, Chromium, rendu 3D sans carte graphique.

- Tests ciblés : 133 fichiers, 1 712 contrôles OK, 6 en échec dans 3 fichiers. Test complet : 54 sur 54.
- `navigateurs-anciens` : vrai défaut, la page ne démarrait pas sans `Array.prototype.at` (Safari 15.3 et avant). Corrigé ; le test retire aussi `Object.hasOwn` et `findLastIndex`.
- `visiteur-cadre` : vrai défaut de la nouvelle allure du téléphone, le bouton ☰ restait en haut, sans fond. Corrigé ; les places attendues sont celles de la nouvelle barre.
- `audio` : le test appelait une fonction renommée. Adapté, sans changer ce qu'il contrôle.
- Après correction, relancés seuls et réussis : ces trois tests, projets-anciens, publication, telephone, menu-bas. La batterie entière n'a pas été relancée.
- Non vérifié : vrai téléphone, vrai Safari ancien, Firefox, vraie carte graphique.
