import { describe, expect, it } from 'vitest';
import type { Point } from '../../core/index.ts';
import { aimantDroit, aimanterBoite, aimanterLigne, aligner, bordExterieur, coinInterieur, coteProche, cotesVoisins } from './murs-plan.ts';

const SALLE: Point[] = [[-5, -3], [5, -3], [5, 3], [-5, 3]];
it('côté le plus proche', () => {
  expect(coteProche(SALLE, 1, 2.5)).toMatchObject({ k: 2, t: 4, L: 10, dd: 0.5 });
  expect(coteProche([], 0, 0)).toBeNull();
});
it('bord extérieur : épaisseur égale des quatre côtés, dans les deux sens ; un coin tiré garde cette épaisseur', () => {
  expect(bordExterieur(SALLE, 0.2).map((p) => p.map((v) => +v.toFixed(9)))).toEqual([[-5.2, -3.2], [5.2, -3.2], [5.2, 3.2], [-5.2, 3.2]]);
  expect(bordExterieur([...SALLE].reverse(), 0.2)[0]?.[0]).toBeCloseTo(-5.2, 9);
  const [x, z] = coinInterieur(SALLE, 2, 6.2, 4.2, 0.2), Q = SALLE.map((p, i): Point => (i === 2 ? [x, z] : p));
  expect(bordExterieur(Q, 0.2)[2]?.[0]).toBeCloseTo(6.2, 2);
});
it('aimants : repère proche, sinon grille de 25 cm', () => {
  expect([aimanterLigne(1.04, [1.1, 1.02], 0.1), aimanterLigne(1.04, [2], 0.1)]).toEqual([1.02, 1]);
  expect(aimanterBoite(0, 2, 0.95, [2], 0.1)).toBeCloseTo(1, 9);
  expect(aimanterBoite(0.1, 2, 0.5, [], 0.1)).toBeCloseTo(0.4, 9);
  expect(aimantDroit(SALLE, 2, [4.95, 2], [5, 2.25], 0.1)).toEqual([5, 2.25]);
  expect(aimantDroit(SALLE, 2, [4.95, 2.95], [4, 4], 0.1)).toEqual([5, 3]);
});
describe('alignement', () => {
  const formes = (): { x: number; z: number; w: number; d: number }[] => [{ x: 0, z: 0, w: 1, d: 1 }, { x: 2, z: 1, w: 2, d: 1 }, { x: 9, z: 4, w: 1, d: 2 }];
  const apres = (sens: string, axe: 'x' | 'z', sur = formes()): number[] => { const L = formes(); aligner(L, sens, sur); return L.map((q) => q[axe]); };
  it('bords et milieux', () => {
    expect([apres('l', 'x'), apres('r', 'x'), apres('c', 'x')]).toEqual([[0, 0, 0], [9, 8, 9], [4.5, 4, 4.5]]);
    expect([apres('b', 'z'), apres('t', 'z'), apres('m', 'z')]).toEqual([[0, 0, 0], [5, 5, 4], [2.5, 2.5, 2]]);
    expect(apres('r', 'x', [])).toEqual([-1, -2, -1]);
  });
  it('répartition : même vide, ou centres à distance égale', () => {
    expect([apres('dhg', 'x'), apres('dhc', 'x')]).toEqual([[0, 4, 9], [0, 4, 9]]);
    expect(apres('dvc', 'z')).toEqual([0, 2.25, 4]);
  });
});
it('cotes jusqu’aux voisins, sinon au bout du mur', () => {
  const f = [-3, -2, 'w'] as const, r = cotesVoisins(-0.5, 0.5, 8, [f, [-4, -3.5, 's']]);
  expect(r).toEqual({ cotes: [{ de: -0.5, a: -2, voisin: f }, { de: 0.5, a: 4 }], pareil: false });
  expect(cotesVoisins(-1, 1, 8, []).pareil).toBe(true);
});
