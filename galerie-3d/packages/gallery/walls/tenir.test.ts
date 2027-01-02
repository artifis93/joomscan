import { expect, it } from 'vitest';
import { depasse, hauteurMinimale, reductionAuMur, reduireTexte, renumeroter, tenirEnLargeur } from './tenir.ts';

it('chaque mur reprend la couleur de l’ancien mur ; le sol et la porte ne changent pas', () => {
  const bleu = { c: 'bleu' }, r: Record<string, unknown> = { 0: bleu, 1: { c: 'rouge' }, f: 'sol', d: 'porte' };
  renumeroter(r, [0, 0, 1, -1], { 3: 'retrouvé' });
  expect(r).toEqual({ 0: bleu, 1: bleu, 2: { c: 'rouge' }, 3: 'retrouvé', f: 'sol', d: 'porte' });
  expect(r[0]).not.toBe(r[1]); // changer l'un ne change pas l'autre
});
it('ramené dans le mur, sans bouger ce qui tient', () => {
  expect([1, 2, 2.2, -3].map((a) => tenirEnLargeur(a, 2, 1.9))).toEqual([1, 2, 1.9, -1.9]);
  expect(tenirEnLargeur(3, 1, -0.5)).toBeCloseTo(0, 9);
  expect([depasse(1.5, 0.5, 3), depasse(0.4, 0.5, 3), depasse(2.6, 0.5, 3), depasse(0.5, 0.5, 1)]).toEqual([false, true, true, false]);
});
it('texte plus large que son mur : réduit, lettres comprises si on le demande', () => {
  expect([reductionAuMur(200, null, 4, 3), reductionAuMur(800, null, 4, 3), reductionAuMur(200, 600, 4, 3)]).toEqual([1, 0.5, 0.5]);
  const t = { w: 800, h: 100, size: 40, lines: [{ size: 30 }, {}] };
  reduireTexte(t, 0.5, false, false);
  expect(t).toEqual({ w: 400, h: 100, size: 40, lines: [{ size: 30 }, {}] });
  reduireTexte(t, 0.5, true, true);
  expect(t).toEqual({ w: 200, h: 50, size: 20, lines: [{ size: 15 }, {}] });
});
it('hauteur minimale des murs', () => {
  expect(hauteurMinimale([])).toEqual({ m: 2.4, quoi: '' });
  expect(hauteurMinimale([{ m: 3.001, quoi: 'un cube' }, { m: 2.9, quoi: 'un tableau' }])).toEqual({ m: 3.01, quoi: 'un cube' });
  expect(hauteurMinimale([{ m: 2.4, quoi: 'un texte' }]).quoi).toBe('');
});
