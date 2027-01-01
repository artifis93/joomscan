import { describe, expect, test } from 'vitest';
import { couleurStructure, descriptionToit, lignesPossibles, nomReglage, poutresDorigine, reglagesUtiles, toitComplet, type Toit } from './reglages.ts';

const utiles = (R: Toit, jour = false, raccord = 'fin'): string[] => [...reglagesUtiles(R, jour, raccord)].sort();

describe('réglages du toit', () => {
  test('sans toit : seulement la forme', () => { expect(utiles({})).toEqual(['t']); });
  test('plafond plat nu : pas de réglages de poutres', () => { expect(utiles({ t: 'flat' })).toEqual(['bd', 'c', 'ep', 'jc', 'jt', 'lt', 'lu', 'pm', 'sk', 'st', 't', 'tx']); });
  test('plafond plat à poutres ou à lucarnes : leur écartement ; la couleur des poutres si elles existent', () => {
    expect(utiles({ t: 'flat', st: 'wood' })).toEqual(expect.arrayContaining(['by', 'sc', 'sx']));
    expect(utiles({ t: 'flat', sk: 1 })).toContain('by');
    expect(utiles({ t: 'flat', sk: 1 })).not.toContain('sc');
  });
  test('couverture vitrée : ni couleur ni texture du plafond', () => {
    const u = utiles({ t: 'gable', pm: 'glass' });
    expect(u).not.toContain('c');
    expect(u).not.toContain('tx');
  });
  test('images : seulement quand la texture choisie en est une', () => {
    expect(utiles({ t: 'truss', tx: 'img', sx: 'img' })).toEqual(expect.arrayContaining(['ti', 'si']));
    expect(utiles({ t: 'truss' })).not.toContain('ti');
  });
  test('modèles détaillés : leurs réglages à eux, et aucun des autres', () => {
    expect(utiles({ t: 'catpuits' }, true)).toEqual(['jc', 'jt', 'lc', 'lj', 'lt', 'pl', 'pn', 'pp', 'rc', 't']);
    expect(utiles({ t: 'cathall', lt: 'none' })).toEqual(['bs', 'cl', 'hc', 'hj', 'hr', 'hw', 'jc', 'jt', 'lt', 'np', 't', 'tir']);
    expect(utiles({ t: 'catbeton', lt: 'gorge' })).toEqual(['jc', 'jt', 'lc', 'lt', 'pc', 'pe', 'ph', 't']);
  });
  test('sans raccord : pas de couleur de raccord', () => { expect(utiles({ t: 'flat' }, false, 'aucun')).not.toContain('jc'); });
});
test('valeurs d’origine : un modèle détaillé montre les rails qu’il allume vraiment', () => {
  expect(toitComplet({ t: 'cathall' })).toMatchObject({ lt: 'rail', lc: '#fff0d6' });
  expect(toitComplet({ t: 'flat' })).toMatchObject({ lt: 'none', r: 1.5, ep: 0.3, sc: '#1b1d20' });
  expect(toitComplet({ t: 'flat', lt: 'neon', sc: '#123456' })).toMatchObject({ lt: 'neon', sc: '#123456' });
  expect([couleurStructure({ st: 'wood' }), couleurStructure({ st: 'white', c: '#abcdef' })]).toEqual(['#8a6a49', '#abcdef']);
  expect([poutresDorigine('catbeton').ph, poutresDorigine('cattreillis').ph]).toEqual([34, 42]);
});
test('noms et descriptions suivent la forme', () => {
  expect([nomReglage('r', 'vault'), nomReglage('by', 'flat'), nomReglage('c', 'glass'), nomReglage('bw', 'coffer')]).toEqual(['Hauteur de la voûte (m)', 'Entraxe des poutres (m)', 'Couleur de la grille', 'Section des nervures (cm)']);
  expect([descriptionToit('none'), descriptionToit('inconnu')]).toEqual(['Pas de toit : la salle est à ciel ouvert.', '']);
  expect([lignesPossibles('flat'), lignesPossibles('gable')]).toEqual([true, false]);
});
