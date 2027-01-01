/* Calculs de la galerie, sans 3D ni page : formes du plan, murs. */
export { areteDuMur, contour, contourDansBoite, enFormeLibre, enPilier, formeLibre, murDeLArete, poserContour } from './layout/formes.ts';
export type { Forme } from './layout/formes.ts';
export { bordMur, calerSuite, creuxMur, suiteDe, surSuite, tropEtroit } from './walls/suites.ts';
export { combiner } from './layout/pathfinder.ts';
export { ECART, ecarter, encombrement, placeLibre, repartir, seGenent } from './artworks/placement.ts';
export { IMAGE_PERSO, MATIERES_PLINTHES, MATIERES_SALLE, poserImage, poserMatiere, tranchesLiees } from './walls/surfaces.ts';
export type { CleSurface, Surface } from './walls/surfaces.ts';
export { ancienMur, construireMurs, memeEndroit, memeLigne } from './walls/murs.ts';
export { facesAlignees, trousEnTravers } from './openings/percages.ts';
export { murDeFenetre, panDeFenetre, reglerOuverture, tenirFenetre } from './openings/limites.ts';
export { planDepuisSvg } from './rooms/plan-svg.ts';
export { raisonRefus } from './ceilings/convenance.ts';
export { couleurStructure, descriptionToit, lignesPossibles, nomReglage, poutresDorigine, reglagesUtiles, toitComplet } from './ceilings/reglages.ts';
export type { CleToit, Toit } from './ceilings/reglages.ts';
export { glissement, rangerDansLaSalle } from './furniture/places.ts';
export { formeSalle } from './rooms/salles-toutes-faites.ts';
export { formeCadre, MODELES as MODELES_CADRES, modeleCadre, vignetteCadre } from './artworks/cadres.ts';
export type { Cadre, Modele as ModeleCadre } from './artworks/cadres.ts';
