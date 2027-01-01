import { describe, expect, it } from 'vitest';
import type { PanDeMur } from '../../core/index.ts';
import { auPas, contreMur, glisser, tientEntier } from './au-sol.ts';

const dedans = (x: number, z: number): boolean => Math.abs(x) < 3 && Math.abs(z) < 3;
const MUR: PanDeMur = { m: [0, -3], d: [1, 0], n: [0, 1], len: 6 };

describe('objet déplacé au sol', () => {
  it('avance par pas', () => { expect([auPas(1.237, 10), auPas(1.237, 20)]).toEqual([1.2, 1.25]); });
  it('se range dos au mur proche', () => {
    const p = contreMur([MUR], 1, -2.5);
    expect(p?.x).toBe(1);
    expect(p?.z).toBeCloseTo(-2.6, 9);
    expect(Math.abs(p?.ry ?? 0)).toBe(Math.PI);
    expect(contreMur([MUR], 1, 0)).toBeNull();
  });
  it('glisse le long du mur, ou s’arrête', () => {
    const de = { x: 2, z: 0 };
    expect(glisser([{ de, vers: { x: 2, z: 1 } }], dedans)).toEqual([true, true]);
    expect(glisser([{ de, vers: { x: 9, z: 1 } }], dedans)).toEqual([false, true]);
    expect(glisser([{ de, vers: { x: 9, z: 9 } }], dedans)).toBeNull();
    expect(glisser([{ de: { x: 9, z: 9 }, vers: { x: 8, z: 8 } }], dedans)).toEqual([true, true]);
  });
  it('vérifie les quatre coins d’un meuble tourné', () => {
    expect(tientEntier({ x: 2.4, z: 0, ry: 0 }, 1, 4, dedans)).toBe(true);
    expect(tientEntier({ x: 2.4, z: 0, ry: Math.PI / 2 }, 1, 4, dedans)).toBe(false);
  });
});
