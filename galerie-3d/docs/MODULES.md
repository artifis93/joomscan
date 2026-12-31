# Modules

Chaque fonction de la galerie, où elle se trouve aujourd'hui dans `src/` et où elle ira pendant la refonte. Aucune fonction ne disparaît.
Les codes comme E05 désignent les contrôles de `tests/suite.js`.

| Fonctionnalité | Rôle | Emplacement actuel | Destination | Tests |
| --- | --- | --- | --- | --- |
| Démarrage et écran de chargement | Charge le moteur, la salle, puis lève le voile ; page de panne | `page/` chargement ; `rendu/` branchements | core/lifecycle, apps/web | T01, E16, moteur-verifie, visiteur-pannes, navigateurs-anciens |
| Outils communs, messages, journal, diagnostic | Notifications, erreurs, « Copier le diagnostic » | `commun/` outils | core, platform/diagnostics | diagnostic, erreurs-muettes, signal-etat |
| Texte d’introduction et bouton Entrer | Présentation avant la visite, avec jauge | `interface/` intro | ui/dialogs | introduction |
| Menu du haut et commandes | Fichier, Ajouter, Espace ; clavier | `interface/` menu-haut, onglets-couleurs | ui/menus, ui/components | menu-haut, menu-bas, commandes-visibles, boutons-actifs, touches, mode-sombre, champs-limites, saisies-hors-limites, une-fiche |
| Présentation « À propos » | Éditeur de texte mis en forme et fenêtre visiteur | `interface/` a-propos, editeur-texte | ui/dialogs | T08, justifier |
| Choisir un espace | Catalogue de salles, aperçus, maquette | `salle/` choisir-espace, formes | gallery/rooms, ui/dialogs | E02, catalogue, changer-salle, couleur-espace |
| Murs et sol | Géométrie, textures, image personnelle, plinthes, couleurs | `salle/` geometrie, murs-sol, texture-perso, reglages | gallery/walls, gallery/floors, assets/textures | E04, E05, plinthes, murs-courbes, murs-suivis, salle-abimee |
| Portes, fenêtres, ouvertures | Percements, vitrages, linteaux | `salle/` fenetres, verre ; `plan2d/` fenetres, renfoncements | gallery/openings, render-engine/materials | fenetre-et-reperes, ouvertures, linteaux, vitre-transparente, percer-glisser, percer-travers |
| Toits et plafonds | Verrières, halle, lanterneau, puits, poutres, raccords | `toit/` toit, earcut, reglages, halle, formes-realistes, plafonds-matieres, plafonds-puits, plafonds-halle, plafonds-detailles, plafonds-poutres, raccord | gallery/ceilings (ajout) | E06, etat-toit, toits-plan, reglages-plafonds, lanterneau, raccord-toit, raccord-mur-toit |
| Luminaires et lumière du jour | Spots, rails, gorges, lignes, ciel | `toit/` plafonds-luminaires, lumieres-lineaires | render-engine/lighting | lumieres-lignes, luminaires-accroches, lumiere-verrieres |
| Tableaux | Import d’images, accrochage, cadre, passe-partout, ordre | `oeuvres/` oeuvres, emplacements, fiche | gallery/artworks, ui/panels | T02, T04, import-images, depot-et-reprise, fiche-suit-tableau, tableaux-ecartes, tableau-immobile, noms-fichiers, fiche-telephone, copies |
| Tableaux superposés (piles) | Plusieurs tableaux au même emplacement | `oeuvres/` piles, superposer | gallery/artworks | piles, superposer-passe-partout |
| Œuvres vidéo | Vidéo au mur, lecteur flottant | `oeuvres/` videos | gallery/artworks, assets/loaders | video |
| Parcours audio | Un MP3 par tableau, casque au mur | `oeuvres/` audio | gallery/artworks, ui/components | audio |
| Textes et affiches aux murs | Textes accrochés, polices, couleurs | `oeuvres/` textes | gallery/artworks | E08, textes-taille, fichier-piege |
| Liste des tableaux et Excel | Tableur, import et export .xlsx, ordre | `oeuvres/` liste-oeuvres, fiches-excel | ui/panels, assets/processors | liste-oeuvres, liste-deplacer, liste-numerotee, fiches-excel |
| Mobilier | Chaises, tables, fauteuils, canapés, bancs, objets, familles, fiche | `mobilier/` depart, chaises-tables, chaises-bois, table, fauteuil, objets, banc, canapes, canapes-design, fauteuils-chaises-v188, familles, fiche | gallery/furniture (ajout), ui/panels | E07, nouveaux-meubles, fiche-meubles, mobilier-outils, matieres-objets, mobilier-abime |
| Plantes | Plantes et pots détaillés | `mobilier/` plantes, plantes-detaillees | gallery/furniture (ajout) | nouveaux-meubles |
| Cubes, vitrine et objets 3D importés | GLB, OBJ, STL, 3DS, PLY… | `mobilier/` formes-importees | assets/loaders, gallery/furniture | formes-3d, vitrine, cube-enregistrement |
| Déplacer à la souris en 3D | Choisir, glisser, tourner un objet | `commun/` souris-3d ; `mobilier/` deplacer | interaction/selection, interaction/manipulation | glisser-3d, objets-souris |
| Visite et visite guidée | Marche, collisions, minimap, fiche visiteur | `visite/` visite, boutons | interaction/navigation, ui/panels | T05, visite-guidee, marche-murs, visiteur-cadre |
| Téléphone et tablette | Gestes tactiles, adaptation à l’écran | `visite/` appareils, tactile | interaction/controls, platform/hardware | M01, commandes-visibles, fiche-telephone |
| Français et anglais | Bascule de langue, traduction à la publication | `projet/` traduction | core/types, export (ajout) | anglais, visiteur-langues, traduction |
| Plan 2D : dessin | Formes, sélection, rotation, arrondis, combinaisons, calque image | `plan2d/` plan, plan-dessin, pathfinder, modele, souris, champs, panneaux, orientation, couleurs, cotes | gallery/layout, ui/plan2d (ajout) | E09, selection-2d, rotation-arrondis, angle-droit, calque-pathfinder, arrondis-et-murs-courts, arrondis-et-numeros, couleurs-barre, murs-sens, unitaires-geometrie |
| Plan 2D : emplacements | Répartition et espacement des tableaux | `plan2d/` plan-emplacements, plan-accrochage | gallery/layout | emplacements-plan, espacement-voisins |
| Plan 2D : mobilier | Placer et colorer les meubles vus de dessus | `plan2d/` mobilier | gallery/layout, ui/plan2d (ajout) | mobilier-2d, mobilier-et-murs |
| Plan 2D : menus, onglets, aperçu 3D | Barre de menus, outils groupés, historique | `plan2d/` barre-menus, onglets, outils-familles, historique | ui/plan2d (ajout), ui/menus | menu-plan, onglets-plan, apercu-3d |
| Enregistrer, ouvrir | Fichier .json numéroté, réparé, migré | `projet/` format, projet, enregistrer-sous, ouvrir | projects/serialization, projects/validation | E11, E12, format-seul, format-projet, enregistrer-fichier, fichier-incomplet, autre-projet, chargements-croises |
| Sauvegarde automatique et reprise | Par onglet, dans le navigateur | `projet/` sauvegarde-auto | projects/persistence, platform/storage | E13, reprise-auto, sauvegarde-images, deux-onglets, dernier-projet, ouvrir-sans-perdre |
| Annuler (Ctrl+Z) | Défait la dernière action | `projet/` annuler | core/application | annuler |
| Publier sur un site | Dossier ZIP, WordPress, Joomla, page visiteur | `projet/` publier | export/site (ajout) | E14, V01, publication |
| Exporter en vidéo | Montage, génériques, 21 polices, logos, MP4 | `video/` montage, cartons, polices, export, panneau | export/video (ajout), ui/dialogs | export-video, video-textes, video-montage |
| Rendu réaliste | Ombres, reflets, ambiances, effets, réflexion du sol | `rendu/` scene, photo, ombres, ambiances | render-engine (scene, shadows, reflections, lighting) | realisme, ombres, reinitialiser-rendu, miroir-sol, reflets-salle, reflets-reseau |
| Fluidité et mémoire | Rendu au repos, résolution adaptée, grandes photos | `rendu/` repos, lissage, grandes-photos | render-engine/performance | rendu-repos, lissage-3d, grandes-photos, memoire-3d, ressources, performances |
