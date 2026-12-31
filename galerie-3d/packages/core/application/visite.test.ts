import { describe, expect, it } from 'vitest';
import { creerVisite } from './visite.ts';

describe('visite', () => {
  it('au départ : arrêté, regard droit à hauteur d’yeux', () => {
    expect(creerVisite()).toMatchObject({ but: null, cap: null, place: null, hauteur: 1.7, inclinaison: 0, champ: 1, champVoulu: 1, tableau: null, recentrage: 0 });
  });
  it('change plusieurs valeurs d’un coup et garde les autres', () => {
    const v = creerVisite();
    v.changer({ but: { x: 1, z: 2 }, cap: 0 });
    v.changer({ hauteur: 1.2 });
    expect(v).toMatchObject({ but: { x: 1, z: 2 }, cap: 0, hauteur: 1.2, inclinaison: 0 });
  });
  it('s’arrête sans changer le regard', () => {
    const v = creerVisite();
    v.changer({ but: { x: 1, z: 2 }, cap: 1, hauteur: 1.2, inclinaison: 0.1 });
    v.arreter();
    expect(v).toMatchObject({ but: null, cap: null, hauteur: 1.2, inclinaison: 0.1 });
    v.regarderDroit();
    expect(v).toMatchObject({ hauteur: 1.7, inclinaison: 0 });
  });
  it('compte les images de recentrage', () => {
    const v = creerVisite();
    v.changer({ recentrage: 1 });
    expect(v.compterRecentrage()).toBe(2);
    expect(v.recentrage).toBe(2);
  });
  it('ne se change que par les commandes', () => {
    expect(() => { Object.assign(creerVisite(), { but: { x: 0, z: 0 } }); }).toThrow(TypeError);
  });
});
