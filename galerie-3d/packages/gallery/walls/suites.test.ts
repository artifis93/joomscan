import { describe, expect, it } from 'vitest';
import type { PanDeMur, Point } from '../../core/index.ts';
import { bordMur, calerSuite, creuxMur, suiteDe, surSuite, tropEtroit } from './suites.ts';

const murs = (P: readonly Point[]): PanDeMur[] => P.map((a, i) => {
  const b = P[(i + 1) % P.length] ?? a, len = Math.hypot(b[0] - a[0], b[1] - a[1]), d: [number, number] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  return { m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d, n: [-d[1], d[0]], len } as unknown as PanDeMur;
});
const RECTANGLE = murs([[-6, -4], [6, -4], [6, 4], [-6, 4]]);
const RONDE = murs(Array.from({ length: 36 }, (_, i) => [6 * Math.cos((i / 18) * Math.PI), 6 * Math.sin((i / 18) * Math.PI)]));

describe('murs courbes', () => {
  it('sépare les murs d’une salle rectangulaire et garde 20 cm aux coins', () => {
    expect(RECTANGLE.map((_, i) => suiteDe(RECTANGLE, i).pans.length)).toEqual([1, 1, 1, 1]);
    expect(bordMur(RECTANGLE, 0, 1)).toBeCloseTo(4.8, 9);
    expect(bordMur(RECTANGLE, 1, 5)).toBeLessThan(0);
    expect(tropEtroit(RECTANGLE, 1, 5)).toBe(true);
    expect(tropEtroit(RECTANGLE, 1, 1)).toBe(false);
  });
  it('suit le mur d’une salle ronde d’un pan à l’autre', () => {
    const p = calerSuite(RONDE, 0, 2);
    expect(p?.wall).toBe(2);
    expect(surSuite(RONDE, 0, 2, p?.a ?? NaN)).toBeCloseTo(2, 9);
    expect(suiteDe(RONDE, 0).vif).toEqual([false, false]);
  });
  it('décolle un tableau posé dans un creux', () => {
    expect(creuxMur(RECTANGLE, 0, 0, 1)).toBe(0);
    expect(creuxMur(RONDE, 0, 0, 1)).toBeGreaterThan(0.02);
    expect(creuxMur(RONDE, 36, 0, 1)).toBe(creuxMur(RONDE, 0, 0, 1));
  });
  it('ne trouve rien sur un mur supprimé', () => {
    expect(bordMur(RECTANGLE, 9, 1)).toBe(-1);
    expect(surSuite(RECTANGLE, 0, 1, 0)).toBeNull();
  });
});
