import * as Babylon from 'babylonjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { creerCamera } from '../camera/camera.ts';
import { couleurDuCiel, creerCiel, creerSolExterieur } from '../scene/decor.ts';
import { creerBoucle, suivreInterruptions } from './boucle.ts';
import { creerScene } from './moteur.ts';
import { creerFiltreTactile, facteurSuivant } from './nettete.ts';

/* moteur sans écran, fourni par Babylon.js : vraies caméras, vrais objets, aucune image */
let moteur: Babylon.NullEngine, scene: BABYLON.Scene;
beforeEach(() => {
  vi.stubGlobal('BABYLON', Babylon);
  vi.stubGlobal('addEventListener', vi.fn());
  moteur = new Babylon.NullEngine();
  scene = creerScene(moteur as unknown as BABYLON.AbstractEngine);
});
afterEach(() => {
  moteur.dispose();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('scène et caméra', () => {
  it('la caméra est à hauteur des yeux, arrêtée par les murs, sans pesanteur', () => {
    const c = creerCamera(scene, {} as HTMLCanvasElement);
    expect(c.position.y).toBeCloseTo(1.7);
    expect([c.checkCollisions, c.applyGravity, c.minZ]).toEqual([true, false, 0.15]);
    expect([c.keysUp, c.keysLeft]).toEqual([[90, 87, 38], [65, 37]]);
  });
});

describe('décor extérieur', () => {
  it('sol 1 cm sous la salle, qui reçoit les ombres sans se laisser choisir', () => {
    const s = creerSolExterieur(scene, new BABYLON.StandardMaterial('m', scene));
    expect(s.getTotalVertices()).toBe(20);
    expect(s.getIndices()).toHaveLength(102);
    expect(s.getBoundingInfo().boundingBox.maximum.y).toBeCloseTo(-0.01);
    expect([s.isPickable, s.receiveShadows]).toEqual([false, true]);
  });
  it('ciel blanc à l’horizon, gris clair en haut, sans saut entre deux teintes', () => {
    expect(couleurDuCiel(0)).toEqual([1, 1, 1]);
    expect(couleurDuCiel(90)[0]).toBeCloseTo(190 / 255);
    for (let d = 0; d < 90; d++) expect(Math.abs(couleurDuCiel(d + 1)[0] - couleurDuCiel(d)[0])).toBeLessThan(0.01);
    expect(creerCiel(scene).infiniteDistance).toBe(true);
  });
});

describe('boucle d’affichage', () => {
  const banc = () => {
    let n = 1000, marche = false;
    const images = vi.fn(), rythme = vi.fn(), camera = creerCamera(scene, {} as HTMLCanvasElement);
    scene.render = images;
    const b = creerBoucle({ moteur: moteur as unknown as BABYLON.AbstractEngine, scene, enMouvement: () => marche, rythme, horloge: () => n });
    /* une image toutes les 50 ms pendant ms */
    const passer = (ms: number): number => {
      const avant = images.mock.calls.length;
      for (const fin = n + ms; n < fin; n += 50) b.dessiner();
      return images.mock.calls.length - avant;
    };
    return { b, passer, camera, rythme, marcher: (v: boolean) => { marche = v; } };
  };
  it('dessine tout pendant 2 s, puis 4 images par seconde', () => {
    const { b, passer, rythme } = banc();
    expect(passer(2000)).toBe(40);
    expect(b.auRepos()).toBe(false);
    passer(1000);
    expect(passer(2000)).toBe(8);
    expect(b.auRepos()).toBe(true);
    expect(rythme).toHaveBeenLastCalledWith(true);
  });
  it('reprend dès que la caméra bouge, et reste au rythme normal pendant une marche', () => {
    const { passer, camera, marcher } = banc();
    passer(4000);
    camera.position.x += 0.1;
    expect(passer(1000)).toBe(20);
    marcher(true);
    expect(passer(5000)).toBe(100);
  });
});

describe('carte graphique interrompue', () => {
  it('prévient, puis insiste après 10 s seulement si rien n’est revenu', () => {
    vi.useFakeTimers();
    const e = { perdue: vi.fn(), longue: vi.fn(), revenue: vi.fn() }, m = moteur as unknown as BABYLON.AbstractEngine;
    suivreInterruptions(m, e);
    m.onContextLostObservable.notifyObservers(m);
    m.onContextRestoredObservable.notifyObservers(m);
    vi.advanceTimersByTime(20_000);
    expect([e.perdue, e.longue, e.revenue].map((f) => f.mock.calls.length)).toEqual([1, 0, 1]);
    m.onContextLostObservable.notifyObservers(m);
    vi.advanceTimersByTime(20_000);
    expect(e.longue).toHaveBeenCalledOnce();
  });
});

describe('finesse de l’image', () => {
  it('baisse quand l’affichage est lent, remonte quand il est rapide, jamais au-delà des limites', () => {
    expect(facteurSuivant(1, 20)).toBeCloseTo(1.2);
    expect(facteurSuivant(1.6, 20)).toBe(1.6);
    expect(facteurSuivant(1.2, 60)).toBeCloseTo(1.1);
    expect(facteurSuivant(1, 60)).toBe(1);
    expect(facteurSuivant(1.2, 40)).toBe(1.2);
  });
  it('sur un écran tactile, attend une baisse puis une hausse durables', () => {
    const f = creerFiltreTactile(1, 0);
    expect([f(1.2, 6000), f(1.2, 7000), f(1.2, 8000)]).toEqual([false, false, true]);
    const hausse = Array.from({ length: 16 }, (_, i) => f(1, 9000 + i * 1000));
    expect(hausse.indexOf(true)).toBe(14);
    expect(f(1, 30_000)).toBe(false);
  });
});
