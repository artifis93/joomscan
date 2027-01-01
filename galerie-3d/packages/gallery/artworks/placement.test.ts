import { describe, expect, it } from 'vitest';
import { ecarter, encombrement, placeLibre, repartir, seGenent } from './placement.ts';

const t = (x: number, o: { w?: number; h?: number; y?: number } = {}): { x: number; y: number; w: number; h: number } => ({ x, y: 1.5, w: 0.5, h: 0.4, ...o });

describe('place des tableaux', () => {
  it('compte le cadre, le passe-partout et l’échelle, sauf pour une image détourée', () => {
    expect(encombrement({ w: 100, h: 50, f: 2, m: 3 })).toEqual({ w: 0.55, h: 0.3 });
    expect(encombrement({ w: 100, h: 50, f: 2, m: 3, cont: [] })).toEqual({ w: 0.5, h: 0.25 });
    expect(encombrement({ w: 100, h: 50, sc: 2 })).toEqual({ w: 1, h: 0.5 });
  });
  it('garde 5 cm entre deux cadres', () => {
    expect(seGenent(t(0), t(1.04))).toBe(true);
    expect(seGenent(t(0), t(1.05))).toBe(false);
    expect(seGenent(t(0), t(0, { y: 2.4 }))).toBe(false);
  });
  it('trouve la place libre la plus proche, ou aucune', () => {
    expect(placeLibre(t(0), [], 3)).toBe(0);
    expect(placeLibre(t(0.2), [t(0)], 3)).toBeCloseTo(1.0501, 9);
    expect(placeLibre(t(0), [t(0)], 0.5)).toBeNull();
  });
  it('écarte les voisins juste assez, sans sortir du mur', () => {
    const voisins = [{ ...t(1), o: 'a' }, { ...t(2.1), o: 'b' }, { ...t(-2), o: 'c' }], q = t(0, { w: 0.7 });
    const r = ecarter(q, voisins, [], () => true);
    expect(r?.map((v) => v.o)).toEqual(['a', 'b']);
    expect(r?.[0]?.x).toBeCloseTo(1.2501, 9);
    expect(ecarter(q, voisins, [], (x, w) => x + w < 2.5)).toBeNull();
    expect(ecarter(q, voisins, [t(0.5)], () => true)).toBeNull();
  });
  it('répartit les tableaux entre leurs voisins, ou dit pourquoi c’est impossible', () => {
    expect(repartir([t(0)], [], -3, 3)).toEqual({ e: 2.5, X: [0], bout: true });
    expect(repartir([t(0.3)], [t(-2), t(2)], null, null)).toEqual({ e: 1, X: [0], bout: false });
    expect(repartir([t(0)], [], null, null)).toBe('Il faut un tableau voisin de chaque côté.');
    expect(repartir([t(-2), t(2)], [{ ...t(0), fenetre: true }], -5, 5)).toMatch(/fenêtre/);
    expect(repartir([t(0)], [], -0.5, 0.5)).toMatch(/Pas assez de place/);
  });
});
