import { describe, expect, it } from 'vitest';
import { infosNom, listeNumerotee, nomNumerote } from './noms-fichiers.ts';

describe('noms de fichiers', () => {
  it('lit le titre, l’année et les dimensions', () => {
    const attendu = { titre: 'ROSES', year: '2026', taille: '65x55cm' };
    for (const nom of ['ROSES, 2026 65x55cm', 'ROSES-65x55cm-2026', 'ROSES_2026_65x55cm', 'ROSES, 2026 65x55cm (1)']) expect(infosNom(nom)).toEqual(attendu);
    expect(infosNom('ROSES, 2026 65x55cm, Paris').taille).toBe('65x55cm, Paris');
  });
  it('ne prend pas un numéro d’appareil photo pour une année', () => {
    expect(infosNom('IMG_2019')).toEqual({ titre: 'IMG_2019', year: '', taille: '' });
  });
  it('distingue un numéro d’une date ou d’une quantité', () => {
    expect(nomNumerote('01_Roses.jpg')).toMatchObject({ n: 1, titre: 'Roses' });
    expect(nomNumerote('24-12-2025.jpg').n).toBe(Infinity);
    expect(nomNumerote('12 roses.jpg').n).toBe(Infinity);
    expect(nomNumerote('12 roses.jpg', true).n).toBe(12);
  });
  it('range les fichiers par numéro, les autres à la fin', () => {
    const f = (...noms: string[]): string[] | undefined => listeNumerotee(noms.map((name) => ({ name })))?.map((o) => o.titre);
    expect(f('02-b.jpg', 'sans.jpg', '01-a.jpg')).toEqual(['a', 'b', 'sans']);
    expect(f('01-a.jpg', 'sans.jpg')).toBeUndefined();
  });
});
