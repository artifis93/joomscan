/* Numéros des murs d'une forme dont le contour change (coins arrondis, points ajoutés ou retirés) : ce qui est accroché, et l'aspect des murs, suivent. */
import type { Point, Polygone } from '../../core/index.ts';

export interface ContourNumerote {
  /** contour, un mur par côté */ readonly P: Polygone;
  /** pour chaque mur : côté de la forme, et si c'est le côté lui-même */ readonly cote: readonly (readonly [cote: number, entier: boolean])[];
  /** la forme sans arrondi */ readonly R: Polygone;
}
export interface Accroche { wall: number; a: number }
/** aspects rangés par numéro de mur ; nom : un mur nouveau ne prend pas le nom de son voisin */
export interface Aspects { readonly table: Record<string, unknown>; readonly nom: boolean }
interface Segment { readonly m: Point; readonly d: Point; readonly l: number }

const copie = (v: unknown): unknown => (v && typeof v === 'object' ? { ...v } : v);
const vider = (t: Record<string, unknown>, depuis: number): void => { for (const k of Object.keys(t)) if (Number(k) >= depuis) Reflect.deleteProperty(t, k); };
const segment = (P: Polygone, i: number): Segment => {
  const a = P[i] ?? [0, 0], b = P[(i + 1) % P.length] ?? a, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
  return { m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], l };
};
const le = (s: Segment, a: number): Point => [s.m[0] + s.d[0] * a, s.m[1] + s.d[1] * a];
const long = (s: Segment, p: Point): number => (p[0] - s.m[0]) * s.d[0] + (p[1] - s.m[1]) * s.d[1];
/** mur qui est le côté lui-même ; −1 : arrondi sur toute sa longueur */
const murDuCote = (C: ContourNumerote, cote: number): number => C.cote.findIndex(([c, entier]) => c === cote && entier);
/** entre le milieu du mur et celui du côté entier */
const decalage = (C: ContourNumerote, j: number): number => long(segment(C.R, C.cote[j]?.[0] ?? 0), segment(C.P, j).m);
/** mur du contour le plus proche d'un point, et place le long de ce mur */
function murProche(C: ContourNumerote, p: Point): { readonly j: number; readonly t: number } {
  let m = { j: 0, t: 0, r: Infinity };
  C.P.forEach((_, j) => {
    const e = segment(C.P, j), t = Math.max(-e.l / 2, Math.min(e.l / 2, long(e, p))), q = le(e, t), r = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (r < m.r - 1e-9) m = { j, t, r };
  });
  return m;
}
const arrondie = (C: ContourNumerote): boolean => C.P.length !== C.R.length || C.cote.some(([, entier]) => !entier);

/** La forme, dont les murs commencent au numéro o, passe du contour A au contour B. Porteurs et aspects sont modifiés sur place, sur cette forme et sur les suivantes */
export function changerContour(A: ContourNumerote, B: ContourNumerote, o: number, porteurs: readonly Accroche[], aspects: readonly Aspects[]): void {
  if (A === B || (!arrondie(A) && !arrondie(B))) return;
  const n = A.P.length, m = B.P.length, pareil = n === m && A.cote.every(([c, e], j) => c === B.cote[j]?.[0] && e === B.cote[j][1]);
  const versLePlusProche = (p: Accroche, ou: Point): void => { const q = murProche(B, ou); p.wall = o + q.j; p.a = q.t; };
  for (const p of porteurs) {
    if (p.wall < o) continue;
    if (p.wall >= o + n) { p.wall += m - n; continue; }
    const j = p.wall - o, [cote, entier] = A.cote[j] ?? [0, true], a = p.a || 0;
    if (entier) {
      const u = a + decalage(A, j), k = murDuCote(B, cote);
      if (k < 0) { versLePlusProche(p, le(segment(B.R, cote), u)); continue; }
      p.wall = o + k;
      if (Math.abs(u - decalage(B, k) - p.a) > 1e-6) p.a = u - decalage(B, k);
    } else if (!pareil) versLePlusProche(p, le(segment(A.P, j), a));
  }
  if (!pareil) for (const x of aspects) suivreArrondis(A, B, o, x);
}
/** un côté garde son aspect ; un pan d'arrondi garde celui du pan de même rang, sinon prend celui de son côté (sauf le nom) */
function suivreArrondis(A: ContourNumerote, B: ContourNumerote, o: number, { table, nom }: Aspects): void {
  const n = A.P.length, m = B.P.length, avant = { ...table }, pans = (C: ContourNumerote, cote: number): number[] => C.cote.flatMap(([c, entier], j) => (c === cote && !entier ? [j] : []));
  vider(table, o);
  for (const k of Object.keys(avant)) if (Number(k) >= o + n) table[Number(k) + m - n] = avant[k];
  B.cote.forEach(([cote, entier], j) => {
    const k = murDuCote(A, cote), L = pans(A, cote), rang = entier ? 0 : Math.min(L.length - 1, pans(B, cote).indexOf(j)), de = entier && k >= 0 ? k : (L[rang] ?? k), sien = entier || L.length > 0, x = de < 0 ? undefined : avant[o + de];
    if (x !== undefined && (sien || !nom)) table[o + j] = copie(x);
  });
}
/** Aspects après un changement de numéros. nouveaux : numéro de chaque ancien mur (−1 : il n'existe plus) ; un mur nouveau de la forme (n murs à partir de o) reprend l'aspect du précédent */
export function suivreNumeros(aspects: readonly Aspects[], nouveaux: readonly number[], o = 0, n = 0): void {
  for (const { table, nom } of aspects) {
    const avant = { ...table };
    vider(table, 0);
    nouveaux.forEach((w, i) => { if (w >= 0 && avant[i] !== undefined && table[w] === undefined) table[w] = avant[i]; });
    if (!nom) for (let i = o + 1; i < o + n; i++) if (!nouveaux.includes(i) && table[i - 1] !== undefined) table[i] = copie(table[i - 1]);
  }
}
