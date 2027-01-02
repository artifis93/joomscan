/* Formes réglables du panneau « Formes » (polygone, étoile, anneau…), centrées sur (0, 0), et grille de trous. Aucun dessin. */
import type { Point } from '../../core/index.ts';

export type SorteDeForme = 'poly' | 'ell' | 'star' | 'arc' | 'rr' | 'cross' | 'rect';
export interface ReglagesDeForme {
  readonly w: number; readonly d: number; /** rotation en degrés */ readonly rot?: number;
  /** côtés ou branches */ readonly n: number; /** rayon intérieur d'une étoile, en % */ readonly k: number; /** ouverture d'un arc, en degrés */ readonly a: number;
  /** épaisseur */ readonly t: number; /** arrondi */ readonly r: number; /** segments d'un rond */ readonly s: number;
}
const borne = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v)), arrondi = (v: number): number => Math.round(v * 1000) / 1000;
const suite = (n: number, f: (i: number) => Point): Point[] => Array.from({ length: n }, (_, i) => f(i));

function points(sorte: SorteDeForme, p: ReglagesDeForme): Point[] {
  const w = Math.max(0.05, p.w) / 2, d = Math.max(0.05, p.d) / 2, sur = (a: number, f = 1): Point => [w * f * Math.cos(a), d * f * Math.sin(a)], tour = 2 * Math.PI, haut = -Math.PI / 2;
  switch (sorte) {
    case 'ell': { const n = Math.round(borne(p.s, 8, 128)); return suite(n, (i) => sur((tour * i) / n)); }
    /* nombre pair de côtés : un côté à plat en bas */
    case 'poly': { const n = Math.round(borne(p.n, 3, 64)), depart = haut + (n % 2 ? 0 : Math.PI / n); return suite(n, (i) => sur(depart + (tour * i) / n)); }
    case 'star': { const n = Math.round(borne(p.n, 3, 40)), k = borne(p.k / 100, 0.05, 0.95); return suite(2 * n, (i) => sur(haut + (Math.PI * i) / n, i % 2 ? k : 1)); }
    case 'arc': {
      const A = (borne(p.a, 10, 350) * Math.PI) / 180, n = Math.max(4, Math.round((borne(p.s, 8, 128) * A) / tour)), t = Math.min(Math.max(0.05, p.t), Math.min(w, d) * 0.95), angle = (i: number): number => Math.PI / 2 - A / 2 + (A * i) / n;
      return [...suite(n + 1, (i) => sur(angle(i))), ...suite(n + 1, (i): Point => [(w - t) * Math.cos(angle(n - i)), (d - t) * Math.sin(angle(n - i))])];
    }
    case 'rr': {
      const r = Math.max(0, Math.min(p.r, w, d)), m = r > 0.001 ? 6 : 0, centres: Point[] = [[w - r, d - r], [r - w, d - r], [r - w, r - d], [w - r, r - d]];
      return centres.flatMap(([cx, cz], q) => suite(m + 1, (i) => { const a = ((q + i / (m || 1)) * Math.PI) / 2; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; }));
    }
    case 'cross': {
      const t = Math.max(0.05, p.t), a = Math.min(t, w * 1.9) / 2, b = Math.min(t, d * 1.9) / 2;
      return [[a, b], [a, d], [-a, d], [-a, b], [-w, b], [-w, -b], [-a, -b], [-a, -d], [a, -d], [a, -b], [w, -b], [w, b]];
    }
    case 'rect': return [[w, d], [-w, d], [-w, -d], [w, -d]];
  }
}
/** contour de la forme, tourné, au millimètre, sans points confondus (coins d'un arrondi maximal) */
export function contourReglable(sorte: SorteDeForme, p: ReglagesDeForme): Point[] {
  const a = ((p.rot ?? 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), Q = points(sorte, p).map(([x, z]): Point => [arrondi(x * c - z * s), arrondi(x * s + z * c)]);
  return Q.filter((q, i) => { const o = Q[(i + 1) % Q.length] ?? q; return Math.abs(q[0] - o[0]) + Math.abs(q[1] - o[1]) > 0.002; });
}
/** centres d'une grille, autour de (x, z) */
export const grille = (x: number, z: number, colonnes: number, rangees: number, pasX: number, pasZ: number): Point[] =>
  suite(colonnes * rangees, (k) => [x + (Math.floor(k / rangees) - (colonnes - 1) / 2) * pasX, z + ((k % rangees) - (rangees - 1) / 2) * pasZ]);
