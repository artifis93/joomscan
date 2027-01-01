import * as Babylon from 'babylonjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { creerReserve, poserOmbre, type OmbrePeinte } from '../lighting/shadow-planes.ts';
import { creerMiroirDuSol, creerMiroirsDesVitres, opaciteVitre } from '../reflections/miroirs.ts';
import { hasard } from './bruit.ts';
import { suivreProfils } from './profils.ts';
import { creerVerres } from './verres.ts';

let moteur: Babylon.NullEngine, scene: BABYLON.Scene;
beforeEach(() => {
  vi.stubGlobal('BABYLON', Babylon);
  moteur = new Babylon.NullEngine();
  scene = new BABYLON.Scene(moteur as unknown as BABYLON.AbstractEngine);
});
afterEach(() => {
  moteur.dispose();
  vi.unstubAllGlobals();
});
const matiere = (rugosite: number, metal: number): BABYLON.PBRMaterial => {
  const m = new BABYLON.PBRMaterial('m', scene);
  m.roughness = rugosite;
  m.metallic = metal;
  return m;
};

describe('profils de « Réalisme renforcé »', () => {
  it('métal et surfaces lisses reflètent davantage, le bois et le sol non ; décochée, tout revient', () => {
    let on = true;
    const metal = matiere(0.3, 1), lisse = matiere(0.2, 0), bois = matiere(0.7, 0), sol = matiere(0.2, 0), p = suivreProfils(scene, sol, () => on);
    p.revoir();
    expect([metal, lisse, bois, sol].map((m) => p.a(m))).toEqual([true, true, false, false]);
    expect(metal.roughness).toBeCloseTo(0.255);
    on = false;
    p.revoir();
    expect([metal.roughness, metal.environmentIntensity, lisse.roughness]).toEqual([0.3, 1, 0.2]);
  });
  it('garde une valeur changée par l’utilisateur', () => {
    let on = true;
    const m = matiere(0.3, 1), p = suivreProfils(scene, matiere(1, 0), () => on);
    p.revoir();
    m.roughness = 0.9;
    on = false;
    p.revoir();
    expect(m.roughness).toBe(0.9);
  });
});

describe('reflets', () => {
  const reglage = { photo: true, renforce: false, niveau: 'high', brillance: 0.5 } as const;
  it('le miroir du sol n’existe que s’il se voit, et se libère', () => {
    const sol = matiere(0.4, 0), m = creerMiroirDuSol(scene, sol, () => null);
    m.regler(reglage);
    expect(sol.reflectionTexture).toBe(m.texture);
    expect(m.texture).not.toBeNull();
    for (const r of [{ ...reglage, photo: false }, { ...reglage, niveau: 'low' as const }, { ...reglage, brillance: 0.02 }]) {
      m.regler(reglage);
      m.regler(r);
      expect([m.texture, sol.reflectionTexture, sol.environmentIntensity]).toEqual([null, null, 0]);
    }
  });
  it('vitres : même mur, même image ; trois miroirs au plus ; libérés', () => {
    const M = creerMiroirsDesVitres(scene), blanc = new BABYLON.Color3(1, 1, 1), avant = scene.textures.length,
      vitre = (z: number, x = 0) => ({ clarte: 0.8, transparence: 0.9, point: new BABYLON.Vector3(x, 1, z), dehors: new BABYLON.Vector3(0, 0, 1) });
    expect(M.prendre(vitre(4, 2), 'high', blanc)).toBe(M.prendre(vitre(4, -2), 'high', blanc));
    M.prendre(vitre(5), 'high', blanc);
    M.prendre(vitre(6), 'high', blanc);
    expect(M.prendre(vitre(7), 'high', blanc)).toBeNull();
    M.liberer();
    expect(scene.textures).toHaveLength(avant);
  });
  it('une vitre très transparente n’a presque plus de voile, mais garde son reflet', () => {
    expect(opaciteVitre(1, 0.9).voile).toBeLessThan(0.01);
    expect(opaciteVitre(1, 0.9).face).toBeGreaterThan(0.38);
  });
  it('verres : matières partagées entre vitres presque pareilles, sans miroir au niveau économique', () => {
    const v = creerVerres(scene, () => undefined), vitre = { clarte: 0.8, transparence: 0.5, point: new BABYLON.Vector3(), dehors: new BABYLON.Vector3(0, 0, 1) };
    expect(v.voilee(0.8)).toBe(v.voilee(0.81));
    expect(v.claire(vitre, 'low')).toBe(v.claire({ ...vitre, transparence: 0.51 }, null));
    expect(v.claire(vitre, 'high')).not.toBe(v.claire(vitre, 'low'));
    expect(v.partagees()).toHaveLength(2);
  });
});

describe('ombres peintes', () => {
  const peinte = (): OmbrePeinte => ({ mat: new BABYLON.StandardMaterial('o', scene), l: 2, p: 1, cx: 0.1, cz: 0 });
  it('calculées une fois, par lots, et libérées quand elles ne servent plus', () => {
    let n = 0;
    const r = creerReserve(() => n), faire = vi.fn(peinte);
    r.commencer(false);
    for (const k of ['a', 'b', 'c', 'd']) r.prendre(k, faire);
    n = 200;
    expect(r.prendre('e', faire)).toBeUndefined();
    expect(r.finir(true)).toBe(true);
    r.commencer(true);
    for (const k of ['a', 'e']) expect(r.prendre(k, faire)).toBeTruthy();
    expect(r.finir(true)).toBe(false);
    expect([r.images?.size, faire.mock.calls.length, scene.materials.length]).toEqual([2, 5, 2]);
    r.commencer(false);
    r.finir(false);
    expect([r.images, scene.materials.length]).toEqual([null, 0]);
  });
  it('posée puis retirée : le plan retrouve sa matière, sa taille et sa place', () => {
    const m = BABYLON.MeshBuilder.CreateGround('cs', { width: 1, height: 1 }, scene), o = peinte();
    poserOmbre(m, o, 1, 1);
    expect([m.material, m.scaling.x]).toEqual([o.mat, 2]);
    poserOmbre(m);
    expect([m.material, m.scaling.x]).toEqual([null, 1]);
  });
});

it('hasard : toujours la même suite pour une même graine', () => {
  const a = hasard(7), b = hasard(7);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
});
