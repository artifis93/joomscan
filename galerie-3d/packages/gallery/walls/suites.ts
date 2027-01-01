/* Murs courbes. Une salle ronde ou un angle arrondi est une suite de pans droits presque alignés (moins de 21° d'un pan au suivant). Pour accrocher, ces
   pans forment un seul mur : un tableau peut déborder sur le pan voisin, et ce qui est accroché sur les pans voisins compte comme obstacle. */
import type { PanDeMur } from '../../core/index.ts';

type Pans = readonly PanDeMur[];
export interface PanDeSuite {
  /** numéro du pan */
  readonly j: number;
  /** position de son milieu, mesurée le long du mur depuis le milieu du pan de départ */
  readonly o: number;
  /** angle avec le pan de départ, en radians */
  readonly t: number;
}
export interface Suite {
  readonly pans: readonly PanDeSuite[];
  /** vrai si le mur finit par un vrai coin : [du côté +, du côté -] */
  readonly vif: readonly [boolean, boolean];
}

const ALIGNES = 0.9335, PROCHE = 0.001;
/** angle total au-delà duquel un mur courbe n'est plus le même ; et au-delà duquel un tableau ne peut plus le suivre */
const TOUR_MAX = 2.6, SUIVI_MAX = 0.79;
/** bout du pan : s = 1 ou -1 */
const bout = (e: PanDeMur, s: number): readonly [number, number] => [e.m[0] + (s * e.d[0] * e.len) / 2, e.m[1] + (s * e.d[1] * e.len) / 2];
const colle = (a: readonly [number, number], b: readonly [number, number]): boolean => Math.abs(a[0] - b[0]) < PROCHE && Math.abs(a[1] - b[1]) < PROCHE;
const scalaire = (a: PanDeMur, b: PanDeMur): number => a.d[0] * b.d[0] + a.d[1] * b.d[1];

const connues = new WeakMap<Pans, Suite[]>();
/** déroule le mur autour du pan i, le premier de la liste */
export function suiteDe(E: Pans, i: number): Suite {
  let C = connues.get(E);
  if (!C) connues.set(E, (C = []));
  return (C[i] ??= derouler(E, i));
}
function derouler(E: Pans, i: number): Suite {
  const pans: PanDeSuite[] = [{ j: i, o: 0, t: 0 }], vif: [boolean, boolean] = [true, true], depart = E[i];
  if (!depart) return { pans, vif };
  for (const s of [1, -1]) {
    let c = i, e = depart, o = 0, t = 0;
    for (;;) {
      const ici = e, moi = c, n = E.findIndex((f, j) => j !== moi && scalaire(f, ici) > ALIGNES && colle(bout(f, -s), bout(ici, s))), f = E[n];
      if (!f) break;
      t += Math.acos(Math.min(1, scalaire(f, ici)));
      if (t > TOUR_MAX || pans.some((p) => p.j === n)) {
        vif[s > 0 ? 0 : 1] = false;
        break;
      }
      o += (s * (ici.len + f.len)) / 2;
      pans.push({ j: n, o, t });
      c = n;
      e = f;
    }
  }
  return { pans, vif };
}
/** position, le long du mur i, d'un objet accroché en a sur le mur j (null : ce n'est pas le même mur) */
export function surSuite(E: Pans, i: number, j: number, a: number): number | null {
  if (i === j) return a;
  const p = suiteDe(E, i).pans.find((q) => q.j === j);
  return p ? p.o + a : null;
}
/** l'inverse : le pan et la position pour x mesuré depuis le pan i */
export function calerSuite(E: Pans, i: number, x: number): { wall: number; a: number } | undefined {
  const L = suiteDe(E, i).pans, dans = (p: PanDeSuite): boolean => Math.abs(x - p.o) <= (E[p.j]?.len ?? 0) / 2 + 1e-6, p = L.find(dans);
  return p && { wall: p.j, a: x - p.o };
}
/** jusqu'où le centre d'un objet de demi-largeur w peut aller sur le mur i, à « marge » mètres d'un vrai coin (négatif : trop large pour ce mur) */
export function bordMur(E: Pans, i: number, w: number, marge = 0.2): number {
  const e = E[i];
  if (!e) return -1;
  const { pans, vif } = suiteDe(E, i), fin = (s: number): number => {
    let x = e.len / 2, coin = vif[s > 0 ? 0 : 1];
    for (const p of pans) if (p.o * s > 0) {
      if (p.t > SUIVI_MAX) {
        coin = false;
        break;
      }
      x = Math.max(x, p.o * s + (E[p.j]?.len ?? 0) / 2);
    }
    return x - (coin ? marge : 0);
  };
  return Math.min(pans.length > 1 ? e.len / 2 : 1e9, fin(1) - w, fin(-1) - w);
}
/** le mur i touche-t-il un autre mur par un vrai angle rentrant (coin de pièce) ? */
export function angleRentrant(E: Pans, i: number): boolean {
  const e = E[i];
  /* mur supprimé du plan */
  if (!e) return false;
  return E.some((f) => f !== e && [1, -1].some((s) => colle(bout(f, s), bout(e, -s)) && s * (f.d[0] * e.d[1] - f.d[1] * e.d[0]) > 0.36));
}
/** tableau de demi-largeur w plus large que le mur i, qui a un angle rentrant : il traverserait le mur voisin */
export const tropEtroit = (E: Pans, i: number, w: number): boolean => bordMur(E, i, w, 0) < 0 && angleRentrant(E, i);
/** décollement du mur : dans un creux, un tableau plat est posé sur ses deux bords au lieu de s'enfoncer dans le mur */
export function creuxMur(E: Pans, mur: number, a: number, w: number): number {
  const i = mur % E.length, { pans } = suiteDe(E, i), e = E[i];
  if (pans.length < 2 || !e) return 0;
  let v = 0;
  for (const p of pans) {
    const f = E[p.j];
    if (p.t > SUIVI_MAX || !p.o || !f) continue;
    const [p0, p1] = [-1, 1].map((s): [number, number] => {
      const b = bout(f, s), x = b[0] - e.m[0], z = b[1] - e.m[1];
      return [x * e.d[0] + z * e.d[1] - a, x * e.n[0] + z * e.n[1]];
    }) as [[number, number], [number, number]];
    const y = (x: number): number => p0[1] + ((p1[1] - p0[1]) * (x - p0[0])) / (p1[0] - p0[0] || 1), b0 = Math.max(-w, p0[0]), b1 = Math.min(w, p1[0]);
    if (b0 < b1) v = Math.max(v, y(b0), y(b1));
  }
  return v;
}
