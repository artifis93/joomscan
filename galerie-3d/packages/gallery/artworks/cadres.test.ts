import { expect, test } from 'vitest';
import { formeCadre, MODELES, modeleCadre, vignetteCadre } from './cadres.ts';

test('20 modèles, autant de modernes que d’anciens, chacun avec sa clé', () => {
  expect(MODELES.length).toBe(20);
  expect(MODELES.filter((m) => m.famille === 'Modernes').length).toBe(10);
  expect(new Set(MODELES.map((m) => m.cle)).size).toBe(20);
  expect(modeleCadre('louis15')?.nom).toContain('Louis XV');
  expect([modeleCadre('inconnu'), modeleCadre(undefined), modeleCadre('constructor')]).toEqual([undefined, undefined, undefined]);
});
test('moulure fermée : chaque morceau commence où finit le précédent, de la toile au mur', () => {
  for (const m of MODELES) {
    m.profil.forEach((q, i) => {
      const avant = m.profil[i - 1]?.at(-1);
      if (avant) expect(q[0], m.cle).toEqual([expect.closeTo(avant[0], 6), expect.closeTo(avant[1], 6)]);
    });
    expect(m.profil[0]?.[0]?.[0], m.cle).toBe(0);
    expect(m.profil.at(-1)?.at(-1), m.cle).toEqual([1, 0]);
  }
});
test('forme : tient dans le cadre, touche le mur, normales vers le visiteur ou les côtés, triangles limités', () => {
  for (const m of MODELES) {
    const f = m.f / 100, t = m.t / 100, F = formeCadre(m, 0.6, 0.8, f, t, 1, 0.5, 8000), P = F.positions, N = F.normales;
    expect([...P, ...N, ...F.couleurs].every(Number.isFinite), m.cle).toBe(true);
    expect(F.indices.length / 3, m.cle).toBeLessThan(11000);
    let x = 0, y = 0, z = 0, arriere = 0;
    for (let i = 0; i < P.length; i += 3) {
      x = Math.max(x, Math.abs(P[i] ?? 0));
      y = Math.max(y, Math.abs(P[i + 1] ?? 0));
      z = Math.min(z, P[i + 2] ?? 0);
      if ((N[i + 2] ?? 0) > 0.5) arriere++;
    }
    expect(x, m.cle).toBeCloseTo(0.3 + f, 4);
    expect(y, m.cle).toBeCloseTo(0.4 + f, 4);
    expect(-z, m.cle).toBeGreaterThan(t * 0.9);
    expect(-z, m.cle).toBeLessThan(t + f * 0.25);
    expect(arriere, m.cle).toBe(0);
  }
});
test('relief à zéro : plus d’ornement ; patine à zéro : couleur unie', () => {
  const m = modeleCadre('baroque');
  if (!m) throw new Error('modèle absent');
  const haut = (relief: number): number => Math.max(...formeCadre(m, 0.6, 0.8, 0.14, 0.08, relief, 0, 8000).positions.filter((_, i) => i % 3 === 2).map((v) => -v));
  expect(haut(1)).toBeGreaterThan(haut(0) + 0.005);
  expect(formeCadre(m, 0.6, 0.8, 0.14, 0.08, 1, 0, 8000).couleurs.every((c) => c === 1)).toBe(true);
});
test('très petit ou très grand tableau : la forme reste valable', () => {
  for (const m of MODELES) for (const [l, h] of [[0.05, 0.05], [6, 3]] as const) expect(formeCadre(m, l, h, m.f / 100, m.t / 100, 2, 1, 8000).positions.every(Number.isFinite), m.cle).toBe(true);
});
test('vignette : le tableau en bas à droite, le cadre autour', () => {
  for (const m of MODELES) {
    const v = vignetteCadre(m, 24);
    expect(v[24 * 24 - 1], m.cle).toBe(-1);
    expect(v[0], m.cle).toBeGreaterThan(0);
  }
});
