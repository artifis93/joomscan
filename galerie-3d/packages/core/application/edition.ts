/* Ce que l'utilisateur est en train de faire dans la vue 3D : visiter ou modifier, l'objet qu'il déplace, l'emplacement où ira la prochaine image.
   Les autres fichiers lisent ces valeurs et ne les changent que par les commandes. Rien ici ne touche à la page ni à la 3D. */
import type { Cube, Meuble, Oeuvre } from '../types/projet.ts';

/** Endroit d'un mur : numéro du mur, position le long du mur et hauteur, en mètres */
export interface Emplacement { readonly wall: number; readonly a: number; readonly y: number }

export interface EtatEdition {
  readonly mode: 'visit' | 'edit';
  /** tableau, texte ou emplacement tenu par la souris, sur un mur */
  readonly auMur: Readonly<Record<string, unknown>> | null;
  /** meuble ou cube tenu par la souris, au sol */
  readonly auSol: Meuble | Cube | null;
  /** nombre de déplacements depuis que l'objet est tenu ; 0 : simple clic */
  readonly mouvements: number;
  /** où accrocher la prochaine image ajoutée ; null : première place libre */
  readonly emplacement: Emplacement | null;
  /** tableau dont la taille est en cours de frappe, et ses dimensions d'avant */
  readonly saisie: { readonly k: Oeuvre; readonly av: Readonly<Record<string, unknown>> } | null;
}

export interface Edition extends EtatEdition {
  /** Change plusieurs valeurs d'un coup ; celles qui ne sont pas citées restent */
  changer(valeurs: Partial<EtatEdition>): void;
  /** L'objet tenu vient de bouger une fois de plus */
  compterMouvement(): void;
}

export function creerEdition(): Edition {
  const e: { -readonly [K in keyof EtatEdition]: EtatEdition[K] } = { mode: 'visit', auMur: null, auSol: null, mouvements: 0, emplacement: null, saisie: null };
  return {
    get mode() { return e.mode; },
    get auMur() { return e.auMur; },
    get auSol() { return e.auSol; },
    get mouvements() { return e.mouvements; },
    get emplacement() { return e.emplacement; },
    get saisie() { return e.saisie; },
    changer: (valeurs) => { Object.assign(e, valeurs); },
    compterMouvement: () => { e.mouvements += 1; },
  };
}

/** L'édition en cours dans cette page */
export const edition = creerEdition();
