import { describe, expect, it } from 'vitest';
import { codeRvb, lireCouleur, PALETTE } from './couleurs.ts';

describe('codes de couleur', () => {
  it.each([['#abc', '#aabbcc'], ['A1B2C3', '#a1b2c3'], [' 12, 34,56 ', '#0c2238'], ['rgb(255 0 300)', '#ff00ff'], ['#12345', null], ['rouge', null], ['', null], [undefined, null]])('%s → %s', (texte, attendu) => {
    expect(lireCouleur(texte)).toBe(attendu);
  });
  it('le code RVB affiché se relit à l’identique', () => {
    for (const c of PALETTE) expect(lireCouleur(codeRvb(c))).toBe(c);
  });
});
