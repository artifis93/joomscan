/* Plan de salle tiré d'un dessin SVG. */
import type { Point } from '../../core/index.ts';

type Trace = readonly Point[];
/** contour extérieur, trous, et toutes les formes fermées prises comme des volumes */
export interface Dessin { readonly outer: Trace; readonly holes: readonly Trace[]; readonly solids: readonly Trace[] }
export interface PlanImporte { readonly plan: Trace; readonly holes: readonly Trace[]; readonly solid: boolean; readonly planW: number }

/** Dessin à main levée redressé : murs horizontaux ou verticaux, sans point inutile */
export function redresser(trace: Trace): Trace {
  const plat = (a: Point, b: Point): boolean => Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]), q: [number, number][] = [];
  trace.forEach((b, i) => {
    const a = trace[i - 1], avant = q[i - 1];
    q.push(!a || !avant ? [b[0], b[1]] : plat(a, b) ? [b[0], avant[1]] : [avant[0], b[1]]);
  });
  const fin = trace.at(-1), debut = trace[0], dernier = q.at(-1), premier = q[0];
  if (!fin || !debut || !dernier || !premier) return trace;
  if (plat(fin, debut)) dernier[1] = premier[1]; else dernier[0] = premier[0];
  const utiles = q.filter((c, i) => {
    const p = q.at(i - 1) ?? c, s = q[(i + 1) % q.length] ?? c;
    return !((p[0] === c[0] && c[0] === s[0]) || (p[1] === c[1] && c[1] === s[1])) && (c[0] !== p[0] || c[1] !== p[1]);
  });
  return utiles.length >= 3 ? utiles : trace;
}

/** « droits » : angles droits ; « pleins » : chaque forme devient un volume, dans une salle qui les entoure avec 6 % de marge ; « largeur » : du dessin, en mètres */
export function planDepuisSvg(d: Dessin, { droits, pleins, largeur }: { readonly droits: boolean; readonly pleins: boolean; readonly largeur: number }): PlanImporte {
  const net = (t: Trace): Trace => (droits ? redresser(t) : t);
  if (!pleins) return { plan: net(d.outer), holes: d.holes.map(net), solid: false, planW: largeur };
  const holes = d.solids.map(net), xs = holes.flat().map((p) => p[0]), zs = holes.flat().map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), m = 0.06 * Math.max(x1 - x0, z1 - z0), large = x1 - x0 || 1;
  return { plan: [[x0 - m, z0 - m], [x1 + m, z0 - m], [x1 + m, z1 + m], [x0 - m, z1 + m]], holes, solid: true, planW: (largeur * (large + 2 * m)) / large };
}
