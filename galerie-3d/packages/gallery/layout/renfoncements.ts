/* Renfoncements (alcôves et avancées) d'un mur de la pièce : les reconnaître dans un contour, les placer, les mesurer. Aucun dessin, aucune 3D. */
import { boucle, type Cote } from './murs-plan.ts';
import { dansPolygone, type Point, type Polygone } from '../../core/index.ts';

/** quatre points p0..p3 posés sur la ligne d'un mur A→B */
export interface Renfoncement {
  /** numéro de p0 */ readonly k0: number; readonly A: Point; readonly B: Point;
  /** direction du mur */ readonly d: Point; /** sens du renfoncement */ readonly nr: Point; /** longueur du mur entier */ readonly L: number;
  /** début et fin le long du mur */ readonly t0: number; readonly t3: number; /** largeur */ readonly W: number; /** profondeur */ readonly D: number; readonly n: number;
}
const moins = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]], scalaire = (a: Point, b: Point): number => a[0] * b[0] + a[1] * b[1];
const avance = (a: Point, b: Point, k: number): Point => [a[0] + b[0] * k, a[1] + b[1] * k], oppose = (a: Point): Point => [-a[0], -a[1]];
const unitaire = (v: Point): Point => { const l = Math.hypot(v[0], v[1]) || 1e-9; return [v[0] / l, v[1] / l]; };
const borne = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));
/** passage gardé devant un renfoncement, et bout de mur gardé de chaque côté */
const PASSAGE = 0.5, BOUT = 0.2;

export function renfoncementEn(P: Polygone, k: number): Renfoncement | null {
  const n = P.length, [A, p0, p1, p2, p3, B] = [-1, 0, 1, 2, 3, 4].map((i) => P[boucle(k + i, n)]);
  if (n < 8 || !A || !p0 || !p1 || !p2 || !p3 || !B) return null;
  const AB = moins(B, A), L = Math.hypot(...AB);
  if (L < 0.5) return null;
  const d = unitaire(AB), surLigne = (p: Point): boolean => Math.abs((p[0] - A[0]) * d[1] - (p[1] - A[1]) * d[0]) < 0.01, t0 = scalaire(moins(p0, A), d), t3 = scalaire(moins(p3, A), d);
  if (!surLigne(p0) || !surLigne(p3) || t0 <= 0.01 || t3 >= L - 0.01 || t3 - t0 <= 0.1) return null;
  const s1 = moins(p1, p0), s2 = moins(p2, p3), D = Math.hypot(...s1), nr = unitaire(s1);
  if (D < 0.05 || Math.abs(Math.hypot(...s2) - D) > 0.01 || Math.abs(scalaire(nr, d)) > 0.01 || scalaire(nr, unitaire(s2)) < 0.99) return null;
  return { k0: boucle(k, n), A, B, d, nr, L, t0, t3, W: t3 - t0, D, n };
}
/** renfoncement dont ce côté fait partie (un de ses trois pans) */
export const renfoncementDuCote = (P: Polygone, cote: number): Renfoncement | null => renfoncementEn(P, cote) ?? renfoncementEn(P, cote - 1) ?? renfoncementEn(P, cote - 2);

/** direction du dehors, pour un côté de la pièce */
export function versDehors(P: Polygone, a: Point, d: Point, L: number): Point {
  const nr: Point = [-d[1], d[0]], p = avance(avance(a, d, L / 2), nr, 0.05);
  return dansPolygone(p[0], p[1], P) ? oppose(nr) : nr;
}
/** Place libre devant (ou derrière) un mur, entre ta et tb le long de d : distance jusqu'au premier autre mur, moins le passage. Sans cette limite, une avancée
    plus profonde que la salle la couperait en deux. siens : côtés du renfoncement lui-même */
