import { describe, expect, it } from 'vitest';
import { creerSelection } from './selection.ts';

const cube = { id: 'b', x: 0, z: 0, ry: 0, w: 1, h: 1, d: 1, c: '#ffffff' } as const;
const meuble = { id: 'c', x: 0, z: 0, ry: 0 } as const;

describe('sélection', () => {
  it('rien n’est choisi au départ', () => {
    expect(creerSelection()).toMatchObject({ tableau: null, texte: null, cube: null, meuble: null });
  });
  it('rend l’objet choisi lui-même, sans changer les autres types', () => {
    const s = creerSelection();
    s.choisir('meuble', meuble);
    s.choisir('tableau', 'o1');
    expect(s.meuble).toBe(meuble);
    expect(s.tableau).toBe('o1');
    expect(s.cube).toBeNull();
  });
  it('oublie les types demandés, ou tous', () => {
    const s = creerSelection();
    s.choisir('cube', cube);
    s.choisir('meuble', meuble);
    s.choisir('tableau', 'o1');
    s.oublier('cube', 'meuble');
    expect([s.cube, s.meuble, s.tableau]).toEqual([null, null, 'o1']);
    s.oublier();
    expect(s.tableau).toBeNull();
  });
  it('un élément supprimé n’est oublié que s’il était choisi', () => {
    const s = creerSelection();
    s.choisir('meuble', meuble);
    s.oublierSi('meuble', { ...meuble });
    expect(s.meuble).toBe(meuble);
    s.oublierSi('meuble', meuble);
    expect(s.meuble).toBeNull();
  });
  it('ne se change que par les commandes', () => {
    expect(() => { Object.assign(creerSelection(), { meuble }); }).toThrow(TypeError);
  });
});
