import { expect, it } from 'vitest';
import { ImagesAPart, references, remettreImages } from './images-a-part.ts';

const image = (c: string): string => `data:image/png;base64,${c.repeat(3000)}`, expo = { S: { title: 'Essai « \u0001 »' }, works: [{ img: image('A') }, { img: image('A') }, { img: image('B') }] };
it('chaque image n’est gardée qu’une fois, et l’exposition revient exactement', () => {
  const I = new ImagesAPart('s-'), t = I.alleger(expo);
  expect([t.length < 300, I.nombre, [...references(t)]]).toEqual([true, 2, ['s-1', 's-2']]);
  expect(I.remettre(t)).toEqual({ j: expo, perdues: 0 });
  expect(I.alleger(structuredClone(expo))).toBe(t);
  expect(remettreImages(t, (id) => I.de(t).get(id)).j).toEqual(expo);
});
it('une image que plus aucun texte ne montre est oubliée, puis renumérotée si elle revient', () => {
  const I = new ImagesAPart(), a = I.alleger(expo), b = I.alleger({ works: [{ img: image('B') }] });
  I.garder([b, null]);
  expect([I.nombre, I.remettre(a).perdues, I.remettre(b).perdues]).toEqual([1, 2, 0]);
  const c = I.alleger(expo);
  expect([c === a, I.remettre(c).j]).toEqual([false, expo]);
});
it('texte abîmé : refusé, pas une exposition vide', () => { expect(() => remettreImages('{"S":', () => '')).toThrow(); });
