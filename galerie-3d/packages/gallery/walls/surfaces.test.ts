import { describe, expect, it } from 'vitest';
import { IMAGE_PERSO, MATIERES_PLINTHES, MATIERES_SALLE, poserImage, poserMatiere, tranchesLiees } from './surfaces.ts';

describe('matières des murs et du sol', () => {
  it('chaque matière n’est proposée qu’une fois, l’image personnelle en dernier', () => {
    for (const liste of [MATIERES_SALLE, MATIERES_PLINTHES]) {
      expect(new Set(liste.map(([cle]) => cle)).size).toBe(liste.length);
      expect(liste.at(-1)?.[0]).toBe(IMAGE_PERSO);
    }
  });
  it('une matière retire l’image et reprend sa couleur d’origine', () => {
    expect(poserMatiere('plaster')).toEqual({ t: 'plaster', img: null, c: '#e2e2e2' });
    expect(poserMatiere('concrete').c).toBe('#e4e4e4');
    expect(poserMatiere('brick').c).toBe('#ffffff');
  });
  it('la dimension du motif ne change que si la matière en conseille une', () => {
    expect(poserMatiere('tiles', 1.2)).toEqual({ t: 'tiles', img: null, c: '#ffffff', z: 1.2 });
    expect('z' in poserMatiere('brick')).toBe(false);
  });
  it('une image est étirée et garde ses couleurs', () => { expect(poserImage('data:x')).toEqual({ img: 'data:x', z: 0, c: '#ffffff' }); });
});

describe('tranche des murs', () => {
  const pans = [{ ol: 1 }, { ol: 1 }, { c: 4, o: 2 }, { c: 4, o: 2 }, { c: 4, o: 2 }, { c: 4, o: 2 }];
  it('un mur du contour a sa propre tranche', () => { expect(tranchesLiees(pans, 1)).toEqual([1]); });
  it('une cloison forme un tout', () => { expect(tranchesLiees(pans, 4)).toEqual([2, 3, 4, 5]); });
  it('un mur qui n’existe plus ne change rien', () => { expect(tranchesLiees(pans, 9)).toEqual([]); });
});
