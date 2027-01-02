# Modules

Chaque fonction de la galerie et les fichiers qui la portent. Un fichier qui mêle encore la 3D et l'interface est rangé selon son rôle
principal ; il sera séparé aux étapes 6 à 8.
Les codes comme E05 désignent les contrôles de `tests/suite.js`.

| Fonctionnalité | Rôle | Emplacement dans `packages/` | Tests |
|---|---|---|---|
| Démarrage et écran de chargement | Charge le moteur, la salle, puis lève le voile ; page de panne | `core/lifecycle/` chargement, branchements | T01, E16, moteur-verifie, visiteur-pannes, navigateurs-anciens |
| Outils communs, messages, journal, diagnostic | Notifications, erreurs, « Copier le diagnostic » | `core/application/` outils, anciens-navigateurs (TypeScript, chargé en premier) | navigateurs-anciens, diagnostic, erreurs-muettes, signal-etat |
| Projecteurs des tableaux | Deux par tableau, sur les rails, et leur lueur sur le mur | `gallery/artworks/` spots-tableaux, `render-engine/lighting/` spots | spots-tableaux, luminaires-accroches |
| Cadres des tableaux | 20 moulures en 3D, finitions, reflets, patine, relief | `gallery/artworks/` cadres (formes), cadres-matieres ; `ui/panels/` cadres, `ui/edition/` choix-cadre | cadres |
| Ambiances prêtes à l’emploi | Menu de 17 décors : sol, murs, plafond, éclairage, plinthes, mobilier | `ui/panels/` ambiances, reglages-murs | ambiances, reinitialiser-rendu |
| Texte d’introduction et bouton Entrer | Présentation avant la visite, avec jauge | `ui/dialogs/` intro | introduction |
| Menu du haut et commandes | Fichier, Ajouter, Espace ; clavier | `ui/menus/` menu-haut ; `ui/components/` onglets-couleurs | menu-haut, menu-bas, commandes-visibles, boutons-actifs, touches, mode-sombre, champs-limites, saisies-hors-limites, une-fiche |
| Présentation « À propos » | Éditeur de texte mis en forme et fenêtre visiteur | `ui/dialogs/` a-propos, `ui/visiteur/` a-propos (React) ; `ui/components/` editeur-texte, taille-affiche | T08, justifier |
| Choisir un espace | Catalogue de salles, aperçus, maquette | `gallery/rooms/` choisir-espace, vignettes-espaces, formes, salles-toutes-faites (TypeScript), refaire | E02, catalogue, changer-salle, couleur-espace |
| Murs et sol | Géométrie, textures, image personnelle, plinthes, couleurs | `gallery/architecture/` geometrie ; `gallery/walls/` murs, suites, surfaces, tenir (TypeScript), mesures, murs-sol, tenir, reperes ; `ui/edition/` reglages-murs (TypeScript) ; `ui/panels/` reglages-murs | E04, E05, identifiants, plinthes, murs-courbes, murs-suivis, salle-abimee |
| Portes, fenêtres, ouvertures | Percements, vitrages, linteaux | `gallery/openings/` percages, limites (TypeScript), fenetres ; `render-engine/materials/` verres (TypeScript), verre ; `ui/plan2d/` fenetres, renfoncements | fenetre-et-reperes, ouvertures, linteaux, vitre-transparente, fenetre-souris, percer-glisser, percer-travers |
| Toits et plafonds | Verrières, halle, lanterneau, puits, poutres, raccords | `gallery/ceilings/` convenance, reglages (TypeScript), toit, formes-toit, etat-toit, formes-realistes, plafonds-matieres, plafonds-puits, plafonds-halle, plafonds-detailles, plafonds-poutres, raccord ; `vendor/` earcut ; `ui/panels/` reglages-toit | E06, etat-toit, toits-plan, reglages-plafonds, lanterneau, raccord-toit, raccord-mur-toit |
| Luminaires et lumière du jour | Spots, rails, gorges, lignes, ciel | `render-engine/lighting/` plafonds-luminaires, lumieres-lineaires | lumieres-lignes, luminaires-accroches, lumiere-verrieres |
| Tableaux | Import d’images, accrochage, cadre, passe-partout, ordre | `gallery/artworks/` placement (TypeScript), oeuvres, emplacements, ajouter ; `assets/processors/` noms-fichiers (TypeScript) ; `ui/panels/` fiche-oeuvre | T02, T04, import-images, depot-et-reprise, fiche-suit-tableau, tableaux-ecartes, tableau-immobile, noms-fichiers, fiche-telephone, copies |
| Tableaux superposés (piles) | Plusieurs tableaux au même emplacement | `gallery/artworks/` piles ; `ui/panels/` superposer, `ui/edition/` catalogue (React) | piles, superposer-passe-partout |
| Œuvres vidéo | Vidéo au mur, lecteur flottant | `gallery/artworks/` videos ; `ui/components/` lecteur-video | video |
| Parcours audio | Un MP3 par tableau, casque au mur | `gallery/artworks/` audio | audio |
| Textes et affiches aux murs | Textes accrochés, polices, couleurs | `gallery/artworks/` textes | E08, textes-taille, fichier-piege |
| Liste des tableaux et Excel | Tableur, import et export .xlsx, ordre | `ui/panels/` liste-oeuvres ; `assets/processors/` et `ui/panels/` fiches-excel | liste-oeuvres, liste-deplacer, liste-numerotee, fiches-excel |
| Allure du téléphone | Feuille de réglages, onglets et barre de visite en bas (téléphone debout) | `ui/components/` telephone ; `ui/styles/` telephone.css | telephone, fiche-telephone, gestes-tactiles |
| Mobilier | Chaises, tables, fauteuils, canapés, bancs, objets, familles, fiche | `gallery/furniture/` places, catalogue (TypeScript), ajouter, poses, depart, chaises-tables, chaises-bois, matieres-meuble, objets, banc, canapes, canapes-design, fauteuils-chaises-v188 ; `ui/edition/` catalogue-mobilier (TypeScript) ; `ui/panels/` mobilier, fiche-meuble | E07, nouveaux-meubles, fiche-meubles, mobilier-outils, matieres-objets, mobilier-abime |
| Plantes | Plantes et pots détaillés | `gallery/furniture/` plantes, plantes-detaillees | nouveaux-meubles |
| Cubes, vitrine et objets 3D importés | GLB, OBJ, STL, 3DS, PLY… | `gallery/furniture/` cubes ; `assets/loaders/` et `gallery/furniture/` formes-importees | formes-3d, vitrine, cube-enregistrement |
| Déplacer à la souris en 3D | Choisir, glisser, tourner un objet | `gallery/rooms/` choix ; `interaction/selection/` souris-3d ; `interaction/manipulation/` deplacer, au-sol, au-mur (TypeScript) ; `ui/panels/` edition-mobilier | glisser-3d, objets-souris, une-fiche |
| Visite et visite guidée | Marche, collisions, minimap, fiche visiteur | `interaction/navigation/` visite, marche, boutons, cadrage (TypeScript) ; `ui/menus/` menu-visiteur ; `ui/panels/` fiche-visiteur, mini-plan | T05, visite-guidee, marche-murs, visiteur-cadre |
| Téléphone et tablette | Gestes tactiles, adaptation à l’écran | `platform/hardware/` appareils ; `interaction/controls/` tactile, doigts (TypeScript) ; `interaction/navigation/` gestes, recentrage (TypeScript) | gestes-tactiles, M01, commandes-visibles, fiche-telephone |
| Fiches des objets (texte, cube, fauteuil, table, meubles) | Une seule fenêtre à onglets pour tous | `ui/panels/` fiches-objets, fiche-meuble ; `ui/edition/` fiche-objet (React) ; `ui/react/` champs, couleurs, icones, monter | fiche-meubles, matieres-objets, champs-limites, saisies-hors-limites, une-fiche, commandes-visibles |
| Catalogue des œuvres | Liste des œuvres, accrocher, supprimer | `ui/panels/` exposition ; `ui/edition/` catalogue (React) | menu-bas, piles |
| Accès de l’interface à la 3D | Caméra, recentrage, aperçu 3D, couleurs des meubles : l’interface passe par ces fichiers et n’appelle jamais Babylon.js | `render-engine/scene/` acces ; `interaction/navigation/` centre ; `gallery/rooms/` apercu-3d ; `gallery/furniture/` matieres-meuble ; `gallery/walls/` proportions-image | apercu-3d, mobilier-outils |
| Français et anglais | Bascule de langue, traduction à la publication | `core/application/` langue ; `ui/components/` langue ; `export/site/` traduction | anglais, visiteur-langues, traduction |
| Plan 2D : dessin | Formes, sélection, rotation, arrondis, combinaisons, calque image | `ui/plan2d/` plan, plan-dessin, souris, champs, panneaux, orientation, couleurs, cotes, accrochage, modifier ; `gallery/layout/` formes, pathfinder, arrondis, renfoncements, murs-plan, numeros, formes-parametriques (TypeScript), modele ; `projects/history/` journal (TypeScript) ; `core/geometry/` polygones (TypeScript) | E09, selection-2d, rotation-arrondis, angle-droit, calque-pathfinder, arrondis-et-murs-courts, arrondis-et-numeros, couleurs-barre, murs-sens, unitaires-geometrie |
| Plan 2D : emplacements | Répartition et espacement des tableaux | `gallery/layout/` reperes (TypeScript), emplacements ; `ui/plan2d/` emplacements | emplacements-plan, espacement-voisins |
| Plan 2D : mobilier | Placer et colorer les meubles vus de dessus | `ui/plan2d/` mobilier | mobilier-2d, mobilier-et-murs |
| Plan 2D : menus, onglets, aperçu 3D | Barre de menus, outils groupés, historique | `ui/plan2d/` barre-menus, panneau-formes, onglets, outils-familles, historique, panneaux-plan (React : historique, arrondis, renfoncement) | menu-plan, onglets-plan, apercu-3d |
| Enregistrer, ouvrir | Fichier .json numéroté, réparé, migré | `core/types/` projet (TypeScript) ; `projects/serialization/` format (TypeScript), projet ; `projects/persistence/` enregistrer-sous, ouvrir ; `core/lifecycle/` exposition-neuve | E11, E12, format-seul, format-projet, enregistrer-fichier, fichier-incomplet, autre-projet, chargements-croises |
| Sauvegarde automatique et reprise | Par onglet, dans le navigateur | `projects/persistence/` sauvegarde-auto | E13, reprise-auto, sauvegarde-images, deux-onglets, dernier-projet, ouvrir-sans-perdre, ouvrir-telephone |
| Annuler (Ctrl+Z) | Défait la dernière action | `core/application/` annuler | annuler |
| Publier sur un site | Dossier ZIP, WordPress, Joomla, page visiteur | `export/site/` images, integration, fenetre-publier, traduction (TypeScript), publier, traduction (liens avec la galerie) ; `projects/persistence/` zip (TypeScript) | E14, V01, publication |
| Exporter en vidéo | Montage, génériques, 21 polices, logos, MP4 | `export/video/` montage, cartons, polices, logos, encodage, son, reglages, champs-video, fenetre-video (TypeScript et React), polices (liens avec la page), export (la 3D image par image), panneau (liens avec la galerie) | export-video, video-textes, video ; unitaires : montage, polices, logos, encodage, reglages |
| Rendu réaliste | Ombres, reflets, ambiances, effets, matières | `render-engine/` : `lighting/` et `reflections/`, `effects/`, `materials/` (TypeScript) ; `scene/` scene, photo et `shadows/` ombres les relient aux réglages ; `ui/panels/` ambiances | realisme, ombres, reinitialiser-rendu, miroir-sol, reflets-salle, reflets-reseau |
| Moteur, caméra, fluidité et mémoire | Création, boucle d'affichage, repos, résolution adaptée, interruption de la carte graphique, grandes photos | `render-engine/engine/` et `camera/` (TypeScript) ; `render-engine/performance/` repos, nettete, grandes-photos | rendu-repos, lissage-3d, grandes-photos, memoire-3d, ressources, performances |

