import { describe, expect, it } from 'vitest';
import { estCentre, recentrer } from './recentrage.ts';

const VUE = { x: 0, z: 0, ry: 0, hauteur: 1.5 }, libre = (): boolean => true;
describe('recentrage du tableau à l’écran', () => {
  it('ne bouge plus quand l’écart est invisible', () => {
    const m = { d: 2, ex: 1, ey: -1, fy: 800 };
    expect(estCentre(m)).toBe(true);
    expect(recentrer(m, VUE, libre)).toEqual(VUE);
  });
  it('se décale du côté du tableau, ou tourne contre un mur', () => {
    const m = { d: 2, ex: 80, ey: 0, fy: 800 };
    expect(recentrer(m, VUE, libre).x).toBeCloseTo(0.07, 9);
    const t = recentrer(m, VUE, () => false);
    expect([t.x, t.z]).toEqual([0, 0]);
    expect(t.ry).toBeGreaterThan(0);
  });
  it('lève ou baisse les yeux sans excès', () => {
    expect(recentrer({ d: 2, ex: 0, ey: 80, fy: 800 }, VUE, libre).hauteur).toBeCloseTo(1.38, 9);
    expect(recentrer({ d: 9, ex: 0, ey: -800, fy: 800 }, VUE, libre).hauteur).toBe(3);
  });
  it('arrive au centre pas à pas', () => {
    let v = VUE;
    const cible = 0.5, ecart = (): number => ((cible - v.x) / 2) * 800;
    for (let i = 0; i < 60; i++) v = recentrer({ d: 2, ex: ecart(), ey: 0, fy: 800 }, v, libre);
    expect(Math.abs(ecart())).toBeLessThan(1.5);
  });
});
