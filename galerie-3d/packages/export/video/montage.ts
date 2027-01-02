/* ===== Exporter en vidéo, 1/4 : le montage =====
   Calculs seuls, sans écran ni 3D : la suite des plans (générique, trajets, arrêts devant les tableaux, fin), leur durée,
   le chemin de la caméra qui contourne les murs, et la position de la caméra à chaque instant. */
import type { Point } from '../../core/types/projet.ts';
import type { Carton } from './cartons.ts';

/** mètres par seconde */
export const VITESSES: Readonly<Record<string, number>> = { lente: 0.8, normale: 1.3, rapide: 2 };
const VITESSE_NORMALE = 1.3;

/** Place et regard de la caméra ; « vise » : point regardé en chemin */
export interface Pose { readonly x: number; readonly z: number; readonly y: number; readonly ry: number; readonly pitch: number; readonly fov: number; readonly vise?: Point | undefined }
/** Ce que l'on sait d'un tableau pour sa légende */
export type Legende = { readonly titre: string; readonly artiste: string } | null;
export interface Arret { readonly pose: Pose; readonly duree?: number | string | undefined; readonly id: string; readonly nom: Legende }
interface Duree { /** début, en secondes */ readonly t0: number; /** durée */ readonly d: number }
export type Plan = Duree & (
  | { readonly type: 'carton'; readonly ou: 'debut' | 'fin'; readonly carton: Carton }
  | { readonly type: 'attente'; readonly pose: Pose }
  | { readonly type: 'trajet'; readonly de: Pose; readonly a: Pose; readonly chemin: readonly Point[]; readonly long: number }
  | { readonly type: 'arret'; readonly pose: Pose; readonly id: string; readonly nom: Legende });
type SansDebut<T> = T extends unknown ? Omit<T, 't0'> : never;
export interface Montage { readonly duree: number; readonly plans: readonly Plan[] }
export interface Demande {
  readonly gen: readonly Carton[];
  readonly fin: readonly Carton[];
  readonly depart: Pose;
  readonly arrets: readonly Arret[];
  readonly libre: (x: number, z: number) => boolean;
  readonly vitesse: string;
}
export interface Instant { readonly plan: Plan; readonly i: number; /** avancement du plan, de 0 à 1 */ readonly k: number; readonly t: number; /** null pendant un carton */ readonly pose: Pose | null }

/** départ et arrivée en douceur */
export const doux = (k: number): number => k * k * (3 - 2 * k);
const entre = (a: number, b: number, k: number): number => a + (b - a) * k;
const ecart = (a: Point, b: Point): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** d'un angle à l'autre par le plus court */
function angle(a: number, b: number, k: number): number {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return a + d * k;
}

interface Etape { readonly i: number; readonly j: number; readonly g: number; readonly f: number; readonly p: Etape | null }
const VOISINS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
/** Chemin du point a au point b, qui ne passe que là où libre(x, z) : droit si possible, sinon par une grille de 25 cm (A*), puis les détours inutiles retirés.
    Limite : un passage de moins de 25 cm peut être manqué ; sans chemin du tout, la caméra va en ligne droite */
export function chemin(a: Point, b: Point, libre: Demande['libre'], pas = 0.25): readonly Point[] {
  /* 4 cm d'air autour de la caméra, sauf tout près du départ et de l'arrivée (une place devant un tableau peut toucher un mur) */
  const bout = (q: Point): boolean => ecart(a, q) < 0.15 || ecart(b, q) < 0.15;
  const passe = ([x, z]: Point): boolean => libre(x, z) && (bout([x, z]) || (libre(x + 0.04, z) && libre(x - 0.04, z) && libre(x, z + 0.04) && libre(x, z - 0.04)));
  const vu = (p: Point, q: Point): boolean => {
    const n = Math.ceil(ecart(p, q) / 0.03);
    for (let i = 1; i < n; i++) if (!passe([entre(p[0], q[0], i / n), entre(p[1], q[1], i / n)])) return false;
    return true;
  };
  if (vu(a, b)) return [a, b];
  const point = (i: number, j: number): Point => [a[0] + i * pas, a[1] + j * pas];
  const ouverts: Etape[] = [{ i: 0, j: 0, g: 0, f: ecart(a, b), p: null }], meilleur = new Map([['0,0', 0]]);
  for (let tours = 0; tours < 20000; tours++) {
    const n = ouverts.reduce<Etape | undefined>((m, o) => (m && m.f <= o.f ? m : o), undefined);
    if (!n) break;
    ouverts.splice(ouverts.indexOf(n), 1);
    const p = point(n.i, n.j);
    if (ecart(p, b) <= pas * 1.5 && vu(p, b)) return raccourcir(n, point, b, vu);
    for (const [di, dj] of VOISINS) {
      const i = n.i + di, j = n.j + dj, q = point(i, j), g = n.g + Math.hypot(di, dj) * pas, cle = `${i},${j}`;
      if (g < (meilleur.get(cle) ?? Infinity) && passe(q)) {
        meilleur.set(cle, g);
        ouverts.push({ i, j, g, f: g + ecart(q, b), p: n });
      }
    }
  }
  return [a, b];
}
/** remonte les étapes, puis ne garde que les points nécessaires */
function raccourcir(fin: Etape, point: (i: number, j: number) => Point, b: Point, vu: (p: Point, q: Point) => boolean): readonly Point[] {
  const tous: Point[] = [b];
  for (let m: Etape | null = fin; m; m = m.p) tous.unshift(point(m.i, m.j));
  const garde = tous.slice(0, 1);
  for (let i = 0; i < tous.length - 1;) {
    const ici = tous[i] ?? b;
    let j = tous.length - 1;
    while (j > i + 1 && !vu(ici, tous[j] ?? b)) j--;
    garde.push(tous[j] ?? b);
    i = j;
  }
  return garde;
}
const longueur = (c: readonly Point[]): number => c.reduce((s, p, i) => s + ecart(c[i - 1] ?? p, p), 0);
/** point situé à la distance d le long du chemin */
function surChemin(c: readonly Point[], d: number): Point {
  let reste = d, avant = c[0] ?? [0, 0];
  for (const [i, p] of c.entries()) {
    if (!i) continue;
    const l = ecart(avant, p);
    if (reste <= l || i === c.length - 1) {
      const k = l ? Math.min(1, reste / l) : 1;
      return [entre(avant[0], p[0], k), entre(avant[1], p[1], k)];
    }
    reste -= l;
    avant = p;
  }
  return avant;
}

