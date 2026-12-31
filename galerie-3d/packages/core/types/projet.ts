/* Données d'une exposition, telles qu'elles sont enregistrées. Aucune n'a de lien avec la page ni avec la 3D.
   Un objet venu d'un fichier peut porter d'autres champs (réglages que ce type ne décrit pas encore) : ils sont gardés tels quels, d'où « [champ: string]: unknown ». */

/** Point du plan, en mètres : x, z */
export type Point = readonly [x: number, z: number];
export type Polygone = readonly Point[];
/** Couleur « #rrggbb » (ou forme courte, ou avec transparence) */
export type Teinte = `#${string}`;
/** Objet dont on ne sait encore rien */
export type Champs = Readonly<Record<string, unknown>>;

/** Tableau. Dimensions en cm, position le long du mur et hauteur en m */
export interface Oeuvre {
  readonly id: string;
  readonly w: number; readonly h: number;
  /** numéro du mur, -1 : non accroché */
  readonly wall: number;
  readonly a: number; readonly y: number;
  /** largeur du cadre et du passe-partout, en cm */
  readonly f: number; readonly m: number;
  readonly img?: string; readonly audio?: string; readonly video?: unknown;
  /** durée d'arrêt dans la visite guidée, en s */
  readonly tps?: number;
  readonly [champ: string]: unknown;
}

/** Texte accroché au mur. Dimensions en cm */
export interface Texte {
  readonly id: string;
  readonly text?: string | null;
  readonly font: unknown; readonly size: number; readonly color: Teinte; readonly bg: Teinte;
  readonly w: number; readonly h: number; readonly wall: number; readonly a: number; readonly y: number;
  readonly [champ: string]: unknown;
}

/** Cube, socle ou vitrine. Dimensions en cm, position en m */
export interface Cube {
  readonly id: string;
  readonly x: number; readonly z: number; readonly ry: number;
  readonly w: number; readonly h: number; readonly d: number;
  readonly c: Teinte;
  readonly [champ: string]: unknown;
}

/** Meuble : k donne sa famille (« t » table, « bn » banc…) ; sans k, une chaise */
export interface Meuble {
  readonly id: string;
  readonly k?: string;
  readonly x: number; readonly z: number; readonly ry: number;
  readonly [champ: string]: unknown;
}

/** Porte : mur, position sur ce mur, largeur en m */
export interface Porte { readonly e: number; readonly a: number; readonly w: number; readonly c?: string; readonly [champ: string]: unknown }

/** Forme du plan 2D */
export interface FormePlan {
  readonly t?: 'rect' | 'circle' | 'L' | 'T' | 'Lr' | 'poly';
  readonly x: number; readonly z: number; readonly w: number; readonly d: number;
  readonly P?: Polygone;
  readonly [champ: string]: unknown;
}

/** Réglages de la salle et de l'exposition (« S » dans le fichier) */
export interface Salle {
  readonly plan: Polygone | null;
  readonly planW: number;
  readonly door: Porte;
  readonly rects?: readonly FormePlan[] | null;
  readonly [champ: string]: unknown;
}

/** Matières et couleurs des surfaces (« SF » dans le fichier) : sol, murs… */
export type Surfaces = Readonly<Record<string, { readonly c: string; readonly [champ: string]: unknown }>>;

export interface Exposition {
  readonly S: Salle;
  readonly SF: Surfaces;
  readonly works: readonly Oeuvre[];
  readonly texts: readonly Texte[];
  readonly blocks: readonly Cube[];
  readonly chairs: readonly Meuble[];
}

/** Contenu d'un fichier de projet : l'exposition et le numéro du format */
export interface FichierProjet extends Exposition { readonly v: number }
