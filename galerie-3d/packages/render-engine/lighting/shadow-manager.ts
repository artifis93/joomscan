/* Cartes d'ombre du moteur 3D : création et réglage. Le moteur est décrit ici par le strict nécessaire, sans dépendre de ses fichiers. */
import { NIVEAUX, SOLEIL, SOLEIL_RENFORCE, TABLEAU, type CarteOmbre, type Niveau } from './shadow-config.ts';

/** ce que ce module utilise d'un ShadowGenerator de Babylon.js */
export interface Generateur {
  mapSize: number;
  bias: number;
  normalBias: number;
  usePercentageCloserFiltering: boolean;
  useContactHardeningShadow: boolean;
  contactHardeningLightSizeUVRatio: number;
  filteringQuality: number;
  setDarkness(clarte: number): unknown;
}
export type Fabrique = (taille: number) => Generateur;

/** qualité de filtrage la plus haute du moteur (ShadowGenerator.QUALITY_HIGH) */
const FILTRE_FIN = 0;

function carte(fabrique: Fabrique, c: CarteOmbre): Generateur {
  const g = fabrique(c.taille);
  g.useContactHardeningShadow = true;
  g.contactHardeningLightSizeUVRatio = c.contact;
  g.filteringQuality = FILTRE_FIN;
  g.setDarkness(c.clarte);
  g.bias = c.biais;
  g.normalBias = c.biaisNormal;
  return g;
}
/** ce qui change quand un objet qui fait de l'ombre bouge, apparaît ou disparaît. Le compteur d'une matrice du moteur augmente à chaque nouveau calcul */
export interface Projeteur {
  readonly uniqueId: number;
  isEnabled(): boolean;
  getWorldMatrix(): { readonly updateFlag: number };
}
export function etatDesOmbres(listes: readonly (readonly Projeteur[])[], lumieres: readonly number[]): string {
  let somme = 0, nombre = 0;
  for (const l of listes) for (const m of l) if (m.isEnabled()) {
    nombre++;
    somme = (somme * 31 + m.uniqueId + m.getWorldMatrix().updateFlag * 7) % 9007199254740;
  }
  return `${nombre} ${somme} ${lumieres.join(' ')}`;
}

export const carteSoleil = (fabrique: Fabrique): Generateur => carte(fabrique, SOLEIL);
/** carte du premier projecteur du tableau de ce rang, ou null : les suivants n'ont que leur ombre peinte */
export const carteTableau = (rang: number, fabrique: Fabrique): Generateur | null => (rang < TABLEAU.nombre ? carte(fabrique, TABLEAU) : null);

function filtrer(g: Generateur, net: boolean, taille: number, filtre: number): void {
  if (g.mapSize !== taille) g.mapSize = taille;
  if (g.filteringQuality !== filtre) g.filteringQuality = filtre;
  if (net === g.usePercentageCloserFiltering) return;
  if (net) g.usePercentageCloserFiltering = true;
  else g.useContactHardeningShadow = true;
}
export function soleilSimple(g: Generateur): void {
  g.bias = SOLEIL.biais;
  filtrer(g, false, SOLEIL.taille, FILTRE_FIN);
}
/** jour : le toit laisse entrer le soleil ; profondeur et largeur : volume couvert, en mètres. Rend l'intensité du soleil */
export function soleilRenforce(g: Generateur, jour: boolean, profondeur: number, largeur: number, niveau: Niveau): number {
  const n = NIVEAUX[niveau], m = jour ? SOLEIL_RENFORCE.jour : SOLEIL_RENFORCE.ferme;
  g.setDarkness(m.clarte);
  filtrer(g, true, jour ? n.jour : n.ferme, n.filtre);
  g.contactHardeningLightSizeUVRatio = (SOLEIL_RENFORCE.flou * profondeur) / largeur;
  g.bias = SOLEIL_RENFORCE.biais / profondeur;
  return m.intensite;
}