## Anciens chemins

Avant le 31/12/2026, le code était dans `src/`. Les sections anciennes de `TESTS.md` et de `audit/` citent ces chemins.

| Avant (`src/`) | Maintenant (`packages/`) |
|---|---|
| commun/outils | core/application/outils |
| commun/souris-3d | interaction/selection/souris-3d |
| interface/a-propos | ui/dialogs/a-propos |
| interface/editeur-texte | ui/components/editeur-texte |
| interface/intro | ui/dialogs/intro |
| interface/menu-haut | ui/menus/menu-haut |
| interface/onglets-couleurs | ui/components/onglets-couleurs |
| mobilier/banc | gallery/furniture/banc |
| mobilier/canapes | gallery/furniture/canapes |
| mobilier/canapes-design | gallery/furniture/canapes-design |
| mobilier/chaises-bois | gallery/furniture/chaises-bois |
| mobilier/chaises-tables | gallery/furniture/chaises-tables |
| mobilier/depart | gallery/furniture/depart |
| mobilier/deplacer | interaction/manipulation/deplacer |
| mobilier/familles | gallery/furniture/catalogue, ui/edition/catalogue-mobilier (TypeScript) |
| mobilier/fauteuil | ui/panels/fiches-objets |
| mobilier/fauteuils-chaises-v188 | gallery/furniture/fauteuils-chaises-v188 |
| mobilier/fiche | ui/panels/fiche-meuble |
| mobilier/formes-importees | assets/loaders/formes-importees (lecture), gallery/furniture/formes-importees (meubles) |
| mobilier/objets | gallery/furniture/objets |
| mobilier/plantes | gallery/furniture/plantes |
| mobilier/plantes-detaillees | gallery/furniture/plantes-detaillees |
| mobilier/table | ui/panels/fiches-objets |
| oeuvres/audio | gallery/artworks/audio |
| oeuvres/emplacements | gallery/artworks/emplacements |
| oeuvres/fiche | ui/panels/fiche-oeuvre |
| oeuvres/fiches-excel | assets/processors/fiches-excel (lecture), ui/panels/fiches-excel |
| oeuvres/liste-oeuvres | ui/panels/liste-oeuvres |
| oeuvres/oeuvres | gallery/artworks/oeuvres |
| oeuvres/piles | gallery/artworks/piles |
| oeuvres/superposer | ui/panels/superposer |
| oeuvres/textes | gallery/artworks/textes |
| oeuvres/videos | gallery/artworks/videos |
| page/chargement | core/lifecycle/chargement |
| plan2d/barre-menus | ui/plan2d/barre-menus |
| plan2d/champs | ui/plan2d/champs |
| plan2d/cotes | ui/plan2d/cotes |
| plan2d/couleurs | ui/plan2d/couleurs |
| plan2d/fenetres | ui/plan2d/fenetres |
| plan2d/historique | ui/plan2d/historique |
| plan2d/mobilier | ui/plan2d/mobilier |
| plan2d/modele | gallery/layout/modele (calculs), ui/plan2d/modifier |
| plan2d/onglets | ui/plan2d/onglets |
| plan2d/orientation | ui/plan2d/orientation |
| plan2d/outils-familles | ui/plan2d/outils-familles |
| plan2d/panneaux | ui/plan2d/panneaux |
| plan2d/pathfinder | gallery/layout/pathfinder.ts |
| plan2d/plan | ui/plan2d/plan |
| plan2d/plan-accrochage | ui/plan2d/accrochage |
| plan2d/plan-dessin | ui/plan2d/plan-dessin |
| plan2d/plan-emplacements | gallery/layout/emplacements (calculs), ui/plan2d/emplacements |
| plan2d/renfoncements | ui/plan2d/renfoncements |
| plan2d/souris | ui/plan2d/souris |
| projet/annuler | projects/history/annuler |
| projet/enregistrer-sous | projects/persistence/enregistrer-sous |
| projet/format | projects/serialization/format |
| projet/ouvrir | projects/persistence/ouvrir |
| projet/projet | projects/serialization/projet |
| projet/publier | export/site/publier |
| projet/sauvegarde-auto | projects/persistence/sauvegarde-auto |
| projet/traduction | export/site/traduction |
| rendu/ambiances | ui/panels/ambiances, ui/panels/reglages-objet |
| rendu/branchements | core/lifecycle/branchements |
| rendu/grandes-photos | render-engine/performance/grandes-photos |
| rendu/lissage | render-engine/engine/nettete.ts |
| rendu/ombres | render-engine/shadows/ombres |
| rendu/photo | render-engine/scene/photo |
| rendu/repos | render-engine/performance/repos |
| rendu/scene | render-engine/scene/scene |
| salle/choisir-espace | gallery/rooms/choisir-espace |
| salle/fenetres | gallery/openings/fenetres |
| salle/formes | gallery/rooms/formes |
| salle/geometrie | gallery/architecture/geometrie |
| salle/murs-sol | gallery/walls/murs-sol |
| salle/reglages | ui/edition/reglages-murs, reglages-structure (TypeScript), ui/panels/reglages-structure, ui/components/champs-chiffres |
| salle/texture-perso | ui/edition/reglages-murs (TypeScript) |
| salle/verre | render-engine/materials/verre |
| toit/earcut | `vendor/earcut` |
| toit/formes-realistes | gallery/ceilings/formes-realistes |
| toit/halle | ui/edition/reglages-toit (TypeScript) |
| toit/lumieres-lineaires | render-engine/lighting/lumieres-lineaires |
| toit/plafonds-detailles | gallery/ceilings/plafonds-detailles |
| toit/plafonds-halle | gallery/ceilings/plafonds-halle |
| toit/plafonds-luminaires | render-engine/lighting/plafonds-luminaires |
| toit/plafonds-matieres | gallery/ceilings/plafonds-matieres |
| toit/plafonds-poutres | gallery/ceilings/plafonds-poutres |
| toit/plafonds-puits | gallery/ceilings/plafonds-puits |
| toit/raccord | gallery/ceilings/raccord |
| toit/reglages | ui/panels/reglages-toit |
| toit/toit | gallery/ceilings/toit |
| video/cartons | export/video/cartons (TypeScript) |
| video/export | export/video/export, encodage, son (TypeScript) |
| video/montage | export/video/montage (TypeScript) |
| video/panneau | export/video/panneau, fenetre-video, reglages (TypeScript) |
| video/polices | export/video/polices, logos (TypeScript) |
| visite/appareils | platform/hardware/appareils |
| visite/boutons | interaction/navigation/boutons |
| visite/tactile | interaction/controls/tactile |
| visite/visite | interaction/navigation/visite |