function placeDevant(P: Polygone, siens: readonly number[], A: Point, d: Point, N: Point, debut: number, fin: number): number {
  const ta = debut - 0.05, tb = fin + 0.05;
  let m = 1e9;
  P.forEach((a, i) => {
    if (siens.includes(i)) return;
    const p = moins(a, A), q = moins(P[(i + 1) % P.length] ?? a, A), t1 = scalaire(p, d), t2 = scalaire(q, d), u1 = scalaire(p, N), u2 = scalaire(q, N);
    if (Math.min(t1, t2) > tb || Math.max(t1, t2) < ta) return;
    const distances = Math.abs(t2 - t1) < 1e-6 ? [u1, u2] : [t1, t2].map((t) => u1 + ((u2 - u1) * (borne(t, ta, tb) - t1)) / (t2 - t1));
    for (const v of distances) if (v > 0.01) m = Math.min(m, v);
  });
  return Math.floor((m - PASSAGE) * 100) / 100;
}
const quatrePoints = (A: Point, d: Point, N: Point, centre: number, W: number, D: number): [Point, Point, Point, Point] => {
  const p0 = avance(A, d, centre - W / 2), p3 = avance(A, d, centre + W / 2);
  return [p0, avance(p0, N, D), avance(p3, N, D), p3];
};
export interface ReglageRenfoncement { readonly w: number; readonly d: number; /** 1 : vers l'extérieur, −1 : vers l'intérieur */ readonly s: number }
/** Où irait un nouveau renfoncement sur ce côté, centré près de t ; null : mur trop court */
export function apercuRenfoncement(P: Polygone, e: Cote, r: ReglageRenfoncement, t: number): { readonly points: [Point, Point, Point, Point]; readonly centre: number; readonly W: number; readonly N: Point } | null {
  const W = Math.min(r.w, e.L - 2 * BOUT);
  if (W < 0.3) return null;
  const centre = borne(t, BOUT + W / 2, e.L - BOUT - W / 2), dehors = versDehors(P, e.a, e.d, e.L), N: Point = [dehors[0] * r.s, dehors[1] * r.s];
  return { points: quatrePoints(e.a, e.d, N, centre, W, r.d), centre, W, N };
}
/** Contour avec le nouveau renfoncement, ou pourquoi il est impossible */
export function creerRenfoncement(P: Polygone, e: Cote, r: ReglageRenfoncement, t: number): Point[] | 'court' | 'serre' {
  const v = apercuRenfoncement(P, e, r, Math.round(t * 20) / 20);
  if (!v) return 'court';
  const D = Math.min(r.d, placeDevant(P, [e.k], e.a, e.d, v.N, v.centre - v.W / 2, v.centre + v.W / 2));
  return D < 0.1 ? 'serre' : [...P.slice(0, e.k + 1), ...quatrePoints(e.a, e.d, v.N, v.centre, v.W, D), ...P.slice(e.k + 1)];
}
/** Contour avec ce renfoncement changé (w, d, c : centre le long du mur, flip : retourné) ; null : pas de place. limite : profondeur ramenée à cette valeur */
export function changerRenfoncement(P: Polygone, R: Renfoncement, o: { readonly w?: number; readonly d?: number; readonly c?: number; readonly flip?: unknown }): { readonly P: Point[]; readonly limite?: number } | null {
  const nr = o.flip ? oppose(R.nr) : R.nr, W = borne(o.w ?? R.W, 0.3, R.L - 2 * BOUT), D = borne(o.d ?? R.D, 0.1, 6), centre = borne(o.c ?? (R.t0 + R.t3) / 2, BOUT + W / 2, R.L - BOUT - W / 2),
    siens = [-1, 0, 1, 2, 3].map((i) => boucle(R.k0 + i, R.n)), place = placeDevant(P, siens, R.A, R.d, nr, centre - W / 2, centre + W / 2);
  if (place < 0.1) return null;
  const Q = [...P];
  quatrePoints(R.A, R.d, nr, centre, W, Math.min(D, place)).forEach((p, i) => { Q[boucle(R.k0 + i, R.n)] = p; });
  return D > place ? { P: Q, limite: place } : { P: Q };
}
/** Contour sans ce renfoncement, et nouveau numéro de chaque côté */
export function oterRenfoncement(P: Polygone, R: Renfoncement): { readonly P: Point[]; readonly nouveau: (cote: number) => number } {
  const otes = new Set([0, 1, 2, 3].map((i) => boucle(R.k0 + i, R.n))), rang = (i: number): number => i - [...otes].filter((r) => r < i).length, mur = rang(boucle(R.k0 - 1, R.n));
  return { P: P.filter((_, i) => !otes.has(i)), nouveau: (j) => (otes.has(j) ? mur : rang(j)) };
}
