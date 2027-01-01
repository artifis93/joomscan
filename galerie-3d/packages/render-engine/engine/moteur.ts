/* Création du moteur 3D et de sa scène. Babylon.js est écrit dans la page avant ce code : ici, seuls ses types viennent du paquet officiel
   (babylonjs, même version), rien n'en est recopié. */

export interface Moteur3D {
  readonly moteur: BABYLON.Engine;
  readonly scene: BABYLON.Scene;
  /** échelle d'affichage normale : un point calculé par point de l'écran, deux fois la définition de base au plus */
  readonly echelle: number;
}

/** brume blanche : distances, en mètres, où elle commence et où elle est pleine */
const BRUME = { debut: 12, fin: 50 } as const;
const DENSITE_MAX = 2;

export function creerMoteur(toile: HTMLCanvasElement, densite: number): Moteur3D {
  const moteur = new BABYLON.Engine(toile, true, { antialias: true }, false);
  const echelle = 1 / Math.min(densite || 1, DENSITE_MAX);
  moteur.setHardwareScalingLevel(echelle);
  return { moteur, scene: creerScene(moteur), echelle };
}

export function creerScene(moteur: BABYLON.AbstractEngine): BABYLON.Scene {
  const scene = new BABYLON.Scene(moteur);
  scene.clearColor = new BABYLON.Color4(1, 1, 1, 1);
  scene.fogMode = BABYLON.Scene.FOGMODE_LINEAR;
  scene.fogColor = new BABYLON.Color3(1, 1, 1);
  scene.fogStart = BRUME.debut;
  scene.fogEnd = BRUME.fin;
  scene.collisionsEnabled = true;
  return scene;
}
