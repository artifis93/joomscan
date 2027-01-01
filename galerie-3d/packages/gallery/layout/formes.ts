/* Formes du plan : contour d'une pièce, d'une cloison ou d'un pilier d'après sa boîte (x, z, w, d), sa sorte et sa rotation. */
import { aire, boite, type Point, type Polygone } from '../../core/index.ts';

export interface Forme {
  t?: 'rect' | 'circle' | 'L' | 'T' | 'Lr' | 'poly';
  x: number;
  z: number;
  w: number;
  d: number;
  /** quarts de tour */
  r?: number;
  /** épaisseur des branches d'un L ou d'un T */
  th?: number;
  /** forme libre : points de 0 à 1 dans la boîte */
  P?: Polygone;
  [champ: string]: unknown;
}

/** contour avant rotation, dans une boîte W × D ; t : épaisseur */
function dessiner(q: Forme, W: number, D: number, t: number): Polygone {
  switch (q.t) {
    case 'poly': return (q.P ?? []).map(([u, v]) => [u * W, v * D]);
    case 'circle': return Array.from({ length: 24 }, (_, i) => {
      const a = (-2 * Math.PI * i) / 24;
      return [W / 2 + (W / 2) * Math.cos(a), D / 2 + (D / 2) * Math.sin(a)];
    });
    case 'L': return [[0, 0], [0, D], [t, D], [t, t], [W, t], [W, 0]];
    case 'Lr': {
      const ro = Math.min(Math.max(t + 0.05, Math.min(Math.max(t * 3, 0.6), W - 0.02, D - 0.02)), W - 0.01, D - 0.01), ri = Math.max(0.005, ro - t), N = 8,
        arc = (cx: number, cz: number, r: number, a0: number, a1: number): Point[] => Array.from({ length: N + 1 }, (_, i) => {
          const a = ((a0 + ((a1 - a0) * i) / N) * Math.PI) / 180;
          return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
        });
      return [[W, 0], ...arc(ro, ro, ro, -90, -180), [0, D], [t, D], ...arc(t + ri, t + ri, ri, 180, 270), [W, t]];
    }
    case 'T': return [[0, D], [W, D], [W, D - t], [W / 2 + t / 2, D - t], [W / 2 + t / 2, 0], [W / 2 - t / 2, 0], [W / 2 - t / 2, D - t], [0, D - t]];
    default: return [[0, 0], [0, D], [W, D], [W, 0]];
  }
}
/** Contour (sens horaire) dans la boîte w × d, après rotation : les épaisseurs restent exactes quand on étire ; boîte plus étroite que l'épaisseur :
    elle est réduite (jamais de côté de longueur nulle) */
export function contourDansBoite(q: Forme): Point[] {
  const r = ((q.r ?? 0) | 0) % 4, W = r % 2 ? q.d : q.w, D = r % 2 ? q.w : q.d, t = Math.max(0.05, Math.min(q.th || 0.3, Math.min(W, D) - 0.02));
  return dessiner(q, W, D, t).map(([x, z]) => (r === 1 ? [D - z, x] : r === 2 ? [W - x, D - z] : r === 3 ? [z, W - x] : [x, z]));
}
/** Contour dans le plan */
export const contour = (q: Forme): Point[] => contourDansBoite(q).map(([x, z]) => [q.x + x, q.z + z]);

/** donne ce contour à la forme, qui devient une forme libre */
export function poserContour<F extends Forme>(q: F, P: Polygone): F {
  const b = boite(P), f: Forme = q;
  f.t = 'poly';
  f.r = 0;
  f.x = b.x0;
  f.z = b.z0;
  f.w = Math.max(0.01, b.x1 - b.x0);
  f.d = Math.max(0.01, b.z1 - b.z0);
  f.P = P.map(([x, z]) => [(x - f.x) / f.w, (z - f.z) / f.d]);
  return q;
}
/** la même forme, en forme libre sans rotation */
export const enFormeLibre = <F extends Forme>(q: F): F => (q.t === 'poly' && !((q.r ?? 0) | 0) ? q : poserContour(q, contour(q)));
export const formeLibre = (P: Polygone): Forme => poserContour({ x: 0, z: 0, w: 1, d: 1, t: 'poly', th: 0.3, r: 0, P: [] }, P);
/** contour d'un pilier, d'une cloison ou d'un volume : sens horaire, pour que ses murs regardent la salle (dans l'autre sens, une œuvre accrochée dessus
    était cachée à l'intérieur) */
export const enPilier = (P: Polygone): Polygone => (aire(P) > 0 ? P.slice().reverse() : P);

/* L'ouverture principale coupe une arête de la pièce en deux (A1 et A2) : numéro de mur ↔ arête de la forme. di : arête de l'ouverture ; coupee : vrai s'il y
   en a une ; pt : 0 ou 1, la moitié */
export const areteDuMur = (mur: number, di: number, coupee: unknown): { k: number; pt: number } =>
  !coupee || mur < di ? { k: mur, pt: 0 } : mur === di ? { k: di, pt: 0 } : mur === di + 1 ? { k: di, pt: 1 } : { k: mur - 1, pt: 0 };
export const murDeLArete = (k: number, pt: number, di: number, coupee: unknown): number => (!coupee || k < di ? k : k === di ? di + pt : k + 1);
