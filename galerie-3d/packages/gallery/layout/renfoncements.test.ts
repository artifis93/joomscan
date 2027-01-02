import { expect, it } from 'vitest';
import { aire, type Point } from '../../core/index.ts';
import { coteProche, type Cote } from './murs-plan.ts';
import { apercuRenfoncement, changerRenfoncement, creerRenfoncement, oterRenfoncement, renfoncementDuCote, renfoncementEn, versDehors } from './renfoncements.ts';

const SALLE: Point[] = [[-5, -3], [5, -3], [5, 3], [-5, 3]], ALCOVE = { w: 2, d: 0.6, s: 1 };
const bas = (x: number): Cote => { const c = coteProche(SALLE, x, -2.9); if (!c) throw new Error('côté absent'); return c; };
const creer = (r = ALCOVE, x = 0): Point[] => { const P = creerRenfoncement(SALLE, bas(x), r, bas(x).t); if (typeof P === 'string') throw new Error(P); return P; };
const aireDe = (P: Point[]): number => Math.abs(aire(P));

it('alcôve : la pièce gagne sa surface ; avancée : elle la perd', () => {
  expect(aireDe(creer())).toBeCloseTo(61.2, 9);
  expect(aireDe(creer({ ...ALCOVE, s: -1 }))).toBeCloseTo(58.8, 9);
  expect(versDehors(SALLE, [-5, -3], [1, 0], 10)[1]).toBe(-1);
});
it('reconnu par chacun de ses pans, pas par les autres murs', () => {
  const P = creer(), R = renfoncementEn(P, 1);
  expect(R).toMatchObject({ k0: 1, W: 2, L: 10, n: 8 });
  expect(R?.D).toBeCloseTo(0.6, 9);
  expect(P.map((_, k) => renfoncementDuCote(P, k)?.k0)).toEqual([undefined, 1, 1, 1, undefined, undefined, undefined, undefined]);
  expect(renfoncementEn(SALLE, 0)).toBeNull();
});
it('mur trop court, ou pas de place devant : refusé', () => {
  const petite: Point[] = [[0, 0], [0.6, 0], [0.6, 3], [0, 3]], c = coteProche(petite, 0.3, 0.1);
  expect(c && creerRenfoncement(petite, c, ALCOVE, c.t)).toBe('court');
  expect(c && apercuRenfoncement(petite, c, ALCOVE, c.t)).toBeNull();
  const couloir: Point[] = [[-5, 0], [5, 0], [5, 0.55], [-5, 0.55]], k = coteProche(couloir, 0, 0);
  expect(k && creerRenfoncement(couloir, k, { ...ALCOVE, s: -1 }, k.t)).toBe('serre');
});
it('changer : reste dans son mur ; trop profond : ramené à 50 cm du mur d’en face', () => {
  const P = creer({ ...ALCOVE, s: -1 }), R = renfoncementEn(P, 1);
  if (!R) throw new Error('renfoncement absent');
  const bout = changerRenfoncement(P, R, { c: 99 }), profond = changerRenfoncement(P, R, { d: 6 }), retourne = changerRenfoncement(P, R, { flip: true });
  expect(bout?.P[4]?.[0]).toBeCloseTo(4.8, 9);
  expect(profond?.limite).toBe(5.5);
  expect(aireDe(retourne?.P ?? [])).toBeCloseTo(61.2, 9);
});
it('ôter : le mur redevient droit et chaque côté reprend son numéro', () => {
  const P = creer(), R = renfoncementEn(P, 1);
  if (!R) throw new Error('renfoncement absent');
  const { P: Q, nouveau } = oterRenfoncement(P, R);
  expect(Q).toEqual(SALLE);
  expect(P.map((_, j) => nouveau(j))).toEqual([0, 0, 0, 0, 0, 1, 2, 3]);
});
