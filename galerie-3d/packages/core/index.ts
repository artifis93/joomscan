/* Ce que le domaine « core » donne aux autres : l'état commun. Il ne dépend d'aucun autre domaine */
export { creerEtapes } from './events/etapes.ts';
export type { Etape, Etapes, NomEtape } from './events/etapes.ts';
export { choix, creerSelection } from './application/selection.ts';
export { creerEdition, edition, UNITES } from './application/edition.ts';
export type { Edition, Emplacement, EtatEdition, Unite } from './application/edition.ts';
export { creerExposition, expo } from './application/exposition.ts';
export type { Contenu, ContenuExposition, TypeContenu } from './application/exposition.ts';
export { creerSalle, hauteurDesMurs, salle } from './application/salle.ts';
export type { EtatSalle, Geometrie, PanDeMur, SalleConstruite } from './application/salle.ts';
export { CHAMP_NORMAL, creerVisite, visite } from './application/visite.ts';
export type { EtatVisite, Glisse, Place, Visite } from './application/visite.ts';
export type { Choisis, Selection, TypeChoix } from './application/selection.ts';
export { aire, boite, cotes, couper, dansPolygone, decaler, distanceSegment, entre, seCroise, trianguler } from './geometry/polygones.ts';
export type { Boite } from './geometry/polygones.ts';
export type { Point, Polygone } from './types/projet.ts';
