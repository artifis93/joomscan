import { expect, it } from 'vitest';
import { ecarterReperes, placesEnRangee, rangeeReguliere, type Repere, type ReperesEcartes } from './reperes.ts';

interface Tableau { readonly wall: number; readonly a: number; readonly y: number; readonly l: number }
const MURS = [6, 3, 8];
const tableau = (wall: number, a: number, l: number, y = 1.5): Tableau => ({ wall, a, y, l }), repere = (wall: number, a: number, y = 1.5): Repere => ({ wall, a, y });
const ecarter = (reperes: Repere[], objets: readonly Tableau[]): ReperesEcartes<Tableau> => ecarterReperes({ reperes, objets, taille: (o) => ({ w: o.l / 2, h: 0.4 }), longueur: (i) => MURS[i], bord: (i, demi) => (MURS[i] ?? 0) / 2 - demi,
  correspond: (c, o) => c.wall === o.wall && Math.abs(c.a - o.a) < 0.9 && Math.abs(c.y - o.y) < 0.4 });
const places = (L: readonly Repere[]): number[] => L.map((c) => +c.a.toFixed(3));

it('ce qui a sa place ne bouge pas', () => {
  const R = [repere(0, -1.5), repere(0, 1.5)], r = ecarter(R, [tableau(0, -1.5, 1), tableau(0, 1.5, 1)]);
  expect([places(R), r.change, r.repereDe.size]).toEqual([[-1.5, 1.5], false, 2]);
});
it('deux tableaux trop proches : 5 cm entre les cadres, sauf l’un au-dessus de l’autre', () => {
  const R = [repere(0, 0), repere(0, 0.5)];
  ecarter(R, [tableau(0, 0, 1), tableau(0, 0.5, 1)]);
  expect(places(R)).toEqual([0, 1.05]);
  const dessus = [repere(0, 0, 0.8), repere(0, 0.1, 2.2)];
  expect(ecarter(dessus, [tableau(0, 0, 1, 0.8), tableau(0, 0.1, 1, 2.2)]).change).toBe(false);
});
it('un repère vide laisse la place aux tableaux, et disparaît s’il n’en a plus', () => {
  const R = [repere(1, 0), repere(1, 0.3)], r = ecarter(R, [tableau(1, 0, 2.4)]);
  expect([places(R), r.otes]).toEqual([[0], 1]);
  const large = [repere(2, 0), repere(2, 0.3)];
  ecarter(large, [tableau(2, 0, 1)]);
  expect(places(large)).toEqual([0, 0.88]);
});
it('mur trop court : le tableau en trop prend un repère libre ailleurs, sinon il est à reposer', () => {
  const a = tableau(1, -0.5, 2), b = tableau(1, 0.6, 2), libre = repere(2, 0), R = [repere(1, -0.5), repere(1, 0.6), libre], r = ecarter(R, [a, b]);
  expect([r.deplaces, r.repereDe.get(b), r.ailleurs, R.length]).toEqual([1, libre, [], 2]);
  const sans = ecarter([repere(1, -0.5), repere(1, 0.6)], [a, b]);
  expect([sans.ailleurs, sans.repereDe.has(b)]).toEqual([[b], false]);
});
it('un mur disparu ne casse rien', () => { expect(ecarter([repere(9, 0), repere(9, 0)], []).change).toBe(false); });
it('rangée pleine : repoussée depuis le bord, répartie également s’il n’y a pas la place', () => {
  expect(placesEnRangee([1, 1.2, 1.4], [2, 2, 2], () => 1)).toEqual({ places: [0, 1, 2], serre: false });
  expect(placesEnRangee([0, 0, 0], [1, 1, 1], () => 2)).toEqual({ places: [-1, 0, 1], serre: true });
  expect(placesEnRangee([], [], () => 1).places).toEqual([]);
});
it('rangée régulière : centrée, à 50 cm des bords, 80 au plus', () => {
  expect(rangeeReguliere(6, 2)).toEqual([-2, 0, 2]);
  expect(rangeeReguliere(0.5, 2)).toEqual([0]);
  expect(rangeeReguliere(1000, 1)).toHaveLength(80);
});
