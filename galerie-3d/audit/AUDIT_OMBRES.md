# Audit des ombres — 31/12/2026

Relevé sur la page actuelle, sans modification du code des ombres. Mesures : Linux, Chromium **sans carte graphique** ; les temps ne valent
qu'entre eux. Salle d'essai 12 × 8 m, 6 meubles, 6 tableaux, une fenêtre, « Réalisme renforcé » coché, qualité haute.

Moteur installé : **Babylon.js 9.40.0** (la mission parlait de la 6.49.0, remplacée depuis). Les techniques demandées (PCF, Poisson,
ombres à contact durci, cascades, SSAO2) existent dans la 9.40.0. Aucun retour en arrière ni changement de moteur prévu.

## Ce qui existe

| Élément | Relevé |
|---|---|
| Lumières | 1 ambiante, 1 soleil, 1 projecteur par fenêtre (4 au plus), 2 projecteurs par tableau |
| Cartes d'ombres | 4 : soleil 512 px (PCF, haute qualité), 3 projecteurs de tableaux 1024 px (contact durci) |
| Projettent (soleil) | 205 objets : mobilier, cubes, structure de certains toits ; pas les murs |
| Reçoivent une ombre | 10 objets sur 293 : sol, murs, quelques plafonds. **Pas le mobilier courant ni les tableaux** |
| Ombre au sol des meubles | image calculée d'après la forme, posée au sol (`shadows/ombres.js`) |
| Occlusion ambiante | SSAO2, en qualité haute seulement |
| Mise à jour | cartes figées au repos, refaites en continu 1,5 s après chaque clic ou touche |

| Temps d'une image | ms |
|---|---|
| Normal, cartes figées | 612 |
| Cartes refaites à chaque image | 634 |
| Sans aucune carte d'ombre | 576 |
| Sans SSAO (cartes figées) | 410 |

Les cartes d'ombres coûtent donc peu (environ 6 %) ; la SSAO, un tiers de l'image.

## Diagnostic

1. **Deux ombres pour un même meuble.** Le soleil (carte) et l'image au sol (fenêtres, projecteurs) se superposent, avec deux directions
   différentes. Le soleil éclaire l'intérieur même sous un plafond fermé : son ombre ne correspond alors à aucune lumière visible.
2. **Ombre du dossier trop présente.** L'image au sol projette tout le meuble avec une force presque constante : ovale gris, détaché des pieds.
3. **Contact au pied trop faible**, alors que c'est lui qui pose l'objet au sol.
4. **Les objets ne se font pas d'ombre entre eux** : une chaise sous une table reste aussi claire que dehors.
5. **La lumière des fenêtres traverse tout** : ses projecteurs n'ont pas de carte d'ombre.
6. **Trois tableaux seulement** ont une ombre de projecteur : les trois premiers de la liste, pas les plus proches du visiteur.
7. **Soleil peu précis** : environ 3 cm par point de la carte dans cette salle, davantage dans une grande. Acceptable pour une ombre douce, pas pour un contact.
8. **Le choix de qualité n'agit pas sur les cartes d'ombres** : même taille et même filtre sur téléphone et sur ordinateur.
9. **Réglages dispersés** dans 5 fichiers (`scene.js`, `chaises-bois.js`, `ombres.js`, `oeuvres.js`, `repos.js`) ; le soleil est réglé trois fois de suite.
10. **Recalculs inutiles** : une simple touche du clavier relance toutes les cartes.

Non constaté ici : z-fighting, objet transparent qui projette une ombre opaque. La vitrine en verre et les feuillages restent à contrôler.

## Écart avec les quatre photos de référence

| Dans les photos | Dans la galerie |
|---|---|
| Une direction dominante | Deux directions superposées |
| Trait sombre et fin au pied, fondu en quelques centimètres | Contact pâle |
| Sous l'assise, tache large et très douce, décalée à l'opposé de la lumière | Tache correcte, mais bord encore lisible |
| Dossier : aucune ombre distincte | Ovale gris bien visible |
| Reflet léger des pieds dans un sol lisse | Présent seulement sur les sols polis |

## Choix proposés

