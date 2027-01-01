import { expect, test } from 'vitest';
import { etalerLueur, placerProjecteurs, type Cible, type Lueur, type Rail } from './spots.ts';

/* mur le long de x, salle du côté z > 0, rail à 1,3 m */
const rail = (x: number, lg = 2.4): Rail => ({ m: [x, 1.3], d: [1, 0], n: [0, 1], lg }), cible = (x: number, l = 0.4): Cible => ({ x, z: 0, n: [0, 1], l });
const place = (rails: Rail[], s: { rail: number; u: number }): number => rails.filter((_, i) => i === s.rail).reduce((x, r) => x + r.m[0] + r.d[0] * s.u, 0);

test('deux projecteurs par tableau, de part et d’autre de lui', () => {
  const R = [rail(0), rail(3.5)], C = [cible(-0.5), cible(3.2)], { spots, sans } = placerProjecteurs(R, C);
  expect(sans).toEqual([]);
  C.forEach((c, i) => {
    const P = spots.filter((s) => s.cible === i).map((s) => place(R, s));
    expect(P).toHaveLength(2);
    expect(P.reduce((s, x) => s + x, 0) / 2).toBeCloseTo(c.x, 5);
  });
});
test('rail posé dans l’autre sens : même résultat', () => {
  const R: Rail[] = [{ ...rail(1), d: [-1, 0] }], { spots } = placerProjecteurs(R, [cible(0.5)]);
  expect(spots.reduce((s, q) => s + place(R, q), 0) / 2).toBeCloseTo(0.5, 5);
});
test('tableaux serrés : les projecteurs ne se touchent pas et restent sur le rail', () => {
  const R = [rail(0)], { spots } = placerProjecteurs(R, [-0.3, -0.1, 0.1, 0.3, 1.1].map((x) => cible(x, 0.1))), U = spots.map((s) => s.u).sort((a, b) => a - b);
  expect(U).toHaveLength(10);
  U.forEach((u, i) => {
    expect(Math.abs(u)).toBeLessThanOrEqual(1.1401);
    if (i) expect(u - (U[i - 1] ?? u)).toBeGreaterThan(0.155);
  });
});
test('mur d’en face, rail trop loin de côté ou contre le mur : pas éclairé par ce rail', () => {
  const C: Cible[] = [{ ...cible(0), n: [0, -1] }, cible(4), { ...cible(0), z: 1.2 }];
  expect(placerProjecteurs([rail(0)], C)).toEqual({ spots: [], sans: [0, 1, 2] });
});
test('lueur : coupée au bout du mur, au sol, et absente devant une fenêtre', () => {
  const L: Lueur = { positions: [], uvs: [], couleurs: [], indices: [] }, e = { m: [0, 0] as const, d: [1, 0] as const, n: [0, 1] as const, len: 2 };
  etalerLueur(L, [{ e, o: 0, trous: [{ a: -0.5, hw: 0.2, y: 1, hh: 0.2 }], teinte: [1, 0.5, 0] }], 0.5, 1, 1.5, 1.2, 3);
  const X = L.positions.filter((_, i) => i % 3 === 0), Y = L.positions.filter((_, i) => i % 3 === 1);
  expect([Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)].map((v) => +v.toFixed(3))).toEqual([-1, 1, 0, 2.2]);
  /* milieu de chaque morceau : jamais devant la fenêtre */
  for (let k = 0; k < X.length; k += 4) {
    const milieu = (V: number[]): number => V.slice(k, k + 4).reduce((s, v) => s + v, 0) / 4;
    expect(Math.abs(milieu(X) + 0.5) < 0.2 && Math.abs(milieu(Y) - 1) < 0.2).toBe(false);
  }
});
