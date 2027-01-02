import { afterEach, expect, it, vi } from 'vitest';
import { champATraduire, enPaquets, muralATraduire, traducteurClaude, traducteurNavigateur, traduireTextes, type Texte, type TexteMural } from './traduction.ts';

const texte = (fr: string): Texte => ({ fr, poser: vi.fn() });
afterEach(() => { vi.useRealTimers(); });

it('un champ est traduit s’il n’a pas d’anglais, ou si son français a changé', () => {
  const o: Record<string, unknown> = {};
  champATraduire(o, 'descEn', 'Bonjour')[0]?.poser('Hello');
  expect(o).toEqual({ descEn: 'Hello', trad: { descEn: 'Bonjour' } });
  expect(champATraduire(o, 'descEn', 'Bonjour')).toEqual([]);
  expect(champATraduire(o, 'descEn', 'Bonsoir')).toHaveLength(1);
  expect(champATraduire({ descEn: 'écrit par l’auteur' }, 'descEn', 'Bonsoir')).toEqual([]);
  expect(champATraduire({ descEn: 'ancien' }, 'descEn', 'Bonsoir', { perime: true })).toHaveLength(1);
  expect([undefined, null, '  ', 3].flatMap((v) => champATraduire({}, 'x', v))).toEqual([]);
  champATraduire(o, 'introEn', '<p>Un</p>', { nettoyer: (h) => h.replace('<i>', '') })[0]?.poser('<i><p>One</p>');
  expect([o['introEn'], o['trad']]).toEqual(['<p>One</p>', { descEn: 'Bonjour', introEn: '<p>Un</p>' }]);
});
it('texte mural : posé quand toutes ses lignes sont revenues, lignes vides gardées', () => {
  const t: TexteMural = {}, L = muralATraduire(t, ['Un', '', 'Deux']);
  expect(L.map((x) => x.fr)).toEqual(['Un', 'Deux']);
  L[1]?.poser('Two');
  expect(t).toEqual({});
  L[0]?.poser('One');
  expect(t).toEqual({ linesEn: ['One', '', 'Two'], trad: 'Un\n\nDeux' });
  expect(muralATraduire(t, ['Un', '', 'Deux'])).toEqual([]);
  expect(muralATraduire({}, ['', ' '])).toEqual([]);
});
it('paquets : rien n’est perdu, un texte trop long est seul', () => {
  const L = [30, 30, 30, 200, 10].map((n) => texte('x'.repeat(n)));
  expect(enPaquets(L, 100).map((p) => p.map((x) => x.fr.length))).toEqual([[30, 30, 30], [200], [10]]);
  expect(enPaquets([])).toEqual([]);
});
it('une panne en route garde ce qui est fait et le dit', async () => {
  const L = [texte('a'.repeat(7000)), texte('b'.repeat(7000))];
  let n = 0;
  const r = await traduireTextes(L, (lot) => (n++ ? Promise.reject(new Error('coupé')) : Promise.resolve(lot.map(() => 'en'))));
  expect(r.faits).toBe(1);
  expect(r.erreur).toBeInstanceOf(Error);
  expect(L[0]?.poser).toHaveBeenCalledWith('en');
  expect(L[1]?.poser).not.toHaveBeenCalled();
});
it('Claude : une réponse incomplète est refusée', async () => {
  const L = [texte('Un'), texte('Deux')];
  expect(await traducteurClaude(() => Promise.resolve(['One', 'Two']))(L)).toEqual(['One', 'Two']);
  for (const r of [['One'], ['One', 2], 'One', null]) await expect(traducteurClaude(() => Promise.resolve(r))(L)).rejects.toThrow('incomplète');
});
it('navigateur : indisponible ou muet, on publie sans attendre', async () => {
  const signaler = vi.fn(), create = (): Promise<{ translate: (t: string) => Promise<string> }> => Promise.resolve({ translate: (t) => Promise.resolve(t.toUpperCase()) });
  expect(await traducteurNavigateur({ availability: () => Promise.resolve('unavailable'), create }, signaler)).toBeNull();
  const t = await traducteurNavigateur({ availability: () => Promise.resolve('available'), create }, signaler);
  expect(await t?.([texte('un')])).toEqual(['UN']);
  vi.useFakeTimers();
  const muet = traducteurNavigateur({ availability: () => new Promise(() => { /* ne répond jamais */ }), create }, signaler);
  await vi.advanceTimersByTimeAsync(8000);
  expect(await muet).toBeNull();
  expect(signaler).toHaveBeenCalledTimes(1);
});
