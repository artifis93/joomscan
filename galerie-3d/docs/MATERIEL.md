# Matériel : niveaux de qualité, WebGL 2 et WebGPU

## Niveaux de qualité

Réglage « Qualité » dans Murs → Ambiance & rendu photo. En automatique, le niveau dépend de l'appareil et du nom de la carte graphique
(`packages/render-engine/lighting/shadow-quality.ts`, testé sans navigateur) :

| Appareil | Carte modeste | Autre carte ou carte inconnue |
|---|---|---|
| Téléphone | Économique | Économique |
| Tablette | Économique | Élevée |
| Ordinateur | Élevée | Ultra |

Travail demandé à la carte graphique, mesuré le 01/01/2027 sur la salle de départ, page de 1280 × 800, quatre directions de vue :

| Niveau | Réalisme renforcé | Appels de dessin par image | Carte d'ombre du soleil | Ombres dans les angles |
|---|---|---|---|---|
| Économique | non | 20 à 39 | 2048 | non |
| Élevée | non | 42 à 76 | 2048 | non |
| Élevée | oui | 42 à 78 | 512 | oui |
| Ultra | non | 47 à 81 | 2048 | oui |
| Ultra | oui | 42 à 78 | 512 | oui |

Ces nombres ne dépendent pas de la machine. Les durées, si : ici le rendu est fait par le processeur, aucune durée n'est donc retenue.

## WebGPU : essai non concluant, WebGL 2 reste le moteur

Essai du 01/01/2027, hors du produit, avec Babylon.js 9.40.0 :

- la galerie démarre avec le moteur WebGPU, sans accès à Internet ;
- un seul appel de la galerie n'existe pas dans ce moteur : `getGlInfo`, qui lit le nom de la carte graphique ;
- la carte graphique simulée du serveur s'arrête ensuite, même avec une page témoin qui n'affiche qu'un cube. Il n'y a donc ni image ni mesure.

Rien n'a été ajouté au produit. Un nouvel essai demande une vraie carte graphique. WebGPU ne sera proposé que si les images sont identiques
et si un gain est mesuré ; WebGL 2 restera disponible dans tous les cas.

## À mesurer sur de vraies machines

Aucune mesure sur un vrai appareil n'existe encore. À faire sur un téléphone et sur un Mac, avec la même exposition :

1. noter l'appareil, le navigateur et le niveau de qualité choisi en automatique ;
2. marcher et tourner 30 secondes : le mouvement est-il fluide, saccadé par moments, ou toujours saccadé ?
3. recommencer avec chaque niveau ;
4. sur téléphone, garder la galerie ouverte 5 minutes : chauffe-t-il, la page se recharge-t-elle ?
5. ouvrir une exposition de 20 œuvres ou plus et noter le temps d'ouverture.