- **Une seule lumière dominante par meuble** : la plus forte parmi fenêtre, ouverture, soleil (s'il entre vraiment) et projecteurs. Les autres adoucissent.
- **Ombre au sol** : elle s'efface avec la hauteur de la partie qui la projette ; contact fin renforcé au pied.
- **Carte d'ombre du soleil** : réservée au jour qui entre par le toit, et aux ombres entre objets. PCF.
- **Contact durci (PCSS)** : tableaux proches, niveau Ultra seulement.
- **Cascades** : écartées, une salle est trop petite pour en profiter.
- **Poisson** : écarté, son grain se voit sur les murs unis.
- **SSAO** : gardée en Élevé et Ultra ; à alléger, car c'est le poste le plus coûteux.
- **Verre** : pas d'ombre opaque ; au plus un léger assombrissement.

| Niveau | Soleil | Tableaux avec ombre | Ombre au sol | SSAO |
|---|---|---|---|---|
| Économique | 512, filtre léger | 0 (ombre peinte seule) | oui, image plus petite | non |
| Élevé | 1024, PCF | 3 plus proches | oui | allégée |
| Ultra | 2048, PCF haute qualité | 6 plus proches, contact durci | oui | complète |

Le réglage « Qualité » actuel (automatique, ou choix manuel) sert déjà de base à ces niveaux.

## Plan

1. **Scène d'essai et images de départ** : sculpture, tableau, objet près d'un mur, objets rapprochés, lumière de côté, plusieurs lumières, vitres.
2. **Module unique** `render-engine/lighting/` en TypeScript (configuration, qualité, gestionnaire, outils), à rendu identique.
3. **Ombre au sol** d'après les photos : direction unique, contact, dossier effacé.
4. **Ombres entre objets**, tableaux les plus proches, lumière des fenêtres arrêtée par les murs.
5. **Trois niveaux** et recalcul seulement quand un objet ou une lumière change.
6. **Mesures, captures avant/après, documentation.** Images montrées avant la mise à jour de l'artefact.

Chaque lot est enregistré à part et peut être annulé seul. Un projet sans « Réalisme renforcé » garde son rendu.

## Suivi

- **Lots 1 et 2 faits** : `tests/scene-ombres.js`, module `packages/render-engine/lighting/`. 14 images et 4 cartes comparées : identiques avant et après.
- **Lot 3 fait** : une direction, contact renforcé au pied, dossier effacé, ombre plus longue pour un volume posé au sol.
- **Lot 4 fait, avec deux écarts au plan, décidés après mesure** (images de 900 × 640, niveaux de 0 à 255) :
  - *Cartes d'ombre des tableaux* : avec et sans elles, l'image change de 0,006 niveau en moyenne. L'ombre peinte du cadre suffit : elles sont
    coupées avec « Réalisme renforcé », au lieu d'être déplacées vers les tableaux les plus proches.
  - *Lumière des fenêtres arrêtée par les cloisons* : essayée avec une carte par fenêtre, sur une salle coupée en deux. Écart moyen 0,15 niveau,
    0,13 % des points changés de plus de 2 niveaux. Non retenue. L'ombre au sol, elle, ignore déjà une fenêtre cachée par un mur.
- **Lot 5 fait** : trois niveaux (`shadow-config.ts`, `shadow-quality.ts`), contrôlés par `tests/e2e/ombres-niveaux.js`. Écarts au plan :
  - *Ultra, plafond fermé* : carte de 1024 et non 2048, pour garder une ombre douce entre objets ; 2048 quand le jour entre par le toit.
  - *Élevé sur tablette* : pas d'occlusion, son coût n'a pas pu être mesuré sur une vraie tablette.
  - *Élevé* : le flou rapide de l'occlusion laissait des traînées au sol pour 9 % de temps gagné ; le flou fin est gardé, avec 12 échantillons au lieu de 32.
- **Lot 6 fait** : mesures, images avant/après et documentation (`docs/OMBRES.md`). Artefact à mettre à jour après validation des images.
- **Rendu des lots 3 et 4 retiré le 31/12/2026** : sur les images avant/après, l'utilisateur préfère les ombres d'avant. Le rendu est revenu au même :
  14 images d'ombre, réglages des cartes et du soleil comparés, identiques. Restent : le module, le verre sans ombre, les niveaux
  (Élevée et Ultra ont les mêmes ombres) et le recalcul seulement quand un objet ou une lumière change.
