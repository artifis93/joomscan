import { describe, expect, it } from 'vitest';
import { murDeFenetre, panDeFenetre, reglerOuverture, tenirFenetre } from './limites.ts';

const SALLE = [[0, 0], [12, 0], [12, 8], [0, 8]] as const, PORTE = { e: 1, a: 0, w: 3.5 };
describe('ouverture principale', () => {
  it('reste sur un mur qui existe', () => {
    expect(reglerOuverture(PORTE, { e: 8 }, SALLE).e).toBe(3);
    expect(reglerOuverture(PORTE, { e: -4 }, SALLE).e).toBe(0);
  });
  it('une largeur démesurée est limitée au mur, une largeur nulle à 1 m', () => {
    expect(reglerOuverture(PORTE, { w: 99999 }, SALLE)).toEqual({ e: 1, a: 0, w: 7.4 });
    expect(reglerOuverture(PORTE, { w: 0 }, SALLE).w).toBe(1);
  });
  it('le décalage garde l’ouverture dans le mur', () => { expect(reglerOuverture(PORTE, { a: -99999 }, SALLE).a).toBe(-2.05); });
  it('élargir ramène aussi le décalage', () => { expect(reglerOuverture({ ...PORTE, a: 2 }, { w: 7 }, SALLE).a).toBe(0.3); });
});
describe('fenêtres', () => {
  it('une valeur absurde ne la fait pas disparaître', () => { expect(tenirFenetre({ a: 999, w: 1.2, hh: 999, y: 999 }, 8, 3)).toEqual({ a: 3.4, w: 1.2, hh: 3, y: 2.7 }); });
  it('une valeur absente prend sa valeur d’origine', () => { expect(tenirFenetre({}, 8, 3)).toEqual({ a: 0, w: 1.2, hh: 1.4, y: 0.9 }); });
  const mur = { ol: 1 }, E = [mur, mur, mur, mur, mur, { ol: 1, circ: 1 }, {}];
  it('pas de fenêtre à côté de l’ouverture, sur un mur rond ni sur une cloison', () => { expect([0, 1, 2, 3, 4, 5, 6, 9].map((i) => murDeFenetre({ E, gapI: 2 }, i))).toEqual([0, -1, -1, 2, 3, -1, -1, -1]); });
  it('le numéro enregistré retrouve son pan, avec ou sans ouverture', () => {
    for (const gapI of [-1, 2]) for (const pan of [0, 3, 4]) expect(panDeFenetre(gapI, murDeFenetre({ E, gapI }, pan))).toBe(pan);
  });
});
