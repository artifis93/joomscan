import { expect, it } from 'vitest';
import { contourArrondi } from './arrondis.ts';
import { contour, type Forme } from './formes.ts';
import { changerContour, suivreNumeros, type ContourNumerote } from './numeros.ts';

const C = (cr?: number[]): ContourNumerote => { const q: Forme = { t: 'rect', x: 0, z: 0, w: 4, d: 2, ...(cr ? { cr } : {}) }; return { ...contourArrondi(q), R: contour(q) }; };

it('arrondir un coin : l’œuvre garde sa place, les formes suivantes se décalent, puis tout revient', () => {
  const droit = C(), rond = C([0.5, 0, 0, 0]), ajout = rond.P.length - 4, avant = [{ wall: 3, a: 0 }, { wall: 5, a: 0.3 }, { wall: 12, a: 1 }], L = structuredClone(avant), table: Record<string, unknown> = { 5: 'rouge', 9: 'bleu', f: 'sol' };
  changerContour(droit, rond, 5, L, [{ table, nom: false }]);
  expect(L[0]).toEqual({ wall: 3, a: 0 });
  expect(L[1]?.a).toBeCloseTo(0.3 - 0.25, 9); // le mur commence 50 cm plus loin : son milieu bouge de 25 cm
  expect(L[2]?.wall).toBe(12 + ajout);
  expect([table[String(9 + ajout)], table['f']]).toEqual(['bleu', 'sol']);
  changerContour(rond, droit, 5, L, [{ table, nom: false }]);
  expect(L.map((p) => [p.wall, +p.a.toFixed(9)])).toEqual(avant.map((p) => [p.wall, p.a]));
  expect(table).toEqual({ 5: 'rouge', 9: 'bleu', f: 'sol' });
});
it('mêmes contours sans arrondi : rien ne change', () => {
  const L = [{ wall: 1, a: 0.4 }];
  changerContour(C(), C(), 0, L, []);
  expect(L).toEqual([{ wall: 1, a: 0.4 }]);
});
it('point ajouté : le mur nouveau reprend la couleur du précédent, pas son nom', () => {
  const couleurs: Record<string, unknown> = { 0: 'a', 1: 'b', 2: 'c', d: 'porte' }, noms: Record<string, unknown> = { 0: 'Nord' };
  suivreNumeros([{ table: couleurs, nom: false }, { table: noms, nom: true }], [0, 2, 3], 0, 4);
  expect([couleurs, noms]).toEqual([{ 0: 'a', 1: 'a', 2: 'b', 3: 'c', d: 'porte' }, { 0: 'Nord' }]);
  suivreNumeros([{ table: couleurs, nom: false }], [-1, 0, 1, 2]);
  expect(couleurs).toEqual({ 0: 'a', 1: 'b', 2: 'c', d: 'porte' });
});
