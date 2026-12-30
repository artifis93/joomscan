# Audit du rendu des vitres et stratégie (30/12)

Audit sans modification du code. Rien de ce qui suit n'est engagé avant accord.

## 1. État actuel

**Moteur** : Babylon.js 6.49.0, fichier officiel `src/moteur/babylon-6.49.0.js`, en WebGL (`new BABYLON.Engine`).

**Surfaces vitrées**

| Surface | Fichier | Matériau |
|---|---|---|
| Fenêtre, transparence 0 | `salle/fenetres.js` (`winGlassMat`) | `StandardMaterial`, opacité selon la luminosité |
| Fenêtre transparente | `salle/fenetres.js` (`vitreMiroir`) | `StandardMaterial` + `MirrorTexture` (3 au plus) + éclat dessiné |
| Repli (4e fenêtre, téléphone) | `salle/fenetres.js` (`vitreClaire`) | `PBRMaterial`, reflet fixe |
| Vitrine (mobilier) | `mobilier/formes-importees.js` (`vglass`) | `PBRMaterial`, Fresnel sur l'opacité |
| Verrières et toits | `rendu/scene.js` (`glass`), `toit/toit.js` | `StandardMaterial` |

**Rendu déjà en place** : image de la salle pour les reflets (sonde 128 px, `rzEnv`), miroir du sol (`rzFloor`), occlusion SSAO2 en
qualité haute, lissage, tons filmiques (`rzPipe`). Trois niveaux existent : `DEVQ()` donne `high` (ordinateur), `mid` (tablette),
`low` (téléphone), ou le choix de l'auteur (`S.q`).

**Faiblesses constatées**

1. La vitre « transparente » est presque opaque : le moteur ajoute l'opacité selon l'angle à celle du matériau. C'est l'aspect
   retenu pour l'instant.
2. Derrière les fenêtres il n'y a qu'un fond clair uni : ni transparence ni réfraction ne peuvent se voir.
3. Cinq matériaux de verre, réglés séparément.
4. La sonde de 128 px est trop floue pour des reflets nets.

## 2. Ce que le navigateur permet

| Technique | Disponible en 6.49 | Avis |
|---|---|---|
| `PBRMaterial` (indice, Fresnel, teinte, épaisseur) | oui | **à retenir** |
| Miroir plan (`MirrorTexture`) | oui, déjà utilisé | **à retenir** : reflet exact pour une vitre plate |
| Réfraction PBR (`subSurface`, texture de réfraction) | oui | à retenir en qualité haute, après un décor extérieur |
| Sonde de reflets | oui | à retenir en repli |
| Reflets en espace écran (`SSRRenderingPipeline`) | oui | à écarter : ne reflète pas ce qui est hors champ, mal adapté au transparent |
| Ray marching, shader de verre complet | à écrire | à écarter : coût et entretien élevés pour des vitres plates |
| Ray tracing ou path tracing matériel | **non** en WebGL | impossible ici ; tout résultat sera une approximation |

Une vitre plate à faces parallèles ne déforme presque pas ce qu'on voit derrière : une distorsion visible serait un effet voulu
(verre ancien, dépoli), pas de la physique.

## 3. Stratégie proposée

Un seul module `salle/verre.js` qui fabrique tous les verres à partir de profils (clair, teinté, réfléchissant, dépoli, façade,
double vitrage) : indice 1,52, teinte, épaisseur, rugosité. Aucune dépendance ajoutée.

| Niveau | Reflets | Transparence et réfraction |
|---|---|---|
| Ultra (nouveau, au choix) | miroir pleine définition | réfraction PBR avec image de ce qui est derrière |
| Élevé (ordinateur) | miroir demi-définition | transparence teintée, réfraction simplifiée |
| Standard (tablette, téléphone) | sonde | transparence et Fresnel |

## 4. Étapes, une à la fois

1. Centraliser les matériaux dans `salle/verre.js`, **sans changement visuel**, avec images comparées.
2. Décor extérieur et vraie transparence, Fresnel à 1,52.
3. Teinte, épaisseur, réfraction.
4. Profils et réglages dans la fiche de la fenêtre.
5. Niveaux de qualité, scène d'essai (baie, fenêtres intérieures, objets derrière, lumières), mesures, documentation.

Les performances sur une vraie carte graphique ne peuvent pas être mesurées dans l'environnement de travail (rendu par le
processeur) : elles seront à vérifier sur un ordinateur.
