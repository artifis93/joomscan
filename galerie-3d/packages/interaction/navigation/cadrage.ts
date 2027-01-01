/* Où placer le visiteur : devant une œuvre ou un mur, au centre de la salle, à la place libre la plus proche. Calculs seulement, en mètres et radians. */
import { boite, type PanDeMur, type Place, type Polygone } from '../../core/index.ts';

/** vrai si un visiteur tient à cet endroit */
export type Dedans = (x: number, z: number) => boolean;
export interface OeuvreVue { readonly w: number; readonly h: number; readonly f?: number; readonly m?: number; readonly cont?: unknown; readonly video?: unknown; readonly a: number; readonly y: number }
export interface Cadrage extends Place {
  /** point du mur regardé */
  readonly vise: readonly [number, number];
  readonly ry: number;
  /** champ de vision, hauteur des yeux et inclinaison du regard */
  readonly fovb: number; readonly vy: number; readonly pitch: number;
}
/** hauteur vue à 1 m de distance, avec le champ de vision normal */
const VUE = 1.0926;
const borner = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

/** recule depuis le point (px, pz) du mur e, de d mètres au plus, jusqu'à tenir dans la salle ; reste : distance du dernier essai, moins un pas */
function reculer(e: PanDeMur, px: number, pz: number, d: number, mini: number, dedans: Dedans): Place & { readonly reste: number } {
  let reste = d, x: number, z: number;
  do {
    x = px + e.n[0] * reste;
    z = pz + e.n[1] * reste;
    reste -= 0.3;
  } while (!dedans(x, z) && reste > mini);
  return { x, z, reste };
}
/** Face au mur e, l'œuvre k centrée en (px, pz) remplit la part mg de l'écran de rapport asp ; le regard reste horizontal (image droite), les yeux à la hauteur
    de l'œuvre. large : si la pièce empêche de reculer assez, le champ de vision s'élargit pour qu'elle tienne entière */
export function cadrer(k: OeuvreVue, e: PanDeMur, px: number, pz: number, asp: number, mg: number, large: boolean, dedans: Dedans): Cadrage {
  const bord = k.cont ? 0 : 2 * ((k.m || 0) + (k.f || 0)), W = (2 * (k.w + bord)) / 200, H = (2 * (k.h + bord)) / 200, cy = k.video ? k.y - 0.1 : k.y,
    ideal = Math.max(H / (mg * VUE), W / (mg * VUE * asp)) * (k.video ? 1.18 : 1), { x, z, reste } = reculer(e, px, pz, borner(ideal, 0.8, 7), 0.5, dedans),
    du = reste + 0.3, tangente = Math.max(H / (2 * mg * du), W / (2 * mg * du * asp)), vy = Number.isFinite(cy) ? borner(cy, 1, 2.2) : 1.5;
  return { x, z, vise: [px, pz], ry: Math.atan2(-e.n[0], -e.n[1]), fovb: large && Number.isFinite(tangente) ? borner(2 * Math.atan(tangente), 1, 1.45) : 1, vy,
    pitch: Number.isFinite(cy) ? -Math.atan2(cy - vy, Math.hypot(x - px, z - pz) || 1) : 0 };
}
/** face au mur e, devant le point a, assez loin pour le voir */
export function devantMur(e: PanDeMur, a: number, dedans: Dedans): { readonly but: Place; readonly cap: number } {
  const { x, z } = reculer(e, e.m[0] + e.d[0] * a, e.m[1] + e.d[1] * a, borner(e.len * 0.35, 1.5, 3.2), 0.4, dedans);
  return { but: { x, z }, cap: Math.atan2(-e.n[0], -e.n[1]) };
}
/** centre de la salle : milieu de ses bords, sinon moyenne de ses coins ; null si les deux sont pris (cour, colonne) */
export function centreSalle(P: Polygone, dedans: Dedans): Place | null {
  const { x0, x1, z0, z1 } = boite(P), moyenne = (i: 0 | 1): number => P.reduce((s, p) => s + p[i], 0) / P.length;
  return [{ x: (x0 + x1) / 2, z: (z0 + z1) / 2 }, { x: moyenne(0), z: moyenne(1) }].find((c) => dedans(c.x, c.z)) ?? null;
}
/** place libre la plus proche de (x, z) : sur des cercles de plus en plus grands, du rayon « de » au rayon « a » ; null : aucune */
export function libreAutour(x: number, z: number, dedans: Dedans, { de = 0, a = 8, pas = 0.5, rayons = 16 } = {}): Place | null {
  for (let r = de; r <= a; r += pas) for (let k = 0; k < (r ? rayons : 1); k++) {
    const t = (k / rayons) * 2 * Math.PI, c = { x: x + r * Math.cos(t), z: z + r * Math.sin(t) };
    if (dedans(c.x, c.z)) return c;
  }
  return null;
}
/** plus petit angle pour aller de « de » à « vers », entre -π et π */
export function angleVers(de: number, vers: number): number {
  let d = vers - de;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}
/** rang de l'œuvre suivante (pas = 1) ou précédente (-1) parmi n, la visite tourne en rond ; i = -1 : aucune œuvre regardée */
export const rangSuivant = (i: number, pas: number, n: number): number => (i < 0 ? (pas > 0 ? 0 : n - 1) : (i + pas + n) % n);
