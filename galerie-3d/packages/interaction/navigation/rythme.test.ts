import { expect, test } from 'vitest';
import { approche, images } from './rythme.ts';

test('60 images par seconde : les réglages tels quels', () => {
  expect(images(1000 / 60)).toBeCloseTo(1, 9);
  expect(approche(0.12, images(1000 / 60))).toBeCloseTo(0.12, 9);
});
test('même chemin en une demi-seconde, de 20 à 120 images par seconde', () => {
  const reste = (hz: number): number => { let r = 1; for (let i = 0; i < hz / 2; i++) r *= 1 - approche(0.12, images(1000 / hz)); return r; };
  for (const hz of [20, 30, 120]) expect(reste(hz)).toBeCloseTo(reste(60), 9);
});
test('longue pause ou durée nulle : ni bond, ni arrêt', () => {
  expect([images(5000), images(0)]).toEqual([3, 0.2]);
});
