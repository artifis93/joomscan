/* Ombres : ce que le reste de la galerie peut utiliser. Les réglages sont dans shadow-config.ts. */
export { CADRE, NIVEAUX, SOL } from './shadow-config.ts';
export { ombreAuSol, ombreDeCadre } from './shadow-contact.ts';
export { carteSoleil, carteTableau, soleilRenforce, soleilSimple } from './shadow-manager.ts';
export { niveauAuto, occlusion } from './shadow-quality.ts';
export { figerOmbres } from './shadow-rest.ts';
export { creerLumieres, laisseJour, reglerAmbiance, reglerSoleil } from './eclairage.ts';
export { arrondirSources, cadreDuSoleil, lampesDuSol, piedDesMurs, presDuBord, solDevant } from './shadow-sources.ts';
export { creerReserve, peindreOmbre, poserOmbre, triangles } from './shadow-planes.ts';
export type { Niveau } from './shadow-config.ts';
export { etalerLueur, placerProjecteurs } from './spots.ts';
