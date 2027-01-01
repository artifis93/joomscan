/* Reflets des chromes, verres et cuirs quand l'image de reflets de la page n'a pas pu servir : la salle elle-même, prise en photo une fois. */

export interface SondeDeSalle {
  readonly sonde: BABYLON.ReflectionProbe | null;
  /** reprend la photo depuis ce point. Sans effet si une autre image de reflets est en place */
  prendre(centre: BABYLON.Vector3): void;
}
/** garder : objets qui se voient dans ces reflets (murs, sol, toit) */
export function creerSonde(scene: BABYLON.Scene, garder: (m: BABYLON.AbstractMesh) => boolean): SondeDeSalle {
  let sonde: BABYLON.ReflectionProbe | null = null;
  /* lumière linéaire, comme la scène : lue autrement, la salle se reflétait bien plus sombre qu'elle n'est */
  const cube = (nom: string): BABYLON.ReflectionProbe => new BABYLON.ReflectionProbe(nom, 128, scene, true, true, true);
  const creer = (): BABYLON.ReflectionProbe => {
    const s = cube('rzp'), t = s.cubeTexture;
    s.refreshRate = BABYLON.RenderTargetTexture.REFRESHRATE_RENDER_ONCE;
    t.renderList = null;
    t.renderListPredicate = (m) => m.isEnabled() && m.isVisible && garder(m);
    scene.environmentTexture = t;
    scene.environmentIntensity = 0.6;
    /* pendant la prise de vue, les matières lisent une image vide : une texture ne peut pas être lue et dessinée à la fois, les murs manquaient dans
       les reflets */
    const vide = cube('rzv').cubeTexture;
    vide.refreshRate = 0;
    vide.renderList = [];
    let avant: BABYLON.Nullable<BABYLON.BaseTexture> = null;
    t.onBeforeBindObservable.add(() => {
      avant = scene.environmentTexture;
      if (avant === t) scene.environmentTexture = vide;
    });
    t.onAfterUnbindObservable.add(() => { scene.environmentTexture = avant; });
    return s;
  };
  return {
    get sonde() { return sonde; },
    prendre(centre) {
      if (scene.environmentTexture && !sonde) return;
      sonde ??= creer();
      sonde.position.copyFrom(centre);
      sonde.cubeTexture.resetRefreshCounter();
    },
  };
}
