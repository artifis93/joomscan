/* Trous percés dans les murs et volumes : faces traversées et tunnels entre elles. La 3D et le plan passent par ici : ils montrent les mêmes trous. */
import type { PanDeMur, Polygone } from '../../core/index.ts';

/** ax : 'x' si le trou traverse de gauche à droite, sinon de bas en haut ; d : décalage depuis le milieu ; y : bas ; w, h : largeur et hauteur */
export interface Trou { readonly ax?: string; readonly d: number; readonly y: number; readonly w: number; readonly h: number }
/** hauteurs du haut de la plinthe et du haut des murs */
export interface Hauteurs { readonly plinthe: number; readonly mur: number }
interface Morceau { readonly i: number; readonly p: number; readonly lo: number; readonly hi: number }
/** côtés alignés qui se touchent : une seule face, à la position p, de lo à hi */
export interface Face { readonly p: number; lo: number; hi: number; readonly segs: Morceau[] }
export interface Percage { readonly x: boolean; readonly o: 0 | 1; readonly pos: number; readonly g: number; readonly dr: number; readonly y: number; readonly hh: number; readonly faces: Face[] }
export interface Tunnel { readonly x: boolean; readonly pos: number; readonly y: number; readonly hh: number; readonly w: number; readonly p0: number; readonly p1: number; readonly i: number }
export interface TrouDeMur { readonly t: 1; readonly a: number; readonly w: number; readonly y: number; readonly hh: number }
export interface FormePercee { readonly pts: Polygone; readonly trous: readonly Trou[]; readonly cotes: readonly { readonly i: number; readonly e: PanDeMur }[] }

const BORD = 0.2, HAUTEUR_MIN = 0.05;

export function facesAlignees(morceaux: readonly Morceau[]): Face[] {
  const F: Face[] = [];
  for (const s of [...morceaux].sort((a, b) => a.p - b.p || a.lo - b.lo)) {
    const f = F.find((q) => Math.abs(q.p - s.p) < 0.01 && s.lo <= q.hi + 0.01 && s.hi >= q.lo - 0.01);
    if (f) {
      f.lo = Math.min(f.lo, s.lo);
      f.hi = Math.max(f.hi, s.hi);
      f.segs.push(s);
    } else F.push({ p: s.p, lo: s.lo, hi: s.hi, segs: [s] });
  }
  return F;
}
/** ce qu'un trou traverse dans une forme : ses faces percées, rangées par position, et la hauteur vraiment percée (hh) */
function facesPercees(t: Trou, pts: Polygone, cotes: FormePercee['cotes'], { plinthe, mur }: Hauteurs): Percage {
  const x = t.ax === 'x', m = x ? 0 : 1, o = x ? 1 : 0, v = pts.map((p) => p[o]), pos = (Math.min(...v) + Math.max(...v)) / 2 + t.d, g = pos - t.w / 2, dr = pos + t.w / 2,
    y = Math.max(plinthe + 0.02, Math.min(t.y, mur - 0.2)),
    morceaux = cotes.filter(({ e }) => Math.abs(e.n[m]) >= 0.95).map(({ i, e }) => {
      const d = (Math.abs(e.d[o]) * e.len) / 2;
      return { i, p: e.m[m], lo: e.m[o] - d, hi: e.m[o] + d };
    });
  return { x, o, pos, g, dr, y, hh: Math.min(t.h, mur - 0.1 - y), faces: facesAlignees(morceaux).filter((f) => !(g < f.lo + BORD - 1e-6 || dr > f.hi - BORD + 1e-6)) };
}
/** trous de chaque mur (par numéro) et tunnels d'une face à la suivante */
export function trousEnTravers(formes: readonly FormePercee[], hauteurs: Hauteurs): { readonly faces: Record<number, TrouDeMur[]>; readonly tunnels: Tunnel[] } {
  const faces: Record<number, TrouDeMur[]> = {}, tunnels: Tunnel[] = [];
  for (const { pts, trous, cotes } of formes) for (const t of trous) {
    const { x, o, pos, g, dr, y, hh, faces: F } = facesPercees(t, pts, cotes, hauteurs);
    if (hh < HAUTEUR_MIN) continue;
    for (const s of F.flatMap((f) => f.segs)) {
      const u = Math.max(g, s.lo), v = Math.min(dr, s.hi), e = cotes.find((c) => c.i === s.i)?.e;
      if (v - u < 0.005 || !e) continue;
      (faces[s.i] ??= []).push({ t: 1, a: ((u + v) / 2 - e.m[o]) * e.d[o], w: v - u, y, hh });
    }
    F.forEach((f, k) => {
      const fin = F[k + 1], i = f.segs[0]?.i;
      if (k % 2 === 0 && fin && i !== undefined) tunnels.push({ x, pos, y, hh, w: t.w, p0: f.p, p1: fin.p, i });
    });
  }
  return { faces, tunnels };
}
/** Pourquoi un trou de largeur w, à d du milieu, ne ressortirait pas de la forme (vide : il ressort). Chaque face rencontrée doit le contenir en entier, à 20 cm
    près, et les faces vont par deux. Sinon, dans un L, il ne serait percé que d'un côté */
export function refusDeTraverser(P: Polygone, enX: boolean, d: number, w: number): '' | 'angle' | 'ferme' {
  const m = enX ? 0 : 1, o = enX ? 1 : 0, u = P.map((p) => p[o]), pos = (Math.min(...u) + Math.max(...u)) / 2 + d, g = pos - w / 2, dr = pos + w / 2, morceaux: Morceau[] = [];
  const touche = (lo: number, hi: number): boolean => hi > g + 1e-6 && lo < dr - 1e-6;
  for (const [i, a] of P.entries()) {
    const b = P[(i + 1) % P.length] ?? a, lo = Math.min(a[o], b[o]), hi = Math.max(a[o], b[o]);
    if (hi - lo < 1e-6) continue;
    if (Math.abs(b[m] - a[m]) <= 0.33 * (hi - lo)) morceaux.push({ i, p: (a[m] + b[m]) / 2, lo, hi });
    else if (touche(lo, hi)) return 'angle';
  }
  const faces = facesAlignees(morceaux).filter((f) => touche(f.lo, f.hi));
  if (faces.some((f) => g < f.lo + BORD - 1e-6 || dr > f.hi - BORD + 1e-6)) return 'angle';
  return faces.length > 0 && faces.length % 2 === 0 ? '' : 'ferme';
}
