/* Ce qui donne leur direction aux ombres du sol, et la place de ces ombres : calculs sur le plan de la salle, sans moteur 3D. */
import type { Geometrie, PanDeMur } from '../../core/index.ts';
import type { Lampe, Source } from './shadow-contact.ts';

/** vitre ou ouverture d'un mur : position le long du mur, hauteur du milieu, demi-largeur, demi-hauteur. o : ouverture libre ; t : à travers un volume */
export interface Vitre { readonly wall: number; readonly a: number; readonly y: number; readonly hw: number; readonly hh: number; readonly o?: unknown; readonly t?: unknown }
/** tableau accroché, éclairé par ses projecteurs */
export interface Accroche { readonly wall: number; readonly a: number; readonly y: number; readonly cont?: unknown }
export interface Lieu {
  readonly E: readonly PanDeMur[];
  readonly vitres: readonly Vitre[];
  /** ouverture principale : mur, position, largeur */
  readonly entree: { readonly e: PanDeMur; readonly a: number; readonly W: number } | null;
  readonly hauteur: number;
  readonly tableaux: readonly Accroche[];
  /** luminosité d'une fenêtre, de 0 à 100 */
  readonly luminosite: (vitre: number) => number;
}

/** part de l'éclairage du sol en dessous de laquelle une lumière ne donne pas d'ombre */
const SEUIL = 0.08;
/** une direction domine, comme en photo de studio : les autres lumières ne laissent qu'une ombre discrète */
const SECONDAIRES = 0.3, SEUIL_SECONDAIRE = 0.06, NOMBRE = 3;

/** position, le long du mur e, du point (x, z) */
const lelong = (e: PanDeMur, x: number, z: number): number => (x - e.m[0]) * e.d[0] + (z - e.m[1]) * e.d[1];
const devant = (e: PanDeMur, x: number, z: number): number => (x - e.m[0]) * e.n[0] + (z - e.m[1]) * e.n[1];

/** Lumières qui comptent pour une ombre posée en (x, z) : fenêtres, ouvertures, projecteurs des tableaux, trois au plus, de la plus forte à la plus faible.
    Une lumière cachée par un mur ou une cloison ne compte pas */
export function lampesDuSol(x: number, z: number, { E, vitres, entree, hauteur, tableaux, luminosite }: Lieu): Lampe[] {
  const L: Lampe[] = [];
  const cachee = (X: number, Z: number, mur: number): boolean => E.some((e, i) => {
    if (i === mur) return false;
    const a = devant(e, x, z), b = devant(e, X, Z);
    if (a * b >= 0) return false;
    const k = a / (a - b), t = lelong(e, x + (X - x) * k, z + (Z - z) * k);
    return Math.abs(t) < e.len / 2 && !vitres.some((w) => w.wall === i && w.o && Math.abs(t - w.a) < w.hw);
  });
  const poser = (X: number, Y: number, Z: number, r: number, force: number, mur: number): void => {
    const d2 = (X - x) ** 2 + (Z - z) ** 2 + Y * Y, eclairement = (force * Y) / Math.sqrt(d2) / (d2 + 1), f = (0.7 * eclairement) / (eclairement + 0.22);
    if (f > SEUIL && !cachee(X, Z, mur)) L.push({ x: X, y: Y, z: Z, r, f });
  };
  vitres.forEach((w, i) => {
    const e = E[w.wall];
    if (e && !w.t) poser(e.m[0] + e.d[0] * w.a, w.o ? 1.7 : w.y + w.hh * 0.3, e.m[1] + e.d[1] * w.a, Math.min(1, w.hw), 14 * w.hw * w.hh * (w.o ? 1 : Math.max(0, Math.min(100, luminosite(i))) / 100), w.wall);
  });
  if (entree) poser(entree.e.m[0] + entree.e.d[0] * entree.a, 1.8, entree.e.m[1] + entree.e.d[1] * entree.a, Math.min(1, entree.W / 2), 5 * entree.W, -1);
  /* les deux projecteurs d'un tableau, vus du sol, comptent pour un (placés comme dans gallery/artworks/oeuvres.js) */
  for (const k of tableaux) {
    const e = k.wall >= 0 && !k.cont ? E[k.wall % E.length] : undefined;
    if (!e) continue;
    const d = Math.max(0.6, Math.min(1.5, hauteur - 0.1 - k.y));
    poser(e.m[0] + e.d[0] * k.a + e.n[0] * d, k.y + d, e.m[1] + e.d[1] * k.a + e.n[1] * d, 0.12, 4, k.wall);
  }
  return L.sort((a, b) => b.f - a.f).slice(0, NOMBRE).map((q, i) => (i ? { ...q, f: q.f * SECONDAIRES } : q)).filter((q, i) => !i || q.f > SEUIL_SECONDAIRE);
}

