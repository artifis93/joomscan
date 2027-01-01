/* Ombres : ce que le reste de la galerie peut utiliser. Les réglages sont dans shadow-config.ts. */
export { CADRE, NIVEAUX, SOL } from './shadow-config.ts';
export { ombreAuSol, ombreDeCadre } from './shadow-contact.ts';
export { carteSoleil, carteTableau, soleilRenforce, soleilSimple } from './shadow-manager.ts';
export { niveauAuto, occlusion } from './shadow-quality.ts';
export { figerOmbres } from './shadow-rest.ts';
export { creerLumieres, laisseJour, reglerAmbiance, reglerSoleil } from './eclairage.ts';
export { arrondirSources, cadreDuSoleil, lampesDuSol, piedDesMurs, presDuBord } from './shadow-sources.ts';
