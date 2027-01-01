import { describe, expect, it } from 'vitest';
import type { Point } from '../../core/index.ts';
import { ancienMur, construireMurs, memeEndroit } from './murs.ts';

const SALLE: Point[] = [[-6, -4], [6, -4], [6, 4], [-6, 4]], CLOISON: Point[] = [[0, 0], [0, 2], [1, 2], [1, 0]];
const avec = (a: number): ReturnType<typeof construireMurs> => construireMurs([SALLE, CLOISON], [], { e: 0, a, w: 3 });

describe('murs d’après le plan', () => {
  it('compte pour deux le mur de l’ouverture', () => {
    const { E, loopStart, gap, gapI } = avec(0);
    expect(E).toHaveLength(9);
    expect(E.slice(0, 2).map((e) => e.len)).toEqual([4.5, 4.5]);
    expect(loopStart).toEqual([0, 5]);
    expect(E[5]).toMatchObject({ o: 5, c: 4, i: 0, ol: false });
    expect([gap?.W, gapI]).toEqual([3, 1]);
  });
  it('retient l’ouverture dans son mur et l’oublie s’il est trop court', () => {
    expect(avec(99).gap?.a).toBeCloseTo(4.3, 9);
    expect(construireMurs([CLOISON], [], { e: 1, a: 0, w: 3 }).gapI).toBe(-1);
    expect(construireMurs([CLOISON], [], null).E.every((e) => !e.ol)).toBe(true);
  });
  it('suit un mur quand l’ouverture passe sur un autre', () => {
    const avant = avec(0).E, apres = construireMurs([SALLE, CLOISON], [], { e: 2, a: 0, w: 3 }).E;
    expect(ancienMur(avant, apres, true)).toEqual([0, 2, 3, 3, 4, 5, 6, 7, 8]);
  });
  it('garde un tableau au même endroit, ou juste à côté de l’ouverture', () => {
    const plein = construireMurs([SALLE], [], null).E, apres = avec(0).E, bord = (i: number, marge: number): number => (apres[i]?.len ?? 0) / 2 - 0.5 - marge;
    const [m] = plein;
    if (!m) throw new Error('mur absent');
    expect(memeEndroit(m, 4, apres, bord)).toEqual({ wall: 1, a: 0.25 });
    expect(memeEndroit(m, 0.2, apres, bord)).toEqual({ wall: 1, a: -1.55 });
    expect(memeEndroit(m, 0, [], bord)).toBeNull();
  });
});
