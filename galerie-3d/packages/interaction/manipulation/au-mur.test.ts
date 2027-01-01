import { expect, it } from 'vitest';
import { aimanter } from './au-mur.ts';

it('l’aimant arrondit à 10 cm et attire à 1,50 m de haut', () => {
  expect(aimanter(1.234, 1.58)).toEqual({ a: 1.2, y: 1.5 });
  expect(aimanter(-0.27, 1.97)).toEqual({ a: -0.3, y: 2 });
});
