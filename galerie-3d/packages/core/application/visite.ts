/* Où va le visiteur et ce qu'il regarde. La caméra elle-même est dans render-engine : ici, seulement les valeurs à atteindre, que la boucle d'affichage
   rejoint peu à peu. Tous les fichiers les lisent (visite.but) ; ils ne les changent que par les commandes. Rien ici ne touche à la page ni à la 3D. */
import type { Oeuvre } from '../types/projet.ts';

/** Position au sol, en mètres */
export interface Place { readonly x: number; readonly z: number }
/** Geste en cours sur la salle : dernière position du doigt ou de la souris à l'écran */
export interface Glisse { readonly x: number; readonly y: number; readonly m: 'floor' | 'pan' }

export interface EtatVisite {
  /** endroit vers lequel le visiteur marche ; null : il est arrêté */
  readonly but: Place | null;
  /** direction à prendre, en radians ; null : aucune */
  readonly cap: number | null;
  /** dernière position valable dans la salle, où l'on revient si l'on en sort */
  readonly place: Place | null;
  /** hauteur des yeux, en mètres, et inclinaison du regard, en radians */
  readonly hauteur: number;
  readonly inclinaison: number;
  /** champ de vision du cadrage, et champ voulu en ce moment (pincement, zoom), en radians */
  readonly champ: number;
  readonly champVoulu: number;
  /** tableau regardé */
  readonly tableau: Oeuvre | null;
  /** place d'où ce tableau est bien cadré */
  readonly cadre: Place | null;
  /** images passées à recentrer le tableau ; 0 : pas de recentrage */
  readonly recentrage: number;
  readonly glisse: Glisse | null;
}

export const HAUTEUR_YEUX = 1.7;
export const CHAMP_NORMAL = 1;

export interface Visite extends EtatVisite {
  /** Change plusieurs valeurs d'un coup ; celles qui ne sont pas citées restent */
  changer(valeurs: Partial<EtatVisite>): void;
  /** Arrête la marche et la rotation en cours */
  arreter(): void;
  /** Regard droit devant, à hauteur d'yeux */
  regarderDroit(): void;
  /** Compte une image de recentrage de plus et rend le total */
  compterRecentrage(): number;
}

export function creerVisite(): Visite {
  const e: { -readonly [K in keyof EtatVisite]: EtatVisite[K] } = {
    but: null, cap: null, place: null, hauteur: HAUTEUR_YEUX, inclinaison: 0, champ: CHAMP_NORMAL, champVoulu: CHAMP_NORMAL,
    tableau: null, cadre: null, recentrage: 0, glisse: null,
  };
  const changer = (valeurs: Partial<EtatVisite>): void => { Object.assign(e, valeurs); };
  return {
    get but() { return e.but; },
    get cap() { return e.cap; },
    get place() { return e.place; },
    get hauteur() { return e.hauteur; },
    get inclinaison() { return e.inclinaison; },
    get champ() { return e.champ; },
    get champVoulu() { return e.champVoulu; },
    get tableau() { return e.tableau; },
    get cadre() { return e.cadre; },
    get recentrage() { return e.recentrage; },
    get glisse() { return e.glisse; },
    changer,
    arreter: () => { changer({ but: null, cap: null }); },
    regarderDroit: () => { changer({ inclinaison: 0, hauteur: HAUTEUR_YEUX }); },
    compterRecentrage: () => {
      changer({ recentrage: e.recentrage + 1 });
      return e.recentrage;
    },
  };
}

/** La visite de la galerie ouverte dans cette page */
export const visite = creerVisite();
