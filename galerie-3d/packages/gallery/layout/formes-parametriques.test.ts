import { expect, it } from 'vitest';
import { aire } from '../../core/index.ts';
import { refusDeTraverser } from '../openings/percages.ts';
import { contour } from './formes.ts';
import { contourReglable, grille, type ReglagesDeForme } from './formes-parametriques.ts';

const R: ReglagesDeForme = { w: 4, d: 2, n: 6, k: 50, a: 180, t: 0.5, r: 0.5, s: 32 };
it('nombre de points et taille de chaque forme', () => {
  expect((['poly', 'star', 'ell', 'cross', 'rect', 'rr', 'arc'] as const).map((t) => contourReglable(t, R).length)).toEqual([6, 12, 32, 12, 4, 28, 34]);
  expect(Math.abs(aire(contourReglable('ell', { ...R, s: 128 })))).toBeCloseTo(2 * Math.PI, 1);
  expect(Math.abs(aire(contourReglable('rect', { ...R, rot: 30 })))).toBeCloseTo(8, 2);
});
it('réglages hors limites : ramenés, jamais de points confondus', () => {
  expect(contourReglable('poly', { ...R, n: 1 })).toHaveLength(3);
  const P = contourReglable('rr', { ...R, r: 99 });
  expect(P.every((p, i) => { const s = P[(i + 1) % P.length] ?? p; return Math.hypot(s[0] - p[0], s[1] - p[1]) > 0.001; })).toBe(true);
});
it('grille centrée, colonne par colonne', () => { expect(grille(1, 0, 2, 2, 4, 1)).toEqual([[-1, -0.5], [-1, 0.5], [3, -0.5], [3, 0.5]]); });
it('trou en travers : ressort d’une cloison, pas près d’un angle', () => {
  const mur = contour({ t: 'rect', x: 0, z: 0, w: 3, d: 0.2 }), l = contour({ t: 'L', x: 0, z: 0, w: 3, d: 3, th: 0.3 });
  expect([refusDeTraverser(mur, false, 0, 0.6), refusDeTraverser(mur, false, 1.3, 0.6), refusDeTraverser(l, false, 0.5, 0.6), refusDeTraverser(l, false, -1.3, 0.6)]).toEqual(['', 'angle', '', 'angle']);
  expect(refusDeTraverser(mur, false, 9, 0.6)).toBe('ferme');
});