const limite = (v: number | string | undefined, defaut: number, max: number): number => Math.max(1, Math.min(max, +(v ?? 0) || defaut));
export function monterVideo(o: Demande): Montage {
  const plans: Plan[] = [], v = VITESSES[o.vitesse] ?? VITESSE_NORMALE;
  let t = 0;
  const ajouter = (p: SansDebut<Plan>): void => { plans.push({ ...p, t0: t }); t += p.d; };
  const carton = (c: Carton, ou: 'debut' | 'fin'): void => { ajouter({ type: 'carton', ou, carton: c, d: limite(c.duree, 4, 60) }); };
  for (const c of o.gen) carton(c, 'debut');
  if (o.arrets.length) {
    let p = o.depart;
    ajouter({ type: 'attente', d: 1, pose: p });
    for (const a of o.arrets) {
      const c = chemin([p.x, p.z], [a.pose.x, a.pose.z], o.libre), tourne = Math.abs(angle(0, a.pose.ry - p.ry, 1)), long = longueur(c);
      ajouter({ type: 'trajet', de: p, a: a.pose, chemin: c, long, d: Math.max(1.5, Math.min(12, Math.max(long / v, tourne / 1.2))) });
      ajouter({ type: 'arret', pose: a.pose, id: a.id, nom: a.nom, d: limite(a.duree, 6, 600) });
      p = a.pose;
    }
  }
  for (const c of o.fin) carton(c, 'fin');
  return { duree: t, plans };
}

function enRoute(p: Extract<Plan, { type: 'trajet' }>, k: number): Pose {
  const { de, a } = p, e = doux(k), [x, z] = surChemin(p.chemin, p.long * e);
  /* en route, le regard se porte sur le tableau où l'on va (sinon il passait sur un pan de mur vide) */
  const ry = a.vise ? angle(angle(de.ry, Math.atan2(a.vise[0] - x, a.vise[1] - z), doux(Math.min(1, k / 0.35))), a.ry, doux(Math.max(0, (k - 0.7) / 0.3))) : angle(de.ry, a.ry, e);
  return { x, z, y: entre(de.y, a.y, e), ry, pitch: entre(de.pitch, a.pitch, e), fov: entre(de.fov, a.fov, e) };
}
/** Le plan en cours à l'instant t (après la fin : le dernier), son avancement et la position de la caméra */
export function instantVideo(m: Montage, t: number): Instant | null {
  const i = Math.max(0, m.plans.findLastIndex((p) => p.t0 <= t)), plan = m.plans[i];
  if (!plan) return null;
  const k = Math.max(0, Math.min(1, (t - plan.t0) / plan.d));
  return { plan, i, k, t, pose: plan.type === 'trajet' ? enRoute(plan, k) : plan.type === 'carton' ? null : plan.pose };
}

/** Part de noir à l'instant t : fondu au début, à la fin, et au passage entre un carton et la visite */
export function noirVideo(m: Montage, t: number): number {
  const i = Math.max(0, m.plans.findLastIndex((p) => p.t0 <= t)), plan = m.plans[i];
  if (!plan) return 0;
  const coupure = (voisin: Plan | undefined): boolean => !!voisin && (voisin.type === 'carton') !== (plan.type === 'carton');
  return Math.max(0, 1 - t / 0.5, 1 - (m.duree - t) / 0.8, coupure(m.plans[i - 1]) ? 1 - (t - plan.t0) / 0.35 : 0, coupure(m.plans[i + 1]) ? 1 - (plan.t0 + plan.d - t) / 0.35 : 0);
}

const deux = (n: number): string => String(n).padStart(2, '0');
/** 1 min 05 s */
export const dureeDite = (s: number): string => `${Math.floor(Math.round(s) / 60)} min ${deux(Math.round(s) % 60)} s`;
/** 3:07 : la forme des chapitres de YouTube */
export const repereVideo = (s: number): string => `${Math.floor(Math.floor(s) / 60)}:${deux(Math.floor(s) % 60)}`;
