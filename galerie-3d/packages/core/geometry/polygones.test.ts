import { describe, expect, it } from 'vitest';
import { aire, boite, couper, dansPolygone, decaler, distanceSegment, entre, seCroise, trianguler } from './polygones.ts';
import type { Point } from '../types/projet.ts';

const CARRE: Point[] = [[0, 0], [4, 0], [4, 4], [0, 4]];
const EN_L: Point[] = [[0, 0], [6, 0], [6, 2], [2, 2], [2, 5], [0, 5]];
const surface = (P: readonly Point[], T: readonly number[]): number => {
  let s = 0;
  for (let i = 0; i < T.length; i += 3) s += Math.abs(aire(T.slice(i, i + 3).map((n) => P[n] ?? [0, 0])));
  return s;
};

describe('géométrie du plan', () => {
  it('sait si un point est dans une forme, même en L', () => {
    expect(dansPolygone(1, 4, EN_L)).toBe(true);
    expect(dansPolygone(4, 4, EN_L)).toBe(false);
    expect(dansPolygone(1, 1, [])).toBe(false);
  });
  it('donne une aire dont le signe suit le sens du contour', () => {
    expect(aire(CARRE)).toBe(16);
    expect(aire([...CARRE].reverse())).toBe(-16);
  });
  it('entoure, mesure et coupe', () => {
    expect(boite(EN_L)).toEqual({ x0: 0, x1: 6, z0: 0, z1: 5 });
    expect(distanceSegment(2, 3, [0, 0], [4, 0])).toEqual({ d: 3, t: 0.5 });
    expect(distanceSegment(-3, 4, [0, 0], [4, 0])).toEqual({ d: 5, t: 0 });
    expect(entre([0, 0], [4, 2], 0.25)).toEqual([1, 0.5]);
    expect(couper(EN_L, 1)).toEqual([[0, 5]]);
    expect(couper(EN_L, 3)).toEqual([[0, 2]]);
  });
  it('décale un contour en gardant ses angles droits', () => {
    expect(decaler(CARRE, 1)).toEqual([[-1, -1], [5, -1], [5, 5], [-1, 5]]);
  });
  it('remplit exactement la forme de triangles', () => {
    expect(surface(EN_L, trianguler(EN_L))).toBeCloseTo(18, 9);
    expect(trianguler(CARRE)).toHaveLength(6);
  });
  it('voit deux murs qui se croisent', () => {
    expect(seCroise(EN_L)).toBe(false);
    expect(seCroise([[0, 0], [4, 4], [4, 0], [0, 4]])).toBe(true);
  });
});
