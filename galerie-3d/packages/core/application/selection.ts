/* Ce qui est choisi dans la galerie : un tableau, un texte, un cube, un meuble. Un seul endroit garde ces choix ; les autres fichiers les lisent
   (choix.meuble) et ne les changent que par les commandes choisir, oublier et oublierSi. Rien ici ne touche à la page ni à la 3D. */
import type { Cube, Meuble, Oeuvre, Texte } from '../types/projet.ts';

/** Ce que contient chaque choix : l'identifiant du tableau, ou l'objet lui-même pour les autres */
export interface Choisis {
  readonly tableau: Oeuvre['id'];
  readonly texte: Texte;
  readonly cube: Cube;
  readonly meuble: Meuble;
}
export type TypeChoix = keyof Choisis;
type Etat = { [T in TypeChoix]: Choisis[T] | null };

export interface Selection extends Readonly<Etat> {
  /** Choisit un élément. Les autres types gardent leur choix : pour n'en garder qu'un, appeler aussi oublier */
  choisir<T extends TypeChoix>(type: T, element: Choisis[T] | null): void;
  /** Oublie les choix de ces types ; sans type, tous */
  oublier(...types: readonly TypeChoix[]): void;
  /** Oublie le choix de ce type seulement si c'est cet élément : à appeler quand l'élément est supprimé */
  oublierSi<T extends TypeChoix>(type: T, element: Choisis[T]): void;
}

export function creerSelection(): Selection {
  const etat: Etat = { tableau: null, texte: null, cube: null, meuble: null };
  const oublier = (...types: readonly TypeChoix[]): void => {
    for (const t of types.length ? types : (['tableau', 'texte', 'cube', 'meuble'] as const)) etat[t] = null;
  };
  return {
    get tableau() { return etat.tableau; },
    get texte() { return etat.texte; },
    get cube() { return etat.cube; },
    get meuble() { return etat.meuble; },
    choisir: (type, element) => { (etat as Record<TypeChoix, unknown>)[type] = element; },
    oublier,
    oublierSi: (type, element) => { if (etat[type] === element) oublier(type); },
  };
}

/** La sélection de la galerie ouverte dans cette page */
export const choix = creerSelection();
