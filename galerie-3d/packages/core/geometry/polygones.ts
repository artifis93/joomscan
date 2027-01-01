/* Géométrie du plan, commune à tout le logiciel : points et contours, en mètres. Aucun état, aucune 3D. */
import type { Point, Polygone } from '../types/projet.ts';

export interface Boite { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number }

/** côtés du contour, dans l'ordre : [point, point suivant] */
export const cotes = (P: Polygone): (readonly [Point, Point])[] => P.map((a, i) => [a, P[(i + 1) % P.length] ?? a]);

/** point (x, z) dans le contour P (parité des croisements) */
export function dansPolygone(x: number, z: number, P: Polygone): boolean {
  let dedans = false, b = P.at(-1);
  for (const a of P) {
    if (b && a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) dedans = !dedans;
    b = a;
  }
  return dedans;
}
/** boîte qui entoure le contour */
export function boite(P: Polygone): Boite {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const [x, z] of P) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    z0 = Math.min(z0, z);
    z1 = Math.max(z1, z);
  }
  return { x0, x1, z0, z1 };
}
/** distance du point au segment a-b ; t : où tombe le point le plus proche (0 en a, 1 en b) */
export function distanceSegment(x: number, z: number, a: Point, b: Point): { readonly d: number; readonly t: number } {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return { d: Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz), t };
}
/** aire signée : son signe donne le sens du contour */
export function aire(P: Polygone): number {
  let s = 0, b = P.at(-1);
  for (const a of P) {
    if (b) s += b[0] * a[1] - a[0] * b[1];
    b = a;
  }
  return s / 2;
}
/** point entre a (t = 0) et b (t = 1) */
export const entre = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** tranches [début, fin] du contour coupé par la droite x = val */
export function couper(P: Polygone, val: number): (readonly [number, number])[] {
  const q = cotes(P).filter(([a, b]) => (a[0] <= val && b[0] > val) || (b[0] <= val && a[0] > val)).map(([a, b]) => a[1] + ((b[1] - a[1]) * (val - a[0])) / (b[0] - a[0])).sort((p, r) => p - r);
  return q.flatMap((v, i) => { const fin = q[i + 1]; return i % 2 === 0 && fin !== undefined ? [[v, fin] as const] : []; });
}
/** contour décalé de o mètres, angles en onglet (un angle très fermé est limité) */
export const decaler = (P: Polygone, o: number): Point[] => P.map((a, i) => {
  const avant = P[(i + P.length - 1) % P.length] ?? a, apres = P[(i + 1) % P.length] ?? a, d1 = [a[0] - avant[0], a[1] - avant[1]] as const, d2 = [apres[0] - a[0], apres[1] - a[1]] as const,
    l1 = Math.hypot(...d1) || 1, l2 = Math.hypot(...d2) || 1, n1 = [d1[1] / l1, -d1[0] / l1] as const, n2 = [d2[1] / l2, -d2[0] / l2] as const,
    den = 1 + n1[0] * n2[0] + n1[1] * n2[1], k = den > 0.2 ? 1 / den : 5;
  return [a[0] + (n1[0] + n2[0]) * k * o, a[1] + (n1[1] + n2[1]) * k * o];
});

const croix = (a: Point, b: Point, p: Point): number => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
function dansTriangle(p: Point, a: Point, b: Point, c: Point): boolean {
  const t = (p1: Point, p2: Point, p3: Point): number => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]), d = [t(p, a, b), t(p, b, c), t(p, c, a)];
  return !(d.some((v) => v < 0) && d.some((v) => v > 0));
}
/** triangles qui remplissent le contour : trois numéros de point par triangle */
export function trianguler(P: Polygone): number[] {
  const triangles: number[] = [], reste = P.map((_, i) => i), pt = (i: number): Point => P[i] ?? [0, 0];
  /* oreille : coin saillant qui ne contient aucun autre point */
  const oreille = (i: number): readonly [number, number, number] | null => {
    const n = reste.length, a = reste[(i + n - 1) % n] ?? 0, b = reste[i] ?? 0, c = reste[(i + 1) % n] ?? 0;
    return croix(pt(a), pt(b), pt(c)) > 0 && !reste.some((v) => v !== a && v !== b && v !== c && dansTriangle(pt(v), pt(a), pt(b), pt(c))) ? [a, b, c] : null;
  };
  for (let essais = 0; reste.length > 3 && essais < 2000; essais++) {
    let trouve = false;
    for (let i = 0; i < reste.length && !trouve; i++) {
      const t = oreille(i);
      if (!t) continue;
      triangles.push(...t);
      reste.splice(i, 1);
      trouve = true;
    }
    if (!trouve) break;
  }
  if (reste.length >= 3) triangles.push(...reste.slice(0, 3));
  return triangles;
}
/** deux murs d'un même contour se croisent-ils ? */
export function seCroise(P: Polygone): boolean {
  const L = cotes(P), cote = (a: Point, b: Point, p: Point): number => Math.sign(croix(a, b, p));
  return L.some(([a, b], i) => L.some(([p, q], j) => j >= i + 2 && !(i === 0 && j === L.length - 1) && cote(a, b, p) * cote(a, b, q) < 0 && cote(p, q, a) * cote(p, q, b) < 0));
}