const arrondir = (v: number, pas: number): number => Math.round(v / pas) * pas;
/** Lumières arrondies, dans le repère de l'objet : deux meubles voisins et identiques peuvent partager la même image d'ombre. soleil : sa direction au sol */
export const arrondirSources = (lampes: readonly Lampe[], soleil: { readonly x: number; readonly z: number }): Source[] => [
  ...lampes.map((q) => ({ x: arrondir(q.x, 0.1), y: arrondir(q.y, 0.05), z: arrondir(q.z, 0.1), r: arrondir(q.r, 0.05), f: arrondir(q.f, 0.02) })),
  { soleil: 1, x: arrondir(soleil.x, 0.02), z: arrondir(soleil.z, 0.02), f: lampes.length ? 0.12 : 0.4 },
];

/** Un mur est-il assez près pour couper l'ombre d'un objet posé en (x, z) ? */
export function presDuBord(x: number, z: number, dansLaSalle: (x: number, z: number) => boolean): boolean {
  if (!dansLaSalle(x, z)) return false;
  for (let k = 0; k < 16; k++) for (const r of [0.9, 1.8, 2.7]) if (!dansLaSalle(x + r * Math.cos((k * Math.PI) / 8), z + r * Math.sin((k * Math.PI) / 8))) return true;
  return false;
}

/** Sol qui peut recevoir l'ombre d'un objet posé en (x, z) : jusqu'au pied du mur, mais pas juste derrière une cloison placée devant l'objet.
    auSol : ce point est dans la salle. Une ouverture libre laisse passer l'ombre */
export function solDevant(E: readonly PanDeMur[], x: number, z: number, auSol: (x: number, z: number) => boolean): (x: number, z: number) => boolean {
  const murs = E.filter((e) => e.len > 1e-4 && devant(e, x, z) >= 0), ouvert = (e: PanDeMur, a: number): boolean => {
    const o = e['op'] as { readonly a: number; readonly w: number } | null | undefined;
    return !!o && Math.abs(a - o.a) < o.w / 2;
  };
  return (u, w) => auSol(u, w) && murs.every((e) => {
    const n = devant(e, u, w), a = lelong(e, u, w);
    return n >= 0 || n < -DERRIERE || Math.abs(a) > e.len / 2 || ouvert(e, a);
  });
}
/** profondeur, derrière un mur, où l'ombre est arrêtée */
const DERRIERE = 0.6;

/* pied des murs : [distance au mur, force]. Ombre de quelques centimètres, fondue sur 30 cm. Plus fin qu'un pixel dès qu'on s'éloigne, l'ancien liseré
   de 5 mm n'apparaissait qu'en pointillé */
const PIED = [[0, 0.3], [0.012, 0.24], [0.035, 0.13], [0.09, 0.07], [0.18, 0.03], [0.3, 0]] as const;
const AU_SOL = 0.0055, TOUR_ANGLE = 6;
export interface Bande { readonly positions: number[]; readonly couleurs: number[]; readonly indices: number[] }

