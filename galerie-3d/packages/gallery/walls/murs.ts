/* Les murs d'après le plan : leur liste numérotée, et où se retrouve un mur ou un tableau quand cette liste change. */
import { cotes, type PanDeMur, type Point, type Polygone } from '../../core/index.ts';

export interface Mur extends PanDeMur {
  /** premier mur et nombre de murs du même contour ; rang dans ce contour */
  o: number; c: number; i: number;
  /** pan d'une colonne ronde */
  readonly circ: boolean | undefined;
  /** contour extérieur d'une salle */
  readonly ol: boolean;
}
export interface Ouverture { readonly e: Mur; readonly a: number; readonly W: number }
export interface Murs {
  readonly E: Mur[];
  /** numéro du premier mur de chaque contour */
  readonly loopStart: number[];
  /** ouverture de la salle et numéro du mur qui la suit ; null et -1 : aucune */
  readonly gap: Ouverture | null;
  readonly gapI: number;
}
const MUR_MIN = 0.2, OUVERTURE_MIN = 0.5;

/** les murs, dans l'ordre de leurs numéros : les côtés de chaque contour ; celui de l'ouverture compte pour deux. ronds : contours à dessiner en
    cylindre. porte : côté du premier contour (e), position (a) et largeur (w) de l'ouverture ; null : les contours sont des volumes, sans ouverture */
export function construireMurs(contours: readonly Polygone[], ronds: readonly (boolean | undefined)[], porte: { readonly e: number; readonly a: number; readonly w?: number } | null): Murs {
  const E: Mur[] = [], loopStart: number[] = [];
  contours.forEach((P, li) => {
    const o = E.length;
    loopStart.push(o);
    cotes(P).forEach(([a, b], i) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1e-6, d: Point = [dx / len, dz / len];
      E.push({ m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d, n: [-d[1], d[0]], len, o, c: P.length, i, circ: ronds[li], ol: li === 0 && !!porte });
    });
  });
  const nb = contours[0]?.length ?? 0, rang = porte ? Math.min(porte.e, nb - 1) : -1, e = E[rang], W = porte && e ? Math.min(porte.w || 3.5, e.len - 0.6) : 0;
  if (!porte || !e || W <= OUVERTURE_MIN) return { E, loopStart, gap: null, gapI: -1 };
  const lim = e.len / 2 - W / 2 - MUR_MIN, a = Math.max(-lim, Math.min(lim, porte.a)),
    morceau = (t0: number, t1: number): Mur => {
      const mid = (t0 + t1) / 2;
      return { m: [e.m[0] + e.d[0] * mid, e.m[1] + e.d[1] * mid], d: e.d, n: e.n, len: t1 - t0, circ: false, ol: true, o: 0, c: 0, i: 0 };
    }, avant = morceau(-e.len / 2, a - W / 2), apres = morceau(a + W / 2, e.len / 2);
  if (avant.len <= MUR_MIN || apres.len <= MUR_MIN) return { E, loopStart, gap: null, gapI: -1 };
  E.splice(rang, 1, avant, apres);
  E.forEach((q, k) => {
    if (k > nb) q.o += 1;
    else Object.assign(q, { o: 0, c: nb + 1, i: k });
  });
  return { E, loopStart: loopStart.map((n, li) => (li ? n + 1 : n)), gap: { e, a, W }, gapI: rang + 1 };
}

export const memeLigne = (e: PanDeMur, q: PanDeMur): boolean => e.n[0] * q.n[0] + e.n[1] * q.n[1] > 0.999 && Math.abs((q.m[0] - e.m[0]) * e.n[0] + (q.m[1] - e.m[1]) * e.n[1]) < 0.02;
const surMur = (e: PanDeMur, x: number, z: number): number => (x - e.m[0]) * e.d[0] + (z - e.m[1]) * e.d[1];

/** pour chaque mur d'après, le mur d'avant qu'il recouvre le plus ; -1 : aucun. touche : ils doivent vraiment se recouvrir, être alignés ne suffit pas */
export function ancienMur(avant: readonly PanDeMur[], apres: readonly PanDeMur[], touche: boolean): number[] {
  return apres.map((e) => {
    let mur = -1, max = -1e9;
    avant.forEach((q, j) => {
      if (!memeLigne(e, q)) return;
      const t = surMur(e, q.m[0], q.m[1]), commun = Math.min(e.len / 2, t + q.len / 2) - Math.max(-e.len / 2, t - q.len / 2);
      if (commun > max) {
        max = commun;
        mur = j;
      }
    });
    return touche && max <= 1e-6 ? -1 : mur;
  });
}
/** même endroit dans la salle, sur les murs d'après : position a du mur q. bord(i, marge) : position extrême sur le mur i. Si l'endroit est pris par
    l'ouverture, juste à côté ; null : ce mur n'existe plus */
export function memeEndroit(q: PanDeMur, a: number, apres: readonly PanDeMur[], bord: (i: number, marge: number) => number): { readonly wall: number; readonly a: number } | null {
  const x = q.m[0] + q.d[0] * a, z = q.m[1] + q.d[1] * a;
  let mieux: { i: number; t: number; depasse: number } | null = null;
  for (const [i, e] of apres.entries()) {
    if (!memeLigne(e, q)) continue;
    const t = surMur(e, x, z), depasse = Math.max(0, Math.abs(t) - bord(i, 0));
    if (!mieux || depasse < mieux.depasse - 1e-6 || (depasse < mieux.depasse + 1e-6 && Math.abs(t) < Math.abs(mieux.t))) mieux = { i, t, depasse };
  }
  if (!mieux) return null;
  const { i, t, depasse } = mieux;
  if (depasse <= 1e-6) return { wall: i, a: Math.abs(t - a) > 1e-6 ? t : a };
  const l = Math.max(0, bord(i, 0.2));
  return { wall: i, a: Math.max(-l, Math.min(l, t)) };
}
