/* La salle construite : hauteur des murs et géométrie calculée à partir du plan. Un seul endroit la garde ; les autres fichiers la lisent
   (SALLE.hauteur, SALLE.geo) et seule la construction de la salle la remplace, par la commande changer. Rien ici ne touche à la page ni à la 3D. */
import type { Point, Polygone } from '../types/projet.ts';

/** Pan de mur, vu de l'intérieur : milieu, direction, normale vers la salle, longueur en mètres */
export interface PanDeMur {
  readonly m: Point;
  readonly d: Point;
  readonly n: Point;
  readonly len: number;
  readonly [champ: string]: unknown;
}

export interface Geometrie {
  /** contour de la salle */
  readonly pts: Polygone;
  /** pans de mur, dans l'ordre des numéros de mur */
  readonly E: readonly PanDeMur[];
  /** largeur et profondeur du rectangle qui contient la salle */
  readonly bw: number;
  readonly bh: number;
  /** ouverture principale, et numéro du pan qui la suit (-1 : aucune) */
  readonly gapI: number;
  /** complété pendant la construction : fenêtres, vitres, sol… */
  [champ: string]: unknown;
}

export interface EtatSalle {
  /** hauteur des murs, en mètres */
  readonly hauteur: number;
  /** null tant que la salle n'est pas construite */
  readonly geo: Geometrie | null;
}

export interface SalleConstruite extends EtatSalle {
  changer(valeurs: Partial<EtatSalle>): void;
}

const HAUTEUR = { min: 2.4, max: 12, usuelle: 3 } as const;

/** Hauteur enregistrée dans un projet, ou 3 m si elle manque ou sort des limites */
export function hauteurDesMurs(enregistree: unknown): number {
  const v = Number(enregistree);
  return v >= HAUTEUR.min && v <= HAUTEUR.max ? v : HAUTEUR.usuelle;
}

export function creerSalle(): SalleConstruite {
  const e: { -readonly [K in keyof EtatSalle]: EtatSalle[K] } = { hauteur: HAUTEUR.usuelle, geo: null };
  return {
    get hauteur() { return e.hauteur; },
    get geo() { return e.geo; },
    changer: (valeurs) => { Object.assign(e, valeurs); },
  };
}

/** La salle construite dans cette page */
export const salle = creerSalle();
