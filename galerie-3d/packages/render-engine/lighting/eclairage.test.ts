import { describe, expect, it } from 'vitest';
import type { PanDeMur } from '../../core/index.ts';
import { ambiance, laisseJour } from './eclairage.ts';
import { arrondirSources, cadreDuSoleil, lampesDuSol, piedDesMurs, presDuBord, solDevant, type Lieu } from './shadow-sources.ts';

/* salle carrée de 8 m, centrée, normales vers l'intérieur : murs du fond (z = 4), droit, avant, gauche */
const pan = (m: [number, number], n: [number, number]): PanDeMur => ({ m, n, d: [-n[1], n[0]], len: 8 });
const E = [pan([0, 4], [0, -1]), pan([4, 0], [-1, 0]), pan([0, -4], [0, 1]), pan([-4, 0], [1, 0])];
const dedans = (x: number, z: number): boolean => Math.abs(x) < 4 && Math.abs(z) < 4;
const lieu = (plus: Partial<Lieu> = {}): Lieu => ({ E, vitres: [], entree: null, hauteur: 3, tableaux: [], luminosite: () => 100, ...plus });
const fenetre = { wall: 0, a: 0, y: 1.5, hw: 1, hh: 0.8 };

describe('lumière ambiante', () => {
  it('reconnaît les toits qui laissent entrer le jour', () => {
    expect([{}, { t: 'none', sk: 1 }, { t: 'flat' }, { t: 'flat', sk: 1 }, { t: 'catoct' }, { t: 'gable', pm: 'glass' }].map(laisseJour)).toEqual([false, false, false, true, true, true]);
  });
  it('dépend du rendu choisi, et de la lumière du jour sous une verrière seulement', () => {
    const photo = { photo: true, renforce: false };
    expect(ambiance({}, { photo: false, renforce: false })).toEqual({ intensite: 0.8, dessus: 1, dessous: 1 });
    expect(ambiance({ t: 'flat', lj: 1 }, photo)).toEqual({ intensite: 0.62, dessus: 1, dessous: 1 });
    expect(ambiance({ t: 'glass', lj: 1 }, photo).dessous).toBeCloseTo(0.2);
    expect(ambiance({ t: 'glass' }, { photo: true, renforce: true }).dessus).toBe(0.36);
  });
});

describe('sources des ombres du sol', () => {
  it('une fenêtre éclaire ; éteinte, ou derrière une cloison, elle ne compte pas', () => {
    expect(lampesDuSol(0, 2, lieu({ vitres: [fenetre] }))).toHaveLength(1);
    expect(lampesDuSol(0, 2, lieu({ vitres: [fenetre], luminosite: () => 0 }))).toHaveLength(0);
    expect(lampesDuSol(0, 2, lieu({ vitres: [fenetre], E: [...E, pan([0, 3], [0, 1])] }))).toHaveLength(0);
  });
  it('trois lumières au plus, la première domine nettement', () => {
    const L = lampesDuSol(0, 0, lieu({ vitres: [0, 1, 2, 3].map((wall) => ({ ...fenetre, wall, hh: 1.4 })) }));
    expect(L.length).toBeLessThanOrEqual(3);
    for (const q of L.slice(1)) expect(q.f).toBeLessThan((L[0]?.f ?? 0) * 0.5);
  });
  it('arrondit, et ajoute toujours le soleil en dernier', () => {
    const L = arrondirSources([{ x: 1.04, y: 2, z: 0, r: 1, f: 0.5 }], { x: 0.55, z: 0.4 });
    expect(L[0]?.x).toBeCloseTo(1);
    expect(L[1]).toMatchObject({ soleil: 1, f: 0.12 });
    expect(arrondirSources([], { x: 0, z: 0 })).toMatchObject([{ f: 0.4 }]);
  });
  it('sait si un mur est assez près pour couper une ombre', () => {
    expect([presDuBord(0, 0, dedans), presDuBord(3.5, 0, dedans), presDuBord(9, 0, dedans)]).toEqual([false, true, false]);
  });
});

describe('sol qui reçoit l’ombre d’un objet', () => {
  it('va jusqu’au pied du mur, pas au-delà', () => {
    const sol = solDevant(E, 0, 3.5, dedans);
    expect([sol(0, 3.8), sol(0, 3.99), sol(0, 4.05)]).toEqual([true, true, false]);
  });
  it('s’arrête à une cloison placée devant l’objet, sans gêner celui de l’autre côté', () => {
    const cloison = { ...pan([0, 2], [0, -1]), len: 2 }, avec = [...E, cloison];
    expect([solDevant(avec, 0, 1.5, dedans)(0, 1.95), solDevant(avec, 0, 1.5, dedans)(0, 2.3), solDevant(avec, 0, 1.5, dedans)(1.5, 2.3)]).toEqual([true, false, true]);
    expect(solDevant(avec, 0, 2.6, dedans)(0, 2.2)).toBe(true);
  });
  it('passe par une ouverture libre', () => {
    const porte = { ...pan([0, 2], [0, -1]), op: { a: 0, w: 1 } };
    expect([solDevant([porte], 0, 1.5, dedans)(0.2, 2.3), solDevant([porte], 0, 1.5, dedans)(1, 2.3)]).toEqual([true, false]);
  });
});

describe('ombres de la salle', () => {
  it('pied des murs : s’arrête de part et d’autre d’une ouverture', () => {
    const x = (b: { positions: number[] }): number => b.positions.length / 3;
    expect(x(piedDesMurs({ E }, [], 0, dedans))).toBe(4 * 12);
    expect(x(piedDesMurs({ E }, [{ ...fenetre, o: 1 }], 0, dedans))).toBe(5 * 12);
  });
  it('cadre du soleil : centré sur la salle, et qui la contient toute', () => {
    const c = cadreDuSoleil({ x0: -4, x1: 6, z0: -4, z1: 4 }, 3, { x: 0, y: -1, z: 0 });
    expect(c.centre).toEqual([1, 3.25, 0]);
    expect(c.profondeur).toBeCloseTo(2 * 3.65);
    expect(c.largeur).toBeGreaterThan(Math.hypot(10, 8));
  });
});
