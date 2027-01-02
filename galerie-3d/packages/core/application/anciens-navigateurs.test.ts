import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { completerNavigateur } from './anciens-navigateurs.ts';

it('ajoute ce qui manque, avec les mêmes résultats que les fonctions d’origine', () => {
  const page: { structuredClone?: (o: unknown) => unknown } = {}, objets: { hasOwn?: (o: object, c: string) => boolean } = {};
  const listes: { at?: (i: number) => unknown; findLastIndex?: (f: (v: number) => boolean) => number } = {};
  const dessin: { roundRect?: unknown } = {};
  completerNavigateur(page, objets, listes, dessin);
  const fiche = { a: [1, { b: 2 }] }, copie = page.structuredClone?.(fiche);
  expect(copie).toEqual(fiche);
  expect(copie).not.toBe(fiche);
  for (const i of [-4, -3, -1, 0, 1.7, 2, 3, NaN]) expect(listes.at?.call([1, 2, 3], i)).toBe([1, 2, 3].at(i));
  expect([1, 5, 2].map((n) => listes.findLastIndex?.call([1, 2, 1], (v) => v === n))).toEqual([2, -1, 1]);
  expect([objets.hasOwn?.({ a: 1 }, 'a'), objets.hasOwn?.({ a: 1 }, 'toString')]).toEqual([true, false]);
  expect(typeof dessin.roundRect).toBe('function');
});
it('ne remplace jamais une fonction du navigateur', () => {
  const origine = vi.fn(), page = { structuredClone: origine }, objets = { hasOwn: origine }, listes = { at: origine, findLastIndex: origine }, dessin = { roundRect: origine };
  completerNavigateur(page, objets, listes, dessin);
  expect([page.structuredClone, objets.hasOwn, listes.at, listes.findLastIndex, dessin.roundRect]).toEqual(Array(5).fill(origine));
});
it('est appelé avant tout le reste du nouveau code', () => {
  const premier = /^(?:import|export)[^\n]*/m.exec(readFileSync(new URL('../../../apps/web/modules.ts', import.meta.url), 'utf8'));
  expect(premier?.[0]).toBe("import '../../packages/core/application/anciens-navigateurs.ts';");
});
