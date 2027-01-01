import { describe, expect, it } from 'vitest';
import { creerSalle, hauteurDesMurs } from './salle.ts';

describe('salle construite', () => {
  it('commence à 3 m, sans géométrie', () => {
    expect(creerSalle()).toMatchObject({ hauteur: 3, geo: null });
  });
  it('change la hauteur sans perdre la géométrie', () => {
    const s = creerSalle(), geo = { pts: [], E: [], bw: 12, bh: 8, gapI: -1 };
    s.changer({ geo });
    s.changer({ hauteur: 4 });
    expect(s).toMatchObject({ hauteur: 4, geo });
  });
  it('une hauteur absente, illisible ou hors limites devient 3 m', () => {
    expect([undefined, null, '', 'haut', NaN, 2.39, 12.01, -4].map(hauteurDesMurs)).toEqual(Array(8).fill(3));
    expect([2.4, '3.5', 12].map(hauteurDesMurs)).toEqual([2.4, 3.5, 12]);
  });
});
