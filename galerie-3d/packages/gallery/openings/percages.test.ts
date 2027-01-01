import { describe, expect, it } from 'vitest';
import type { Point } from '../../core/index.ts';
import { construireMurs } from '../walls/murs.ts';
import { trousEnTravers, type Trou } from './percages.ts';

const H = { plinthe: 0.1, mur: 4 };
const percer = (pts: Point[], t: Partial<Trou>): ReturnType<typeof trousEnTravers> => trousEnTravers([{ pts, trous: [{ ax: 'x', d: 0, y: 1, w: 1, h: 2, ...t }], cotes: construireMurs([pts], [], null).E.map((e, i) => ({ e, i })) }], H);
const MURET: Point[] = [[0, 0], [0, 6], [1, 6], [1, 0]], EN_U: Point[] = [[0, 0], [0, 6], [1, 6], [1, 1], [3, 1], [3, 6], [4, 6], [4, 0]];

describe('trous en travers', () => {
  it('perce les deux faces et les relie par un tunnel', () => {
    const { faces, tunnels } = percer(MURET, {});
    expect(Object.values(faces).map((L) => L.length)).toEqual([1, 1]);
    expect(tunnels).toEqual([{ x: true, pos: 3, y: 1, hh: 2, w: 1, p0: 0, p1: 1, i: 0 }]);
  });
  it('fait deux tunnels dans une forme en U', () => {
    expect(percer(EN_U, {}).tunnels.map((t) => [t.p0, t.p1])).toEqual([[0, 1], [3, 4]]);
  });
  it('reste entre la plinthe et le haut du mur, à 20 cm des coins', () => {
    const [haut] = percer(MURET, { y: 0, h: 9 }).tunnels;
    expect(haut?.y).toBeCloseTo(0.12, 9);
    expect(haut?.hh).toBeCloseTo(3.78, 9);
    expect(percer(MURET, { d: 2.4 }).tunnels).toEqual([]);
    expect(percer(MURET, { h: 0.01 }).faces).toEqual({});
  });
});
