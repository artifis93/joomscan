/* Boucle d'affichage. À l'arrêt complet (rien touché depuis 2 s, caméra immobile, aucune animation, aucune vidéo en lecture), la scène est dessinée
   4 fois par seconde au lieu de 60 : l'image ne change pas, la carte graphique se repose. Le moindre geste remet le rythme normal ; un changement sans
   geste (minuterie, chargement d'image) apparaît au plus tard 1/4 s après. */

/** tout est immobile depuis ce temps, en millisecondes : repos */
const CALME = 2000;
/** temps entre deux images au repos */
const PAS_REPOS = 250;
const GESTES = ['pointerdown', 'pointerup', 'pointermove', 'keydown', 'keyup', 'input', 'change', 'click', 'wheel', 'touchstart', 'touchmove', 'touchend', 'resize', 'focus',
  'visibilitychange', 'dragover', 'drop'] as const;

export interface Boucle {
  /** dessine l'image, ou la saute au repos : à donner au moteur */
  readonly dessiner: () => void;
  /** vrai si la dernière image a été dessinée au repos il y a moins de 2 s */
  readonly auRepos: () => boolean;
  /** date de la dernière image au repos (0 : jamais) */
  readonly dernierRepos: number;
}

export interface Suivi {
  readonly moteur: BABYLON.AbstractEngine;
  readonly scene: BABYLON.Scene;
  /** quelque chose bouge sans geste : visiteur en marche, vidéo en lecture */
  readonly enMouvement: () => boolean;
  /** le rendu passe au repos ou en sort : appelé avant chaque image */
  readonly rythme: (repos: boolean) => void;
  readonly horloge?: () => number;
}

/** ce qui doit rester pareil d'une image à l'autre pour parler de repos : caméra, taille de l'image, contenu de la scène */
function empreinte(moteur: BABYLON.AbstractEngine, scene: BABYLON.Scene, camera: BABYLON.Camera): string {
  const p = camera.position, r = camera instanceof BABYLON.TargetCamera ? camera.rotation : null, o = camera instanceof BABYLON.ArcRotateCamera ? camera : null;
  return [p.x, p.y, p.z, r?.x ?? 0, r?.y ?? 0, camera.fov, o?.alpha ?? 0, o?.beta ?? 0, o?.radius ?? 0, moteur.getRenderWidth(), moteur.getRenderHeight(),
    scene.meshes.length, scene.materials.length, scene.lights.length, scene.textures.length].map((v) => Math.round(v * 1e4)).join();
}

export function creerBoucle({ moteur, scene, enMouvement, rythme, horloge = () => performance.now() }: Suivi): Boucle {
  let calme = horloge(), derniere = 0, vue = '', repose = 0;
  const geste = (): void => { calme = horloge(); };
  GESTES.forEach((g) => { addEventListener(g, geste, true); });
  const immobile = (n: number): boolean => {
    const c = scene.activeCamera;
    if (c) {
      const k = empreinte(moteur, scene, c);
      if (k !== vue) {
        vue = k;
        calme = n;
      }
    }
    return n - calme >= CALME && !scene.animatables.length && !enMouvement();
  };
  return {
    dessiner() {
      const n = horloge(), r = immobile(n);
      rythme(r);
      if (r) {
        repose = n;
        if (n - derniere < PAS_REPOS) return;
      }
      derniere = n;
      scene.render();
    },
    auRepos: () => horloge() - repose < CALME,
    get dernierRepos() { return repose; },
  };
}

/** Carte graphique interrompue par le système (veille, trop d'onglets, pilote) : Babylon refait tout au retour ; il faut seulement le dire.
    perdue : tout de suite ; longue : rien n'est revenu après 10 s ; revenue : l'affichage est là */
export function suivreInterruptions(moteur: BABYLON.AbstractEngine, { perdue, longue, revenue }: Readonly<Record<'perdue' | 'longue' | 'revenue', () => void>>): void {
  let attente: ReturnType<typeof setTimeout> | undefined;
  moteur.onContextLostObservable.add(() => {
    clearTimeout(attente);
    perdue();
    attente = setTimeout(longue, 10_000);
  });
  moteur.onContextRestoredObservable.add(() => {
    clearTimeout(attente);
    revenue();
  });
}
