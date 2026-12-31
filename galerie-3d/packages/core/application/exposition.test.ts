import { describe, expect, it } from 'vitest';
import type { Cube, Meuble } from '../types/projet.ts';
import { creerEdition } from './edition.ts';
import { creerExposition } from './exposition.ts';

const cube: Cube = { id: 'c', x: 0, z: 0, ry: 0, w: 60, h: 80, d: 60, c: '#cccccc' };
const chaise: Meuble = { id: 'm', x: 1, z: 1, ry: 0 };
const table: Meuble = { id: 't', k: 't', x: 2, z: 1, ry: 0 };

describe('contenu de l’exposition', () => {
  it('est vide au départ', () => {
    expect(creerExposition()).toMatchObject({ tableaux: [], meubles: [], cubes: [], textes: [] });
  });
  it('remplace une liste et garde les autres', () => {
    const e = creerExposition();
    e.remplacer({ cubes: [cube], meubles: [chaise] });
    e.remplacer({ meubles: [table] });
    expect(e.cubes).toEqual([cube]);
    expect(e.meubles).toEqual([table]);
  });
  it('retire un cube comme un meuble', () => {
    const e = creerExposition();
    e.remplacer({ cubes: [cube], meubles: [chaise, table] });
    expect([e.retirer(cube), e.retirer(chaise)]).toEqual([true, true]);
    expect([e.cubes, e.meubles]).toEqual([[], [table]]);
    expect([e.retirer(cube), e.retirer(null)]).toEqual([false, false]);
  });
  it('retirer pendant un parcours ne saute aucun élément', () => {
    const e = creerExposition();
    e.remplacer({ meubles: [chaise, table] });
    e.meubles.forEach((m) => { e.retirer(m); });
    expect(e.meubles).toEqual([]);
  });
  it('les listes ne se changent que par les commandes', () => {
    expect(() => { Object.assign(creerExposition(), { cubes: [cube] }); }).toThrow(TypeError);
  });
});

describe('édition', () => {
  it('commence en visite, sans rien tenir', () => {
    expect(creerEdition()).toMatchObject({ mode: 'visit', auMur: null, auSol: null, mouvements: 0, emplacement: null });
  });
  it('compte les déplacements de l’objet tenu', () => {
    const e = creerEdition();
    e.changer({ auSol: cube, mouvements: 0 });
    e.compterMouvement();
    e.compterMouvement();
    expect(e).toMatchObject({ mode: 'visit', auSol: cube, mouvements: 2 });
  });
});
