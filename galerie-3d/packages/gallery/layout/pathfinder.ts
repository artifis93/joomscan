/* Pathfinder : réunion, soustraction, intersection et exclusion de polygones simples (x, z ; z vers le haut). */
import { aire, cotes, dansPolygone, distanceSegment, type Point, type Polygone } from '../../core/index.ts';

/** u : réunion ; i : intersection ; d : soustraction ; x : exclusion */
export type Operation = 'u' | 'i' | 'd' | 'x';
type Cote = readonly [Point, Point];
type Place = 'same' | 'opp' | 'in' | 'out';

/* deux points à moins de 2 µm sont le même */
const MEME = 2e-6;
type Points = Point[];
function canonique(points: Points, p: Point): Point {
  const connu = points.find((q) => Math.abs(q[0] - p[0]) < MEME && Math.abs(q[1] - p[1]) < MEME);
  if (connu) return connu;
  points.push(p);
  return p;
}
/** retire les points doublés et ceux qui sont au milieu d'un côté droit */
function nettoyer(P: Polygone): Point[] {
  const Q = cotes(P).filter(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-7).map(([p]) => p);
  const inutile = (b: Point, i: number): boolean => {
    const a = Q[(i + Q.length - 1) % Q.length] ?? b, c = Q[(i + 1) % Q.length] ?? b, x1 = b[0] - a[0], z1 = b[1] - a[1], x2 = c[0] - b[0], z2 = c[1] - b[1];
    return Math.abs(x1 * z2 - z1 * x2) < 1e-9 && x1 * x2 + z1 * z2 > 0;
  };
  while (Q.length > 3) {
    const i = Q.findIndex(inutile);
    if (i < 0) break;
    Q.splice(i, 1);
  }
  return Q;
}
/** contour nettoyé, dans le sens antihoraire */
const orienter = (P: Polygone): Point[] => {
  const Q = nettoyer(P);
  return aire(Q) < 0 ? Q.reverse() : Q;
};
/** côtés de P, coupés partout où ils rencontrent Q */
function decouper(points: Points, P: Polygone, Q: Polygone): Cote[] {
  return cotes(P).flatMap(([a, b]) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, ts = [0, 1];
    for (const [c, d] of cotes(Q)) {
      const ex = d[0] - c[0], ez = d[1] - c[1], den = dx * ez - dz * ex, fx = c[0] - a[0], fz = c[1] - a[1];
      if (Math.abs(den) > 1e-12) {
        const t = (fx * ez - fz * ex) / den, u = (fx * dz - fz * dx) / den;
        if (t > -1e-9 && t < 1 + 1e-9 && u > -1e-9 && u < 1 + 1e-9) ts.push(Math.max(0, Math.min(1, t)));
      } else if (Math.abs(fx * dz - fz * dx) < 1e-9 * Math.sqrt(L2) + 1e-12) {
        for (const p of [c, d]) {
          const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2;
          if (t > 0 && t < 1) ts.push(t);
        }
      }
    }
    ts.sort((x, y) => x - y);
    return ts.slice(1).flatMap((t1, k): Cote[] => {
      const t0 = ts[k] ?? 0;
      if (t1 - t0 < 1e-9) return [];
      const p = canonique(points, [a[0] + dx * t0, a[1] + dz * t0]), q = canonique(points, [a[0] + dx * t1, a[1] + dz * t1]);
      return p === q ? [] : [[p, q]];
    });
  });
}
/** place d'un morceau de côté par rapport à Q : sur son bord (même sens ou sens contraire), dedans ou dehors */
function situer([a, b]: Cote, Q: Polygone): Place {
  const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, bord = cotes(Q).find(([c, d]) => distanceSegment(x, z, c, d).d < 1e-6);
  if (bord) return (b[0] - a[0]) * (bord[1][0] - bord[0][0]) + (b[1] - a[1]) * (bord[1][1] - bord[0][1]) > 0 ? 'same' : 'opp';
  return dansPolygone(x, z, Q) ? 'in' : 'out';
}
/** remet bout à bout les morceaux gardés, en contours fermés */
function enchainer(morceaux: readonly Cote[]): Point[][] {
  const departs = new Map<Point, number[]>(), pris = new Set<number>(), contours: Point[][] = [];
  morceaux.forEach(([p], i) => { departs.set(p, [...(departs.get(p) ?? []), i]); });
  morceaux.forEach(([debut, suite], i) => {
    if (pris.has(i)) return;
    pris.add(i);
    const L = [debut];
    let fin = suite;
    while (fin !== debut) {
      L.push(fin);
      const n = (departs.get(fin) ?? []).find((j) => !pris.has(j)), m = n === undefined ? undefined : morceaux[n];
      if (n === undefined || !m) return;
      pris.add(n);
      fin = m[1];
    }
    if (L.length >= 3) contours.push(L);
  });
  return contours.map(nettoyer).filter((L) => L.length >= 3 && Math.abs(aire(L)) > 1e-6);
}
/** A op B : o = contours extérieurs (antihoraires), h = trous */
export function combinerDeux(A: Polygone, B: Polygone, op: 'u' | 'i' | 'd'): { readonly o: Point[][]; readonly h: Point[][] } {
  const points: Points = [], a = orienter(A), b = orienter(B), garde = { u: ['out', 'same'], i: ['in', 'same'], d: ['out', 'opp'] }[op], gardeB = op === 'u' ? 'out' : 'in',
    sa = decouper(points, a, b), sb = decouper(points, b, a),
    L = enchainer([...sa.filter((s) => garde.includes(situer(s, b))), ...sb.filter((s) => situer(s, a) === gardeB).map((s): Cote => (op === 'd' ? [s[1], s[0]] : s))]);
  return { o: L.filter((P) => aire(P) > 0), h: L.filter((P) => aire(P) < 0) };
}
/* un trou fermé ne se dessine pas au plan : l'opération est refusée */
function sansTrou(r: { readonly o: Point[][]; readonly h: Point[][] }): Point[][] {
  if (r.h.length) throw new Error('trou');
  return r.o;
}
const retirer = (formes: readonly Polygone[], B: Polygone): Polygone[] => formes.flatMap((P) => sansTrou(combinerDeux(P, B, 'd')));
function reunir(formes: readonly Polygone[], B: Polygone): Polygone[] {
  let tout: Polygone = orienter(B), reste: Polygone[] = formes.map(orienter), change = true;
  while (change) {
    change = false;
    const apart: Polygone[] = [];
    for (const P of reste) {
      const r = sansTrou(combinerDeux(P, tout, 'u')), [seul] = r;
      if (r.length === 1 && seul) {
        tout = seul;
        change = true;
      } else apart.push(P);
    }
    reste = apart;
  }
  return [...reste, tout];
}
/** combine les formes dans l'ordre : la première avec la deuxième, le résultat avec la troisième… Erreur « trou » si le résultat contient un trou fermé */
export function combiner(op: Operation, formes: readonly Polygone[]): Polygone[] {
  const [premiere, ...suite] = formes;
  return suite.reduce<Polygone[]>((res, B) => {
    if (op === 'u') return reunir(res, B);
    if (op === 'd') return retirer(res, B);
    if (op === 'i') return res.flatMap((R) => sansTrou(combinerDeux(R, B, 'i')));
    return [...retirer(res, B), ...res.reduce<Polygone[]>(retirer, [orienter(B)])];
  }, premiere ? [premiere] : []);
}
