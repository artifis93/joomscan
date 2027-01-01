import { describe, expect, it } from 'vitest';
import { aire, type Point } from '../../core/index.ts';
import { enveloppe, raisonRefus } from './convenance.ts';

const rect = (w: number, d: number): Point[] => [[0, 0], [w, 0], [w, d], [0, d]], EN_L: Point[] = [[0, 0], [8, 0], [8, 3], [3, 3], [3, 8], [0, 8]];
const rond: Point[] = Array.from({ length: 24 }, (_, i) => [5 * Math.cos((i / 12) * Math.PI), 5 * Math.sin((i / 12) * Math.PI)]);

describe('toits adaptés au plan', () => {
  it('accepte tous les toits sur un rectangle', () => {
    for (const t of ['flat', 'gable', 'coffer', 'lantern', 'vault']) expect(raisonRefus(t, rect(8, 5))).toBe('');
  });
  it('explique un refus', () => {
    expect(raisonRefus('gable', EN_L)).toMatch(/rentrants/);
    expect(raisonRefus('gable', rond)).toMatch(/arrondis/);
    expect(raisonRefus('gable', [[0, 0], [8, 0], [0, 8]])).toMatch(/rectangle/);
    expect(raisonRefus('lantern', EN_L)).toMatch(/lanterneau/);
    expect(raisonRefus('glass', EN_L)).toBe('');
  });
  it('entoure un plan en L', () => { expect(Math.abs(aire(enveloppe(EN_L)))).toBeCloseTo(51.5, 9); });
});
