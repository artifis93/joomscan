/* Ce que le moteur 3D donne au reste de la galerie. */
export { arreterVisiteur, creerCamera, figerVisiteur } from './camera/camera.ts';
export { creerBoucle, suivreInterruptions } from './engine/boucle.ts';
export { creerMoteur } from './engine/moteur.ts';
export { suivreNettete } from './engine/nettete.ts';
export { creerCiel, creerSolExterieur } from './scene/decor.ts';
export { CADRE, NIVEAUX, SOL, arrondirSources, cadreDuSoleil, carteSoleil, carteTableau, creerLumieres, creerReserve, etalerLueur, figerOmbres, laisseJour, lampesDuSol, niveauAuto, ombreAuSol, ombreDeCadre, peindreOmbre, piedDesMurs, placerProjecteurs, poserOmbre, presDuBord, reglerAmbiance, reglerSoleil, solDevant, soleilRenforce, soleilSimple, triangles } from './lighting/index.ts';
export { borner, bruit, gris, hasard, mouchete, peindre, relief, toile } from './materials/bruit.ts';
export { BRILLANCES, DIMENSIONS_MOTIFS, MOTIFS } from './materials/motifs.ts';
export { creerEffets } from './effects/image.ts';
export { creerMiroirDuSol } from './reflections/miroirs.ts';
export { creerSonde } from './reflections/sonde.ts';
export { suivreProfils } from './materials/profils.ts';
export { creerVerres } from './materials/verres.ts';
