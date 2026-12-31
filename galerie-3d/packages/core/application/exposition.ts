/* Contenu de l'exposition ouverte : tableaux, meubles, cubes et textes. Un seul endroit garde ces listes. Les autres fichiers les lisent (expo.cubes) ;
   ils y ajoutent un élément ou en règlent un sur place, mais ne changent la liste elle-même que par les commandes remplacer et retirer.
   Rien ici ne touche à la page ni à la 3D : après un changement, l'appelant refait les objets 3D concernés. */
import type { Cube, Meuble, Oeuvre, Texte } from '../types/projet.ts';

export interface Contenu {
  readonly tableaux: Oeuvre[];
  readonly meubles: Meuble[];
  readonly cubes: Cube[];
  readonly textes: Texte[];
}
export type TypeContenu = keyof Contenu;

export interface ContenuExposition extends Contenu {
  /** Remplace une ou plusieurs listes ; celles qui ne sont pas citées restent */
  remplacer(listes: Partial<Contenu>): void;
  /** Retire cet élément de l'exposition, quelle que soit sa liste. Rend faux s'il n'y était pas */
  retirer(element: Contenu[TypeContenu][number] | null): boolean;
}

export function creerExposition(): ContenuExposition {
  const e: { -readonly [T in TypeContenu]: Contenu[T] } = { tableaux: [], meubles: [], cubes: [], textes: [] };
  return {
    get tableaux() { return e.tableaux; },
    get meubles() { return e.meubles; },
    get cubes() { return e.cubes; },
    get textes() { return e.textes; },
    remplacer: (listes) => { Object.assign(e, listes); },
    retirer: (element) => {
      /* une nouvelle liste : un parcours en cours sur l'ancienne continue sans sauter d'élément */
      const listes: Record<TypeContenu, unknown[]> = e;
      for (const type of ['tableaux', 'meubles', 'cubes', 'textes'] as const) {
        if (!listes[type].includes(element)) continue;
        listes[type] = listes[type].filter((x) => x !== element);
        return true;
      }
      return false;
    },
  };
}

/** Le contenu de l'exposition ouverte dans cette page */
export const expo = creerExposition();
