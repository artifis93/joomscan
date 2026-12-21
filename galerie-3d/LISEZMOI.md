# Galerie 3D — copie de sauvegarde du projet

Copie de la version **v190** de la galerie : la v189 (artefact Claude
« Galerie 3D v189 »), des corrections (liste dans `TESTS.md`, section
« Corrections après la v189 ») et, dans le plan 2D, une barre de menus façon
Illustrator, une fenêtre d'aperçu 3D et un panneau « Formes » (section « v190 »). L'empreinte SHA-256 de `index.html` est
`b7eb1d3b10fbde96aaa033913c6da8920896e5f697500f64b64f5b0e37faa322`.

## Contenu

| Chemin | Rôle |
|---|---|
| `index.html` | La galerie complète, prête à l'emploi : éditeur, visite, plan 2D et publication. Un seul fichier d'environ 1 Mo. |
| `sp/*.jpg` | Les 28 vignettes de la fenêtre « Choisir un espace ». Elles doivent rester dans un dossier `sp/` à côté d'`index.html`. |
| `src/` | Les morceaux de code séparés, pour les modifier plus facilement. `base.html` est le cœur du programme. `overlay.html` est l'animation d'ouverture. `ins_block.js` et `real5.js` à `real9.js` sont les ajouts successifs (`real9.js` : menus du plan 2D, aperçu 3D, panneau Formes). |
| `src/build.sh` | Script qui recolle les morceaux de `src/` en un `index.html`. |
| `TESTS.md` | Le rapport du test complet. |
| `tests/` | La batterie de tests automatiques (`suite.js`, Playwright) et ses images d'essai. Mode d'emploi dans `TESTS.md`. |

## Utilisation

- **Ouvrir la galerie sur votre ordinateur** : double-cliquez sur `index.html`
  (Chrome ou Edge conseillés). Il faut un accès à Internet pour charger le
  moteur 3D Babylon.js.
- **Mettre une exposition sur un site** : ouvrez la galerie, puis cliquez sur
  « Publier sur un site » et suivez les étapes.
- **Vos expositions** sont dans les fichiers `.json` créés par le bouton
  « Enregistrer ». Ils ne font pas partie de cette copie : gardez-les à part,
  par exemple sur une clé USB ou dans un espace de stockage en ligne.
