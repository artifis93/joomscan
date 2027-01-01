import { describe, expect, it } from 'vitest';
import type { PanDeMur, Point } from '../../core/index.ts';
import { angleVers, cadrer, centreSalle, devantMur, libreAutour, rangSuivant } from './cadrage.ts';

const SALLE: Point[] = [[-6, -4], [6, -4], [6, 4], [-6, 4]], dedans = (x: number, z: number): boolean => Math.abs(x) < 5.7 && Math.abs(z) < 3.7;
const MUR: PanDeMur = { m: [0, -4], d: [1, 0], n: [0, 1], len: 12 }, OEUVRE = { w: 100, h: 100, a: 0, y: 1.5 };

describe('place du visiteur', () => {
  it('se met face à l’œuvre, assez loin pour qu’elle remplisse l’écran', () => {
    const c = cadrer(OEUVRE, MUR, 0, -4, 2, 0.94, false, dedans);
    expect(c.x).toBe(0);
    expect(c.z + 4).toBeCloseTo(1 / (0.94 * 1.0926), 9);
    expect([Math.abs(c.ry), c.vy, c.fovb]).toEqual([Math.PI, 1.5, 1]);
    expect(c.pitch).toBeCloseTo(0, 9);
  });
  it('recule plus sur un écran étroit, et élargit le champ si la salle est trop petite', () => {
    const large = { ...OEUVRE, w: 600 };
    expect(cadrer(large, MUR, 0, -4, 1, 0.94, false, dedans).z).toBeGreaterThan(cadrer(large, MUR, 0, -4, 2, 0.94, false, dedans).z);
    expect(cadrer({ ...OEUVRE, w: 900 }, MUR, 0, -4, 0.5, 0.94, true, dedans).fovb).toBe(1.45);
  });
  it('lève ou baisse les yeux sans dépasser 1 m et 2,2 m', () => {
    const haut = cadrer({ ...OEUVRE, y: 3 }, MUR, 0, -4, 2, 0.94, false, dedans);
    expect(haut.vy).toBe(2.2);
    expect(haut.pitch).toBeLessThan(0);
  });
  it('se place devant un mur', () => {
    const { but, cap } = devantMur(MUR, 2, dedans);
    expect(but.x).toBe(2);
    expect(but.z).toBeCloseTo(-0.8, 9);
    expect(Math.abs(cap)).toBe(Math.PI);
  });
  it('trouve le centre et une place libre', () => {
    expect(centreSalle(SALLE, dedans)).toEqual({ x: 0, z: 0 });
    expect(centreSalle(SALLE, () => false)).toBeNull();
    expect(libreAutour(1, 1, dedans)).toEqual({ x: 1, z: 1 });
    expect(libreAutour(6, 0, dedans)?.x).toBeCloseTo(6 - 0.5 * Math.SQRT1_2, 9);
    expect(libreAutour(99, 0, dedans)).toBeNull();
  });
  it('tourne par le plus court chemin', () => {
    expect(angleVers(3, -3)).toBeCloseTo(2 * Math.PI - 6, 9);
    expect(angleVers(0, 1)).toBe(1);
  });
  it('passe d’une œuvre à l’autre en rond', () => {
    expect([rangSuivant(-1, 1, 4), rangSuivant(-1, -1, 4), rangSuivant(3, 1, 4), rangSuivant(0, -1, 4)]).toEqual([0, 3, 0, 3]);
  });
});
