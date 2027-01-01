/* Calculs des gestes et des déplacements, sans 3D ni page : visiteur, doigts, objets tenus par la souris. */
export { angleVers, cadrer, centreSalle, devantMur, libreAutour, rangSuivant } from './navigation/cadrage.ts';
export { estCentre, recentrer } from './navigation/recentrage.ts';
export { approche, images } from './navigation/rythme.ts';
export { bornerChamp, creerDoigts, doigts } from './controls/doigts.ts';
export type { Doigts } from './controls/doigts.ts';
export { aimanter } from './manipulation/au-mur.ts';
export { auPas, contreMur, glisser, tientEntier } from './manipulation/au-sol.ts';
