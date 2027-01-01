import { describe, expect, it } from 'vitest';
import { NIVEAUX } from './shadow-config.ts';
import { niveauAuto, occlusion } from './shadow-quality.ts';

describe('niveau automatique', () => {
  it.each([
    ['desktop', 'ANGLE (Apple, ANGLE Metal Renderer: Apple M5, Unspecified Version)', 'high'],
    ['desktop', 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)', 'high'],
    ['desktop', 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)', 'high'],
    ['desktop', 'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)', 'mid'],
    ['desktop', 'Intel(R) HD Graphics, or similar', 'mid'],
    ['desktop', 'GeForce GT 730M', 'mid'],
    ['desktop', '', 'high'],
    ['tablet', 'Apple GPU', 'mid'],
    ['tablet', 'Adreno (TM) 540', 'low'],
    ['tablet', 'Adreno (TM) 740', 'mid'],
    ['phone', 'Apple GPU', 'low'],
  ])('%s, %s : %s', (appareil, carte, attendu) => {
    expect(niveauAuto(appareil, carte)).toBe(attendu);
  });
});

describe('réglages par niveau', () => {
  it('demandent de plus en plus à la carte graphique', () => {
    expect(NIVEAUX.low.tableaux).toBe(false);
    expect(occlusion('low', true, 'desktop')).toBeNull();
    expect(occlusion('mid', true, 'desktop')?.echantillons).toBeLessThan(occlusion('high', true, 'desktop')?.echantillons ?? 0);
  });
  it('gardent les mêmes ombres d’objets partout : sur téléphone, un filtre plus léger les crénelait', () => {
    expect(NIVEAUX.mid).toEqual(NIVEAUX.high);
    expect({ ...NIVEAUX.low, tableaux: true }).toEqual(NIVEAUX.high);
  });
  it('ne changent rien sans « Réalisme renforcé », ni sur une tablette', () => {
    expect(occlusion('mid', false, 'desktop')).toBeNull();
    expect(occlusion('mid', true, 'tablet')).toBeNull();
    expect(occlusion('high', false, 'desktop')?.echantillons).toBe(16);
  });
});
