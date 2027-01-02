import { expect, it } from 'vitest';
import { Journal, nommerAction, type Etape } from './journal.ts';

const etape = (s: string): Etape => ({ s, cl: '', l: s, t: '10:00', im: '' });
const avec = (maxi: number, ...etats: string[]): Journal => { const j = new Journal(maxi); for (const s of etats) j.ajouter(etape(s)); return j; };
const vus = (j: Journal): string[] => j.L.map((e) => e.s);

it('une action après « Annuler » efface ce qui était annulé', () => {
  const j = avec(50, 'a', 'b', 'c');
  j.cur = 0;
  j.ajouter(etape('d'));
  expect([vus(j), j.cur, j.courant?.s]).toEqual([['a', 'd'], 1, 'd']);
});
it('les plus anciens partent, les instantanés restent', () => {
  const j = avec(3, 'a');
  j.garder('vignette');
  for (const s of ['b', 'c', 'd']) j.ajouter(etape(s));
  expect([vus(j), j.cur]).toEqual([['b', 'c', 'd'], 2]);
  expect(j.snaps).toEqual([{ ...etape('a'), l: 'Instantané 1', im: 'vignette' }]);
  j.recommencer(etape('e'));
  expect([vus(j), j.snaps.length]).toEqual([['e'], 1]);
  j.vider();
  expect([vus(j), j.cur, j.snaps, j.courant]).toEqual([[], -1, [], undefined]);
});
it('couper : l’état et les suivants sont oubliés', () => {
  const j = avec(9, 'a', 'b', 'c');
  j.couper(1);
  expect([vus(j), j.cur]).toEqual([['a'], 0]);
});
it('une image n’est gardée qu’une fois, et seulement tant qu’un état la montre', () => {
  const image = `data:image/png;base64,${'A'.repeat(3000)}`, j = new Journal(2), t = JSON.stringify({ u: image, v: image });
  const range = j.ranger(t);
  expect([range.length < 100, j.deplier(range) === t, j.images()]).toEqual([true, true, 1]);
  j.ajouter(etape(range));
  j.ajouter(etape('b'));
  expect(j.images()).toBe(1);
  j.ajouter(etape('c'));
  expect(j.images()).toBe(0);
  expect(j.ranger('data:petite')).toBe('data:petite');
});
it('noms des actions', () => {
  const p = (r: number, d = 0): string => JSON.stringify({ r: Array.from({ length: r }, () => 1), d }), e = (o: object): string => JSON.stringify({ p: p(1), w: [], b: [], h: 3, ...o });
  expect(nommerAction(e({}), e({ h: 2.8 }), null)).toBe('Hauteur des murs : 2,8 m');
  expect([nommerAction(e({}), e({ p: p(2) }), null), nommerAction(e({}), e({ p: p(0) }), null), nommerAction(e({}), e({ p: p(1, 2) }), null), nommerAction(e({}), e({ p: p(2) }), 'Pivoter')]).toEqual(['Nouvelle forme', 'Supprimer', 'Ouverture', 'Pivoter']);
  expect([nommerAction(e({}), e({ w: [{ a: 1 }] }), null), nommerAction(e({ w: [{ a: 1, w: 1 }] }), e({ w: [{ a: 2, w: 1 }] }), null)]).toEqual(['Ajouter une fenêtre', 'Déplacer la fenêtre']);
  expect([nommerAction(e({}), e({ b: [{ x: 1 }] }), null), nommerAction(e({ b: [{ x: 1 }] }), e({ b: [] }), 'Supprimer : banc')]).toEqual(['Ajouter : cube', 'Supprimer : banc']);
});
