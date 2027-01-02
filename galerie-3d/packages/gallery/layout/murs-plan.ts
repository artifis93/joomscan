/* Murs du plan vus comme des lignes épaisses : côté le plus proche, bord extérieur, aimants, alignement. Aucun dessin, aucune 3D. */
import { aire, type Point, type Polygone } from '../../core/index.ts';

/** numéro ramené entre 0 et n − 1 */
export const boucle = (i: number, n: number): number => ((i % n) + n) % n;
/** côté k du contour, de a à c, direction d, longueur L ; t : place du point le plus proche le long du côté ; dd : sa distance */
export interface Cote { readonly k: number; readonly a: Point; readonly c: Point; readonly d: Point; readonly L: number; readonly t: number; readonly dd: number }
export function coteProche(P: Polygone, x: number, z: number): Cote | null {
  let m: Cote | null = null;
  P.forEach((a, k) => {
    const c = P[(k + 1) % P.length] ?? a, L = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (L < 0.05) return;
    const d: Point = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], t = Math.max(0, Math.min(L, (x - a[0]) * d[0] + (z - a[1]) * d[1])), dd = Math.hypot(x - a[0] - d[0] * t, z - a[1] - d[1] * t);
    if (!m || dd < m.dd) m = { k, a, c, d, L, t, dd };
  });
  return m;
}
/** bord extérieur des murs de la salle : le contour écarté de l'épaisseur du mur, un point par coin, dans le même ordre */
export function bordExterieur(P: Polygone, epaisseur: number): Point[] {
  const n = P.length, s = aire(P) < 0 ? -1 : 1, N = P.map((a, i): Point | null => {
    const b = P[(i + 1) % n] ?? a, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return l > 1e-6 ? [((b[1] - a[1]) / l) * s, (-(b[0] - a[0]) / l) * s] : null;
  });
  return P.map((p, i) => {
    const b = N[i] ?? N[(i + 1) % n] ?? [0, 0], a = N[(i + n - 1) % n] ?? b, k = epaisseur / Math.max(0.125, 1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}
/** coin extérieur i tiré en (x, z) : où mettre le coin intérieur pour que le coin extérieur suive (l'épaisseur du mur ne change pas) */
export function coinInterieur(P: Polygone, i: number, x: number, z: number, epaisseur: number): Point {
  const Q = [...P];
  let o: Point = [0, 0];
  for (let k = 0; k < 6; k++) {
    const q: Point = [x - o[0], z - o[1]];
    Q[i] = q;
    const D = bordExterieur(Q, epaisseur)[i] ?? q;
    o = [D[0] - q[0], D[1] - q[1]];
  }
  return [x - o[0], z - o[1]];
}

/* ---- aimants : tol, en mètres ; repères : places des lignes-repères de cet axe ---- */
const PAS = 0.25;
/** le repère le plus proche, sinon la grille de 25 cm */
export function aimanterLigne(v: number, reperes: readonly number[], tol: number): number {
  let m: number | null = null, d = tol;
  for (const g of reperes) if (Math.abs(g - v) < d) { d = Math.abs(g - v); m = g; }
  return m ?? Math.round(v / PAS) * PAS;
}
/** déplacement d'une boîte de lo à hi : son bord, son milieu ou son autre bord se pose sur un repère, sinon son bord sur la grille */
export function aimanterBoite(lo: number, hi: number, deplacement: number, reperes: readonly number[], tol: number): number {
  let m: number | null = null, d = tol;
  for (const g of reperes) for (const p of [lo, (lo + hi) / 2, hi]) {
    const e = g - (p + deplacement);
    if (Math.abs(e) < d) { d = Math.abs(e); m = deplacement + e; }
  }
  return m ?? Math.round((lo + deplacement) / PAS) * PAS - lo;
}
/** aimant à angle droit : près de l'aplomb (ou du niveau) d'un point voisin, le point i s'y place. souris : sa place exacte ; sinon : la place déjà trouvée */
export function aimantDroit(P: Polygone, i: number, souris: Point, sinon: Point, tol: number): Point {
  const voisins = [P[boucle(i - 1, P.length)], P[boucle(i + 1, P.length)]], axe = (k: 0 | 1): number => {
    let v = sinon[k], d = tol;
    for (const p of voisins) if (p && Math.abs(p[k] - souris[k]) < d) { d = Math.abs(p[k] - souris[k]); v = p[k]; }
    return v;
  };
  return [axe(0), axe(1)];
}

/* ---- alignement ---- */
export interface Boite2D { x: number; z: number; readonly w: number; readonly d: number }
/** l, r, c : à gauche, à droite, au centre ; t, b, m : en haut, en bas, au milieu ; dh…, dv… : répartir en largeur, en hauteur (suivi de c : par les centres) */
export type Alignement = string;
/** Aligne les boîtes sur celles de référence (aucune : sur l'origine) ; une répartition demande trois boîtes */
export function aligner(L: readonly Boite2D[], sens: Alignement, reference: readonly Boite2D[]): void {
  if (sens.startsWith('d')) { repartirBoites(L, sens[1] === 'h', sens[2] === 'c'); return; }
  const bord = (f: (...v: number[]) => number, v: (q: Boite2D) => number): number => (reference.length > 0 ? f(...reference.map(v)) : 0),
    x0 = bord(Math.min, (q) => q.x), x1 = bord(Math.max, (q) => q.x + q.w), z0 = bord(Math.min, (q) => q.z), z1 = bord(Math.max, (q) => q.z + q.d);
  for (const q of L) {
    if (sens === 'l') q.x = x0;
    else if (sens === 'r') q.x = x1 - q.w;
    else if (sens === 'c') q.x = (x0 + x1) / 2 - q.w / 2;
    else if (sens === 't') q.z = z1 - q.d;
    else if (sens === 'b') q.z = z0;
    else if (sens === 'm') q.z = (z0 + z1) / 2 - q.d / 2;
  }
}
/** centres à distance égale, ou même vide entre les boîtes ; la première et la dernière ne bougent pas */
function repartirBoites(L: readonly Boite2D[], largeur: boolean, centres: boolean): void {
  const debut = (q: Boite2D): number => (largeur ? q.x : q.z), taille = (q: Boite2D): number => (largeur ? q.w : q.d), milieu = (q: Boite2D): number => debut(q) + taille(q) / 2,
    poser = (q: Boite2D, v: number): void => { if (largeur) q.x = v; else q.z = v; }, K = [...L].sort((a, b) => (centres ? milieu(a) - milieu(b) : debut(a) - debut(b))), premier = K[0], dernier = K.at(-1);
  if (!premier || !dernier || K.length < 3) return;
  if (centres) {
    const c0 = milieu(premier), c1 = milieu(dernier);
    K.forEach((q, i) => { poser(q, c0 + ((c1 - c0) * i) / (K.length - 1) - taille(q) / 2); });
    return;
  }
  let p = debut(premier);
  const vide = (debut(dernier) + taille(dernier) - p - K.reduce((t, q) => t + taille(q), 0)) / (K.length - 1);
  for (const q of K) { poser(q, p); p += taille(q) + vide; }
}

/* ---- cotes jusqu'aux voisins ---- */
/** élément posé sur la ligne du mur, de t0 à t1 (0 : milieu du mur) */
export type Voisin = readonly [t0: number, t1: number, sorte: string];
/** à gauche puis à droite de [lo, hi] : jusqu'au voisin le plus proche, sinon au bout du mur ; pareil : les deux distances sont égales */
export function cotesVoisins(lo: number, hi: number, longueur: number, voisins: readonly Voisin[]): { readonly cotes: readonly { readonly de: number; readonly a: number; readonly voisin?: Voisin }[]; readonly pareil: boolean } {
  let g: Voisin | undefined, d: Voisin | undefined;
  for (const v of voisins) {
    if (v[1] <= lo + 1e-3 && (!g || v[1] > g[1])) g = v;
    if (v[0] >= hi - 1e-3 && (!d || v[0] < d[0])) d = v;
  }
  const a = g ? g[1] : -longueur / 2, b = d ? d[0] : longueur / 2;
  return { cotes: [{ de: lo, a, ...(g ? { voisin: g } : {}) }, { de: hi, a: b, ...(d ? { voisin: d } : {}) }], pareil: Math.abs(lo - a - (b - hi)) < 0.006 };
}
