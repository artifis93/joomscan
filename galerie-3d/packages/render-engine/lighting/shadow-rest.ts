/* Ombres figées : recalculées seulement quand un objet qui en fait, ou une lumière, a bougé, est apparu ou a disparu. Marcher, cliquer ou taper ne les
   recalcule plus. */
import { etatDesOmbres } from './shadow-manager.ts';

/** temps de calcul laissé, en millisecondes : au chargement, quand la scène change, quand un objet bouge (formes et matières finissent d'arriver) */
const DELAIS = { chargement: 6000, scene: 2500, objet: 600 } as const;

export function figerOmbres(scene: BABYLON.Scene, lumiere: BABYLON.DirectionalLight, soleil: BABYLON.ShadowGenerator, tableaux: () => readonly BABYLON.ShadowGenerator[], horloge: () => number = () => performance.now()): void {
  const actives = new WeakMap<BABYLON.RenderTargetTexture, boolean>();
  let fin = horloge() + DELAIS.chargement, contenu = '', objets = '';
  const prolonger = (ms: number): void => { fin = Math.max(fin, horloge() + ms); };
  scene.onBeforeRenderObservable.add(() => {
    const cartes = [soleil, ...tableaux()], k = [scene.meshes.length, scene.materials.length, scene.lights.length, cartes.length].join('|');
    if (k !== contenu) {
      contenu = k;
      prolonger(DELAIS.scene);
    }
    const o = etatDesOmbres(cartes.map((c) => c.getShadowMap()?.renderList ?? []),
      [...lumiere.direction.asArray(), ...lumiere.position.asArray(), lumiere.shadowFrustumSize || 0, soleil.mapSize]);
    if (o !== objets) {
      objets = o;
      prolonger(DELAIS.objet);
    }
    const calculer = horloge() < fin;
    for (const c of cartes) {
      const carte = c.getShadowMap();
      if (!carte || actives.get(carte) === calculer) continue;
      actives.set(carte, calculer);
      carte.refreshRate = calculer ? 1 : 0;
    }
  });
}
