# Galerie 3D — copie de sauvegarde du projet

Copie de la version **v190** de la galerie : la v189 (artefact Claude
« Galerie 3D v189 »), des corrections (liste dans `TESTS.md`, section
« Corrections après la v189 ») et, dans le plan 2D, une barre de menus façon
Illustrator, une fenêtre d'aperçu 3D et un panneau « Formes » (section « v190 »). L'empreinte SHA-256 de `index.html` est
`748b0704a8a0329d1d06e216adf84a5c08150bd25582dc56babb219048449500`.

## Contenu

| Chemin | Rôle |
|---|---|
| `index.html` | La galerie complète, prête à l'emploi : éditeur, visite, plan 2D et publication. Un seul fichier d'environ 7 Mo, moteur 3D compris : il fonctionne sans Internet. |
| `sp/*.jpg` | Les 28 vignettes de la fenêtre « Choisir un espace ». Elles doivent rester dans un dossier `sp/` à côté d'`index.html`. |
| `apps/web/` | La page : `page.html`, `fin.html`, et `overlay.html`, l'écran de chargement (texte d'introduction et jauge). |
| `packages/` | Le code, rangé par domaine : `core`, `render-engine`, `gallery` (salle, murs, plafonds, œuvres, mobilier), `interaction`, `ui` (menus, fenêtres, plan 2D, styles), `assets`, `projects`, `export` (site, vidéo), `platform`. Détail dans `docs/MODULES.md`. |
| `packages/assets/textures/`, `fonts/` | Les textures (tissu, relief du tissu, mur blanc) et les polices de la vidéo (licence OFL). L'assemblage les écrit dans `index.html`, qui reste un fichier unique. |
| `vendor/` | Les fichiers officiels, jamais modifiés : Babylon.js 9.40.0 et son lecteur de formes 3D (licence Apache 2.0), l'image des reflets (`reflets.env`, Babylon.js Assets, licence CC BY 4.0), mp4-muxer (MIT), pdf.js (Apache 2.0), earcut (ISC). L'assemblage les écrit dans `index.html` ; « Publier » met le moteur 3D à part, dans le dossier `moteur/` du site. |
| `packages/export/video/` | « Exporter en vidéo » : `montage.js` (chemin de la caméra et durées), `cartons.js` (génériques), `export.js` (images, son, fichier .mp4), `panneau.js` (la fenêtre). |
| `vite.config.mts`, `outils/page.mts` | L'assemblage par Vite en un seul `index.html` (`npm run assembler`). Notre code et nos styles sont compactés, pas le moteur. Outils installés une fois par `npm ci`. |
| `apps/web/ordre.txt` | La liste des fichiers `.js`, dans leur ordre d'exécution. |
| `docs/` | Documentation de développement : architecture, modules, décisions, feuille de route de la refonte. |
| `outils/` | Contrôle des liens entre les fichiers de `packages/` (`npm run lint`). |
| `TESTS.md` | Le rapport du test complet. |
| `CLAUDE.md` | Les règles de travail lues par chaque session de Claude Code : construire la page, quels tests lancer, comment sauvegarder. |
| `tests/` | La batterie de tests automatiques (`suite.js`, puis les tests ciblés rangés dans `unit`, `e2e`, `e2e-plan2d`, `integration` et `performance`) et ses images d'essai. `lancer-express.sh` : test express après chaque modification (environ 25 minutes, 5 avec `SANS_SUITE=1`) ; `lancer-tout.sh` : la batterie complète. Mode d'emploi dans `TESTS.md`. |

## Utilisation

- **Faire une vidéo de l’exposition** : « Fichier › Exporter en vidéo… ». On choisit où elle sera publiée (l’image s’adapte :
  paysage, vertical ou carré), les génériques de début et de fin, le temps devant chaque tableau et la musique ; la durée est
  annoncée avant le calcul. L’encodage H.265 n’existe que sur certains appareils : ailleurs la vidéo est en H.264 (ou VP9).
  Textes : 21 polices écrites dans la page (`packages/assets/fonts/`, licence OFL) ou importées, avec taille, couleur, contour, fond et
  place ; logos SVG, PNG ou AI (compatible PDF, lu par pdf.js) sur les cartons. La page publiée n’emporte pas ces outils.
  La musique n’est pas enregistrée avec le projet, et les œuvres vidéo ne sont pas synchronisées dans le film.
- **Ouvrir la galerie sur votre ordinateur** : double-cliquez sur `index.html`
  (Chrome ou Edge conseillés). Aucun accès à Internet n'est nécessaire. Seule
  exception : une forme 3D importée dont le fichier est compressé (Draco, KTX2)
  demande encore un outil de lecture au site de Babylon.js.
- **Mettre une exposition sur un site** : ouvrez la galerie, puis cliquez sur
  « Publier sur un site » et suivez les étapes.
- **Version anglaise** : au moment de créer le dossier à publier, vos textes (présentation, fiches, textes sur
  les murs, introduction, titre de l'exposition) sont traduits en anglais. Les titres des œuvres ne le sont pas.
  La traduction demande l'artefact Claude (avec votre accord, sur votre compte) ou Chrome sur ordinateur ;
  ailleurs le dossier est créé en français et la galerie le dit. Un anglais retouché par vous est gardé tant
  qu'il vient de vous ; une traduction automatique est refaite quand le français change. Relisez avant de diffuser.
- **Plusieurs ouvertures** : dans le plan 2D, avec l'outil Ouverture, un clic sur un mur en ajoute une (jusqu'au sol,
  sans cadre ni vitre). On la glisse, on tire ses extrémités, Suppr la retire. L'ouverture principale reste à part.
- **Percer en travers** : Formes › Percer, « Sens du perçage » X ou Z : un trou rectangulaire à travers une cloison ou
  un volume posé dans la pièce. Pas les murs de la pièce (outil Fenêtre) ni les formes rondes.
- **Parcours audio** : dans la fiche d'un tableau, « Ajouter un audio (MP3) » (15 Mo au plus). Le visiteur voit
  alors un casque à droite du cadre, près du coin du bas (le toucher lance le son), sur la fiche, à côté des flèches et dans la liste des œuvres. La visite guidée ne lance pas les
  sons d'elle-même.
- **Remplir les fiches des tableaux** : « Ajouter », puis « Liste des tableaux… ».
  La liste s'enregistre en feuille Excel et se relit.
  Pour changer l’ordre de l’exposition, glissez une ligne par sa poignée.
- **Recevoir les demandes d'information** : écrivez votre adresse dans l'onglet
  « Expo ». Pour l'avoir d'office dans chaque nouvelle exposition, mettez-la dans la
  ligne `<meta name="g3d-contact" content="">` de votre copie d'`index.html`
  (l'empreinte ci-dessus change alors).
- **Vos expositions** sont dans les fichiers `.json` créés par le bouton
  « Enregistrer ». Ils ne font pas partie de cette copie : gardez-les à part,
  par exemple sur une clé USB ou dans un espace de stockage en ligne.
