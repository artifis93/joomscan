import { expect, test } from 'vitest';
import type { Point } from '../../core/types/projet.ts';
import { couperLignes, nombreBorne, teinteOuDefaut } from './cartons.ts';
import { chemin, dureeDite, instantVideo, monterVideo, repereVideo, type Pose } from './montage.ts';

/* salle de 10 × 6 m avec une cloison au milieu, ouverte en haut */
const libre = (x: number, z: number): boolean => x > 0 && x < 10 && z > 0 && z < 6 && !(x > 4.8 && x < 5.2 && z < 4.5);
const pose = (x: number, z: number, ry: number, vise?: Point): Pose => ({ x, z, y: 1.5, ry, pitch: 0, fov: 1, vise });
const montage = monterVideo({
  gen: [{ titre: 'A', duree: 3 }], fin: [{ titre: 'B', duree: 2 }], depart: pose(2, 2, 0), libre, vitesse: 'normale',
  arrets: [{ pose: pose(3, 1, Math.PI, [3, 0]), duree: 5, id: 'a', nom: null }, { pose: pose(8, 1, Math.PI, [8, 0]), id: 'b', nom: null, duree: 700 }],
});

test('le chemin contourne la cloison sans la traverser ; droit quand rien ne gêne', () => {
  const c = chemin([2, 2], [8, 2], libre);
  expect(c.length).toBeGreaterThan(2);
  c.forEach((p, i) => {
    const a = c[i - 1] ?? p;
    for (let k = 0; k < 50; k++) expect(libre(a[0] + ((p[0] - a[0]) * k) / 50, a[1] + ((p[1] - a[1]) * k) / 50)).toBe(true);
  });
  expect(chemin([1, 5], [9, 5], libre)).toHaveLength(2);
});
test('arrivée impossible : ligne droite, sans chercher sans fin', () => {
  expect(chemin([2, 2], [20, 2], libre)).toEqual([[2, 2], [20, 2]]);
});
test('suite des plans, durées bornées, sans trou', () => {
  expect(montage.plans.map((p) => p.type)).toEqual(['carton', 'attente', 'trajet', 'arret', 'trajet', 'arret', 'carton']);
  expect([montage.plans[3]?.d, montage.plans[5]?.d]).toEqual([5, 600]);
  let t = 0;
  for (const p of montage.plans) { expect(p.t0).toBeCloseTo(t, 9); t += p.d; }
  expect(montage.duree).toBeCloseTo(t, 9);
});
test('la caméra part du premier tableau, arrive face au second et ne passe jamais dans un mur', () => {
  const trajet = montage.plans[4], d = instantVideo(montage, trajet?.t0 ?? 0)?.pose, f = instantVideo(montage, (trajet?.t0 ?? 0) + (trajet?.d ?? 0) - 1e-6)?.pose;
  expect([d?.x, d?.z, f?.x, f?.z].map((v) => Math.round((v ?? 0) * 100) / 100)).toEqual([3, 1, 8, 1]);
  expect(Math.cos(f?.ry ?? 0)).toBeCloseTo(-1, 3);
  for (let t = 0; t < montage.duree; t += 1 / 30) {
    const q = instantVideo(montage, t)?.pose;
    if (q) expect(libre(q.x, q.z)).toBe(true);
  }
});
test('après la fin : le dernier plan ; aucun plan : rien', () => {
  expect(instantVideo(montage, montage.duree + 5)?.plan.type).toBe('carton');
  expect(instantVideo({ duree: 0, plans: [] }, 0)).toBeNull();
});
test('durées écrites', () => {
  expect([repereVideo(187), dureeDite(65), dureeDite(59.7)]).toEqual(['3:07', '1 min 05 s', '1 min 00 s']);
});
test('texte coupé aux espaces ; retours à la ligne gardés ; un mot trop long reste entier', () => {
  expect(couperLignes('un deux trois\nabcdefghijkl', 7, (t) => t.length)).toEqual(['un deux', 'trois', 'abcdefghijkl']);
});
test('réglages illisibles : valeur d’origine', () => {
  expect([nombreBorne('', 0, 10, 4), nombreBorne('abc', 0, 10, 4), nombreBorne(undefined, 0, 10, 4), nombreBorne('50', 0, 10, 4)]).toEqual([4, 4, 4, 10]);
  expect([teinteOuDefaut('rouge', '#000000'), teinteOuDefaut('#AbCdEf', '#000000')]).toEqual(['#000000', '#AbCdEf']);
});
