/* Coins arrondis et orientation des formes du plan, sans dessin ni 3D */
import type { Point, Polygone } from '../../core/index.ts';
import { contour, enFormeLibre, poserContour, type Forme } from './formes.ts';

/** a : arrondi, i : inversé (creusé), c : chanfrein (coupé droit) */
export type SorteDeCoin = 'a' | 'i' | 'c';
export interface Coin {
  readonly i: number; /** sommet */ readonly V: Point;
  /** directions des deux côtés */ readonly u1: Point; readonly u2: Point; /** direction du dedans */ readonly b: Point;
  /** angle, et sinus de sa moitié */ readonly al: number; readonly s: number;
  /** plus grand rayon possible */ readonly max: number;
}
export interface Rayons { readonly cr: readonly number[]; readonly ck: readonly SorteDeCoin[] }
export interface ContourArrondi {
  readonly P: Point[];
  /** pour chaque mur du contour : côté de la forme, et si c'est le côté lui-même (sinon un pan d'arrondi, compté avec le côté qui le précède) */
  readonly cote: (readonly [cote: number, entier: boolean])[];
}
const arrondi3 = (v: number): number => Math.round(v * 1000) / 1000, RAD = Math.PI / 180;

/** la pièce de base et les cercles n'ont pas de coin à arrondir */
export const arrondissable = (q: Forme): boolean => !q['base'] && q.t !== 'circle';
/** coins du contour ; null : points confondus, angle plat ou replié */
export const coins = (P: Polygone): (Coin | null)[] => P.map((V, i) => {
  const A = P[(i + P.length - 1) % P.length] ?? V, B = P[(i + 1) % P.length] ?? V, l1 = Math.hypot(A[0] - V[0], A[1] - V[1]), l2 = Math.hypot(B[0] - V[0], B[1] - V[1]);
  if (l1 < 1e-6 || l2 < 1e-6) return null;
  const u1: Point = [(A[0] - V[0]) / l1, (A[1] - V[1]) / l1], u2: Point = [(B[0] - V[0]) / l2, (B[1] - V[1]) / l2], al = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])));
  if (al < 0.05 || al > Math.PI - 0.02) return null;
  const bx = u1[0] + u2[0], bz = u1[1] + u2[1], l = Math.hypot(bx, bz) || 1;
  return { i, V, u1, u2, b: [bx / l, bz / l], al, s: Math.sin(al / 2), max: (Math.min(l1, l2) / 2) * Math.tan(al / 2) };
});
/** rayon et sorte de chaque coin ; réglages d'un autre nombre de coins : ignorés */
export function rayons(q: Forme, n: number): Rayons {
  const liste = <T>(v: unknown, defaut: T): readonly T[] => (Array.isArray(v) && v.length === n ? (v as T[]) : Array.from({ length: n }, () => defaut));
  return { cr: liste(q['cr'], 0), ck: liste<SorteDeCoin>(q['ck'], 'a') };
}
/** points d'un coin de rayon r ; en arc, un pas de 10° au plus */
function pointsDuCoin(k: Coin, r: number, sorte: SorteDeCoin): Point[] {
  const t = r / Math.tan(k.al / 2), sur = (u: Point): Point => [k.V[0] + u[0] * t, k.V[1] + u[1] * t], A = sur(k.u1), B = sur(k.u2);
  if (sorte === 'c') return [A, B];
  const O: Point = sorte === 'i' ? k.V : [k.V[0] + (k.b[0] * r) / k.s, k.V[1] + (k.b[1] * r) / k.s], rayon = sorte === 'i' ? t : r, a0 = Math.atan2(A[1] - O[1], A[0] - O[0]);
  let da = Math.atan2(B[1] - O[1], B[0] - O[0]) - a0;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da < -Math.PI) da += 2 * Math.PI;
  const n = Math.max(3, Math.ceil(Math.abs(da) / (Math.PI / 18)));
  return Array.from({ length: n + 1 }, (_, j) => { const a = a0 + (da * j) / n; return [O[0] + rayon * Math.cos(a), O[1] + rayon * Math.sin(a)]; });
}
/** contour de la forme avec ses coins arrondis */
export function contourArrondi(q: Forme): ContourArrondi {
  const P = contour(q), n = P.length, { cr, ck } = rayons(q, n);
  if (!arrondissable(q) || !cr.some((r) => r > 0)) return { P, cote: P.map((_, i) => [i, true] as const) };
  const C = coins(P), L: { readonly p: Point; readonly cote: readonly [number, boolean] }[] = [];
  P.forEach((V, i) => {
    const k = C[i], voulu = Number(cr[i]) || 0;
    if (!k || voulu <= 0) { L.push({ p: V, cote: [i, true] }); return; }
    const points = pointsDuCoin(k, Math.min(voulu, k.max), ck[i] || 'a');
    points.forEach((p, j) => { L.push({ p, cote: j < points.length - 1 ? [(i + n - 1) % n, false] : [i, true] }); });
  });
  /* deux arrondis au maximum se rejoignent : leur point commun n'est gardé qu'une fois (un mur de longueur nulle met toute la salle « hors des murs ») */
  const gardes = L.filter(({ p }, i) => { const s = L[(i + 1) % L.length]?.p ?? p; return Math.hypot(s[0] - p[0], s[1] - p[1]) > 1e-5; });
  return { P: gardes.map((x) => x.p), cote: gardes.map((x) => x.cote) };
}

/** degrés ramenés entre 0 et 360, au dixième */
export function angleNormal(a: number): number {
  const n = (Math.round(a * 10) / 10) % 360;
  return n < 0 ? n + 360 : n;
}
/** orientation en degrés, sens des aiguilles d'une montre sur le plan (comme les meubles) ; un quart de tour q.r + 1 = −90° */
export const orientation = (q: Forme): number => (typeof q['ang'] === 'number' ? q['ang'] : ((4 - (((q.r ?? 0) | 0) % 4)) % 4) * 90);
const tourner = (p: Point, C: Point, degres: number): Point => {
  const co = Math.cos(-degres * RAD), si = Math.sin(-degres * RAD), x = p[0] - C[0], z = p[1] - C[1];
  return [C[0] + x * co - z * si, C[1] + x * si + z * co];
};
/** un quart de tour sur place */
function quartDeTour(q: Forme): void {
  const cx = q.x + q.w / 2, cz = q.z + q.d / 2;
  q.r = (((q.r ?? 0) | 0) + 1) % 4;
  [q.w, q.d] = [q.d, q.w];
  q.x = cx - q.w / 2;
  q.z = cz - q.d / 2;
}
/** Fait pivoter la forme sur place ou autour de « centre » ; par quarts de tour elle garde sa sorte, sinon elle devient une forme libre */
export function pivoter(q: Forme, degres: number, centre?: Point): void {
  const avant = orientation(q), P = contour(q), x = P.map((p) => p[0]), z = P.map((p) => p[1]), sien: Point = [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...z) + Math.max(...z)) / 2], C = centre ?? sien, quarts = Math.round(degres / 90);
  if (Math.abs(degres - quarts * 90) < 1e-6) {
    for (let i = ((-quarts % 4) + 4) % 4; i > 0; i--) quartDeTour(q);
    const ou = tourner(sien, C, degres);
    q.x = arrondi3(q.x + ou[0] - sien[0]);
    q.z = arrondi3(q.z + ou[1] - sien[1]);
  } else { enFormeLibre(q); poserContour(q, contour(q).map((p) => tourner(p, C, degres))); }
  q['ang'] = angleNormal(avant + degres);
}
