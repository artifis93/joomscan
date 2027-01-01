/* Projecteurs sur rail : deux par tableau, placés sur le rail en face de lui et tournés vers son milieu ; et la lueur douce qu'ils font sur le mur.
   Seulement des calculs : les pièces sont dessinées par spots-tableaux.js. */
import type { PanDeMur, Point } from '../../core/index.ts';

/** un rail : son milieu, sa direction, son côté salle, sa longueur */
export interface Rail { readonly m: Point; readonly d: Point; readonly n: Point; readonly lg: number }
/** ce qu'on éclaire : milieu au mur, côté salle, demi-largeur ; seul : un projecteur au lieu de deux */
export interface Cible { readonly x: number; readonly z: number; readonly n: Point; readonly l: number; readonly seul?: boolean }
/** un projecteur : numéro du rail, place sur ce rail depuis son milieu, numéro de la cible */
export interface Projecteur { readonly rail: number; u: number; readonly cible: number }

/** place d'un projecteur sur le rail (mètres) ; distance au mur acceptée ; de côté, au-delà le projecteur éclairerait le mur en rasant */
const PLACE = 0.16, PRES = 0.4, LOIN = 2.6, BIAIS = 1.1;

/** jusqu'où un rail doit dépasser pour arriver en face de la place voulue ; infini : il n'éclaire pas ce mur */
function ecart(r: Rail, c: Cible, t: number): { manque: number; u: number } {
  const X = r.m[0] - c.x, Z = r.m[1] - c.z, w = X * c.n[0] + Z * c.n[1], sens = r.d[0] * -c.n[1] + r.d[1] * c.n[0];
  if (r.n[0] * c.n[0] + r.n[1] * c.n[1] < 0.98 || w < PRES || w > LOIN) return { manque: Infinity, u: 0 };
  const voulu = t * sens - (X * r.d[0] + Z * r.d[1]), bout = Math.max(0, r.lg / 2 - 0.06), u = Math.max(-bout, Math.min(bout, voulu));
  return { manque: Math.abs(voulu - u) > BIAIS ? Infinity : Math.abs(voulu - u), u };
}

/** sans : cibles qu'aucun rail n'éclaire */
export function placerProjecteurs(rails: readonly Rail[], cibles: readonly Cible[]): { spots: Projecteur[]; sans: number[] } {
  const spots: Projecteur[] = [], sans: number[] = [];
  cibles.forEach((c, cible) => {
    const e = Math.max(0.16, Math.min(0.5, c.l * 0.6)), poses: Projecteur[] = [];
    for (const t of c.seul ? [0] : [-e, e]) {
      let rail = -1, mieux = { manque: Infinity, u: 0 };
      rails.forEach((r, i) => {
        const q = ecart(r, c, t);
        if (q.manque < mieux.manque - 1e-9) { mieux = q; rail = i; }
      });
      if (rail >= 0) poses.push({ rail, u: mieux.u, cible });
    }
    if (poses.length === (c.seul ? 1 : 2)) spots.push(...poses);
    else sans.push(cible);
  });
  rails.forEach((r, i) => { espacer(spots.filter((s) => s.rail === i), r.lg); });
  return { spots, sans };
}

/** deux projecteurs d'un même rail ne se touchent pas : ils s'écartent, sans sortir du rail */
function espacer(L: Projecteur[], lg: number): void {
  const bout = Math.max(0, lg / 2 - 0.06), pas = Math.min(PLACE, L.length > 1 ? 2 * bout / (L.length - 1) : PLACE);
  L.sort((a, b) => a.u - b.u || a.cible - b.cible);
  /* deux qui se gênent s'écartent autant l'un que l'autre */
  for (let tour = 0; tour < 60; tour += 1) {
    L.forEach((b, i) => {
      const a = L[i - 1], m = a ? pas - (b.u - a.u) : 0;
      if (a && m > 1e-4) { a.u -= m / 2; b.u += m / 2; }
    });
    L.forEach((s) => { s.u = Math.max(-bout, Math.min(bout, s.u)); });
  }
  /* rail plein : les derniers réglages, d'un bout à l'autre */
  L.reduce((min, s) => (s.u = Math.max(s.u, min)) + pas, -bout);
  L.reduceRight((max, s) => (s.u = Math.min(s.u, max)) - pas, bout);
}

/** un pan de mur et ses ouvertures ; o : place de son milieu le long du mur de la cible */
export interface PanEclaire { readonly e: PanDeMur; readonly o: number; readonly trous: readonly { readonly a: number; readonly hw: number; readonly y: number; readonly hh: number }[]; readonly teinte: readonly [number, number, number] }
export interface Lueur { positions: number[]; uvs: number[]; couleurs: number[]; indices: number[] }

/** la lueur (milieu a le long du mur, y, demi-dimensions rx et ry) posée sur les pans, coupée au bout des murs, au sol, au plafond et autour des ouvertures */
export function etalerLueur(L: Lueur, pans: readonly PanEclaire[], a: number, y: number, rx: number, ry: number, hauteur: number): void {
  const tranches = (v0: number, v1: number, autres: readonly number[]): [number, number][] => {
    const V = [v0, ...autres.filter((v) => v > v0 && v < v1).sort((p, q) => p - q), v1];
    return V.slice(1).map((v, i) => [V[i] ?? v0, v]);
  };
  pans.forEach(({ e, o, trous, teinte }) => {
    const x0 = Math.max(a - rx - o, -e.len / 2), x1 = Math.min(a + rx - o, e.len / 2), y0 = Math.max(y - ry, 0), y1 = Math.min(y + ry, hauteur);
    if (x1 - x0 < 0.005 || y1 - y0 < 0.005) return;
    const X = tranches(x0, x1, trous.flatMap((t) => [t.a - t.hw, t.a + t.hw])), Y = tranches(y0, y1, trous.flatMap((t) => [t.y - t.hh, t.y + t.hh]));
    for (const [g, d] of X) for (const [b, h] of Y) {
      const mx = (g + d) / 2, my = (b + h) / 2;
      if (trous.some((t) => Math.abs(mx - t.a) < t.hw && Math.abs(my - t.y) < t.hh)) continue;
      const k = L.positions.length / 3;
      for (const [u, v] of [[g, b], [d, b], [d, h], [g, h]] as const) {
        L.positions.push(e.m[0] + e.d[0] * u + e.n[0] * 0.012, v, e.m[1] + e.d[1] * u + e.n[1] * 0.012);
        L.uvs.push((u + o - a) / rx / 2 + 0.5, (v - y) / ry / 2 + 0.5);
        L.couleurs.push(...teinte, 1);
      }
      L.indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  });
}
