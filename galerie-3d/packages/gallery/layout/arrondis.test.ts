import { describe, expect, it } from 'vitest';
import { aire } from '../../core/index.ts';
import { angleNormal, arrondissable, coins, contourArrondi, orientation, pivoter, rayons } from './arrondis.ts';
import { contour, type Forme } from './formes.ts';

const rect = (plus: Partial<Forme> = {}): Forme => ({ t: 'rect', x: 0, z: 0, w: 4, d: 2, r: 0, ...plus });

describe('coins arrondis', () => {
  it('sans arrondi : le contour, un mur par côté', () => {
    expect(contourArrondi(rect())).toEqual({ P: contour(rect()), cote: [[0, true], [1, true], [2, true], [3, true]] });
    expect([arrondissable(rect({ base: true })), arrondissable(rect({ t: 'circle' })), arrondissable(rect())]).toEqual([false, false, true]);
  });
  it('arrondi : l’aire enlevée est celle des coins ; chanfrein : deux points', () => {
    const rond = contourArrondi(rect({ cr: [0.5, 0.5, 0.5, 0.5] })), coupe = contourArrondi(rect({ cr: [0.5, 0, 0, 0], ck: ['c', 'a', 'a', 'a'] }));
    expect(Math.abs(aire(rond.P))).toBeCloseTo(8 - (4 - Math.PI) * 0.25, 1);
    expect(coupe.P).toHaveLength(5);
    expect(Math.abs(aire(coupe.P))).toBeCloseTo(8 - 0.125, 9);
    expect(coupe.cote.slice(0, 2)).toEqual([[3, false], [0, true]]);
    expect(rond.cote.filter(([, entier]) => entier)).toHaveLength(4);
  });
  it('rayon trop grand : limité, sans mur de longueur nulle', () => {
    const { P } = contourArrondi(rect({ cr: [9, 9, 9, 9] }));
    expect(P.every((p, i) => { const s = P[(i + 1) % P.length] ?? p; return Math.hypot(s[0] - p[0], s[1] - p[1]) > 1e-5; })).toBe(true);
    expect(coins(contour(rect()))[0]?.max).toBeCloseTo(1, 9);
  });
  it('réglages d’un autre nombre de coins : ignorés', () => { expect(rayons(rect({ cr: [1, 1] }), 4)).toEqual({ cr: [0, 0, 0, 0], ck: ['a', 'a', 'a', 'a'] }); });
});
describe('orientation', () => {
  it('un quart de tour garde la sorte et le centre, un autre angle en fait une forme libre', () => {
    const q = rect(), l = rect();
    pivoter(q, 90);
    expect([q.t, q.x, q.z, q.w, q.d, orientation(q)]).toEqual(['rect', 1, -1, 2, 4, 90]);
    pivoter(l, 30);
    expect([l.t, orientation(l)]).toEqual(['poly', 30]);
    expect(Math.abs(aire(contour(l)))).toBeCloseTo(8, 9);
  });
  it('autour d’un point, puis retour au même endroit', () => {
    const q = rect();
    pivoter(q, 90, [0, 0]);
    expect([q.x, q.z]).toEqual([0, -4]);
    pivoter(q, -90, [0, 0]);
    expect([q.x, q.z, orientation(q)]).toEqual([0, 0, 0]);
    expect([angleNormal(-30), angleNormal(725), orientation(rect({ r: 1 }))]).toEqual([330, 5, 270]);
  });
});
