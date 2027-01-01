/* Toits adaptés au plan : un toit en pente, une voûte ou des caissons demandent un plan simple (sans mur rentrant, 8 côtés au plus, assez proche d'un
   rectangle). Un petit décrochement (renfoncement, niche : moins de 7 % de la surface) ne compte pas. Plafonds plats, verrière et puits de lumière
   suivent toutes les formes. */
import { aire, boite, dansPolygone, type Point, type Polygone } from '../../core/index.ts';

const TOUTES_FORMES = new Set(['none', 'flat', 'light', 'glass', 'cat', 'catoct', 'catpuits', 'catbeton', 'cattreillis']);
const surface = (P: Polygone): number => Math.abs(aire(P));
const tourne = (o: Point, a: Point, b: Point): number => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/** contour convexe le plus serré autour des points */
export function enveloppe(P: Polygone): Point[] {
  const Q = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), moitie = (L: readonly Point[]): Point[] => {
    const h: Point[] = [];
    for (const p of L) {
      for (;;) {
        const a = h.at(-2), b = h.at(-1);
        if (!a || !b || tourne(a, b, p) > 0) break;
        h.pop();
      }
      h.push(p);
    }
    return h.slice(0, -1);
  };
  return [...moitie(Q), ...moitie([...Q].reverse())];
}
/** '' si le toit convient au plan, sinon la raison, en clair */
export function raisonRefus(toit: string, P: Polygone): string {
  if (TOUTES_FORMES.has(toit)) return '';
  const { x0, x1, z0, z1 } = boite(P), A = surface(P), n = P.length;
  if (toit === 'lantern') {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    return P.every((p) => dansPolygone(cx + (p[0] - cx) * 0.52, cz + (p[1] - cz) * 0.52, P)) ? '' : 'le lanterneau central sortirait des murs';
  }
  if (A < surface(enveloppe(P)) * 0.93) return 'le plan a des murs rentrants';
  const coins = P.filter((b, i) => {
    const a = P[(i + n - 1) % n] ?? b, c = P[(i + 1) % n] ?? b, u = [b[0] - a[0], b[1] - a[1]] as const, v = [c[0] - b[0], c[1] - b[1]] as const;
    return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) > 0.05;
  }).length;
  if (coins > 8) return 'le plan a trop de côtés ou des murs arrondis';
  return A < (x1 - x0) * (z1 - z0) * (toit === 'coffer' ? 0.9 : 0.7) ? 'le plan est trop éloigné d’un rectangle' : '';
}