/** Ombre continue au pied des murs, arrêtée aux ouvertures, arrondie autour des angles saillants (cloisons, piliers). retrait : de la plinthe dans le mur */
export function piedDesMurs({ E }: Pick<Geometrie, 'E'>, vitres: readonly Vitre[], retrait: number, dansLaSalle: (x: number, z: number) => boolean): Bande {
  const positions: number[] = [], couleurs: number[] = [], indices: number[] = [], n = PIED.length;
  type Trait = (r: number) => readonly [number, number, number];
  const bande = (a: Trait, b: Trait): void => {
    const o = positions.length / 3;
    for (const [r, f] of PIED) {
      positions.push(...a(r), ...b(r));
      couleurs.push(0, 0, 0, f, 0, 0, 0, f);
    }
    for (let k = 0; k < n - 1; k++) {
      const q = o + 2 * k;
      indices.push(q, q + 1, q + 3, q, q + 3, q + 2);
    }
  };
  E.forEach((e, i) => {
    const point = (t: number): Trait => (r) => [e.m[0] + e.d[0] * t + e.n[0] * (r - retrait), AU_SOL, e.m[1] + e.d[1] * t + e.n[1] * (r - retrait)];
    let morceaux: (readonly [number, number])[] = [[-e.len / 2, e.len / 2]];
    for (const w of vitres) if (w.wall === i && w.o) morceaux = morceaux.flatMap(([u, v]): (readonly [number, number])[] => (w.a + w.hw <= u || w.a - w.hw >= v ? [[u, v]] : ([[u, w.a - w.hw], [w.a + w.hw, v]] as const).filter((q) => q[1] - q[0] > 0.01)));
    for (const [u, v] of morceaux) bande(point(u), point(v));
    for (const s of [-1, 1]) {
      const x = e.m[0] + (e.d[0] * s * e.len) / 2, z = e.m[1] + (e.d[1] * s * e.len) / 2;
      if (!dansLaSalle(x + (e.d[0] * s - e.n[0]) * 0.04, z + (e.d[1] * s - e.n[1]) * 0.04)) continue;
      const rayon = (k: number): Trait => (r) => {
        const t = ((k / TOUR_ANGLE) * Math.PI) / 4, c = Math.max(0, r - retrait);
        return [x + (e.n[0] * Math.cos(t) + e.d[0] * s * Math.sin(t)) * c, AU_SOL, z + (e.n[1] * Math.cos(t) + e.d[1] * s * Math.sin(t)) * c];
      };
      for (let k = 0; k < TOUR_ANGLE; k++) bande(rayon(k), rayon(k + 1));
    }
  });
  return { positions, couleurs, indices };
}

export interface CadreSoleil { readonly centre: readonly [number, number, number]; readonly recul: number; readonly profondeur: number; readonly largeur: number }
/** Cadre de l'ombre portée par le soleil : toute la salle, toit compris. Sans lui, la profondeur irait jusqu'à la portée de la caméra (10 km), la marge de
    précision vaudrait 6 m et l'ombre des meubles ne se verrait jamais */
export function cadreDuSoleil(boite: { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number }, hauteur: number, d: { readonly x: number; readonly y: number; readonly z: number }): CadreSoleil {
  const { x0, x1, z0, z1 } = boite, haut = hauteur + 3.5, centre = [(x0 + x1) / 2, haut / 2, (z0 + z1) / 2] as const, rayon = Math.hypot(x1 - x0, z1 - z0, haut) / 2 + 0.3;
  let p = 0;
  for (const x of [x0, x1]) for (const z of [z0, z1]) for (const y of [-0.1, haut]) p = Math.max(p, Math.abs((x - centre[0]) * d.x + (y - centre[1]) * d.y + (z - centre[2]) * d.z));
  p += 0.3;
  return { centre, recul: p + 1, profondeur: 2 * p, largeur: 2 * rayon };
}
