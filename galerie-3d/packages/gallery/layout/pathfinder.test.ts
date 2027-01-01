import { describe, expect, it } from 'vitest';
import { aire, type Point, type Polygone } from '../../core/index.ts';
import { combiner, combinerDeux } from './pathfinder.ts';

const rect = (x: number, z: number, w: number, d: number): Point[] => [[x, z], [x + w, z], [x + w, z + d], [x, z + d]];
const total = (L: readonly Polygone[]): number => L.reduce((s, P) => s + Math.abs(aire(P)), 0);
const A = rect(0, 0, 4, 2), B = rect(2, 1, 4, 2);

describe('Pathfinder', () => {
  it('réunit, soustrait, croise et exclut', () => {
    expect(total(combiner('u', [A, B]))).toBeCloseTo(14, 9);
    expect(total(combiner('d', [A, B]))).toBeCloseTo(6, 9);
    expect(total(combiner('i', [A, B]))).toBeCloseTo(2, 9);
    expect(total(combiner('x', [A, B]))).toBeCloseTo(12, 9);
  });
  it('colle deux pièces qui se touchent et laisse à part celles qui sont loin', () => {
    expect(combiner('u', [A, rect(4, 0, 2, 2)])).toHaveLength(1);
    expect(combiner('u', [A, rect(9, 0, 2, 2)])).toHaveLength(2);
  });
  it('refuse un trou fermé', () => {
    expect(() => combiner('d', [rect(0, 0, 6, 6), rect(2, 2, 2, 2)])).toThrow('trou');
    expect(combinerDeux(rect(0, 0, 6, 6), rect(2, 2, 2, 2), 'd').h).toHaveLength(1);
  });
  it('ne rend rien sans forme', () => { expect(combiner('u', [])).toEqual([]); });
});
