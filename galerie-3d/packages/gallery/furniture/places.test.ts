import { describe, expect, it } from 'vitest';
import { dansPolygone, type Point } from '../../core/index.ts';
import { glissement, rangerDansLaSalle } from './places.ts';

const SALLE: Point[] = [[-3, -3], [3, -3], [3, 3], [-3, 3]], dedans = (x: number, z: number): boolean => dansPolygone(x, z, SALLE);

describe('place au sol', () => {
  it('ramène un meuble au plus près, entier dans la salle', () => {
    const [p] = rangerDansLaSalle([{ x: 9, z: 0, r: 0.5 }], [], SALLE, dedans);
    expect(p?.[0]).toBeCloseTo(2.4, 9);
    expect(p?.[1]).toBeCloseTo(0, 9);
  });
  it('ne pose pas deux meubles l’un sur l’autre', () => {
    const o = { x: 9, z: 0, r: 0.5 }, [p, q] = rangerDansLaSalle([o, o], [], SALLE, dedans);
    if (!p || !q) throw new Error('sans place');
    expect(Math.hypot(p[0] - q[0], p[1] - q[1])).toBeGreaterThanOrEqual(1);
  });
  it('pose quand même un meuble trop grand, et rien dans une salle vide de place', () => {
    expect(rangerDansLaSalle([{ x: 9, z: 0, r: 50 }], [], SALLE, dedans)[0]).not.toBeNull();
    expect(rangerDansLaSalle([{ x: 9, z: 0, r: 1 }], [], SALLE, () => false)).toEqual([null]);
  });
  it('reconnaît une salle déplacée d’un bloc', () => {
    expect(glissement(SALLE, SALLE.map(([x, z]): Point => [x + 1, z - 2]))).toEqual([1, -2]);
    expect(glissement(SALLE, SALLE)).toBeNull();
    expect(glissement(SALLE, [[-2, -3], [3, -3], [3, 3], [-3, 3]])).toBeNull();
  });
});
