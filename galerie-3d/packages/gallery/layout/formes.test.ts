import { describe, expect, it } from 'vitest';
import { aire } from '../../core/index.ts';
import { areteDuMur, contour, enFormeLibre, enPilier, formeLibre, murDeLArete, type Forme } from './formes.ts';

const forme = (o: Partial<Forme>): Forme => ({ x: 1, z: 2, w: 4, d: 3, ...o });
const propre = (v: number): number => Math.round(v * 1e6) / 1e6 + 0;

describe('formes du plan', () => {
  it('donne à chaque sorte son nombre de côtés', () => {
    expect((['rect', 'L', 'T', 'Lr', 'circle'] as const).map((t) => contour(forme({ t })).length)).toEqual([4, 6, 8, 22, 24]);
  });
  it('garde l’épaisseur des branches quand la forme est étirée', () => {
    expect(aire(contour(forme({ t: 'L', w: 4, d: 3, th: 0.5 })))).toBeCloseTo(-3.25, 9);
    expect(aire(contour(forme({ t: 'L', w: 8, d: 3, th: 0.5 })))).toBeCloseTo(-5.25, 9);
  });
  it('tourne par quarts de tour dans la même boîte', () => {
    for (const r of [0, 1, 2, 3]) {
      const P = contour(forme({ t: 'T', r }));
      expect([Math.min(...P.map((p) => p[0])), Math.max(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[1]))].map(propre)).toEqual([1, 5, 2, 5]);
    }
  });
  it('devient une forme libre sans bouger', () => {
    const q = forme({ t: 'L', r: 1 }), avant = contour(q);
    enFormeLibre(q);
    expect(q.t).toBe('poly');
    contour(q).forEach((p, i) => { expect(p[0]).toBeCloseTo(avant[i]?.[0] ?? NaN, 9); expect(p[1]).toBeCloseTo(avant[i]?.[1] ?? NaN, 9); });
  });
  it('tourne les murs d’un pilier vers la salle', () => {
    expect(aire(enPilier([[0, 0], [1, 0], [1, 1], [0, 1]]))).toBe(-1);
    expect(contour(formeLibre([[0, 0], [0, 2], [2, 2]]))).toEqual([[0, 0], [0, 2], [2, 2]]);
  });
  it('retrouve le mur d’une arête, ouverture comprise', () => {
    for (const coupee of [true, false]) for (let mur = 0; mur < 6; mur++) {
      const { k, pt } = areteDuMur(mur, 2, coupee);
      expect(murDeLArete(k, pt, 2, coupee)).toBe(mur);
    }
  });
});
