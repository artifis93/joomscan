/* Ce que le domaine « core » donne aux autres : l'état commun. Il ne dépend d'aucun autre domaine */
export { choix, creerSelection } from './application/selection.ts';
export { creerVisite, visite } from './application/visite.ts';
export type { EtatVisite, Glisse, Place, Visite } from './application/visite.ts';
export type { Choisis, Selection, TypeChoix } from './application/selection.ts';
