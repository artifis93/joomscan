/* Le visiteur : une caméra à hauteur des yeux, arrêtée par les murs et les objets. */

/** hauteur des yeux, en mètres */
const YEUX = 1.7;
/* clavier : ZQSD et flèches (Z, W et haut ; S et bas ; A et gauche ; D et droite) */
const TOUCHES = { avant: [90, 87, 38], arriere: [83, 40], gauche: [65, 37], droite: [68, 39] } as const;

export function creerCamera(scene: BABYLON.Scene, toile: HTMLCanvasElement): BABYLON.UniversalCamera {
  const c = new BABYLON.UniversalCamera('cam', new BABYLON.Vector3(0, YEUX, -2.6), scene);
  c.setTarget(new BABYLON.Vector3(0, 1.6, 4));
  c.attachControl(toile, true);
  c.checkCollisions = true;
  c.applyGravity = false;
  /* le volume de collision va du sol aux yeux ; Babylon le descend déjà de sa demi-hauteur (compté deux fois, il butait sur le bas du mur et la marche
     contre un mur faisait plonger le regard jusqu'à 30 cm du sol) */
  c.ellipsoid = new BABYLON.Vector3(0.3, 0.85, 0.3);
  c.ellipsoidOffset = new BABYLON.Vector3(0, 0, 0);
  /* plan proche reculé : profondeur trois fois plus précise, sans scintillement des pièces proches l'une de l'autre */
  c.minZ = 0.15;
  c.fov = 1;
  c.speed = 0.1;
  c.angularSensibility = 4000;
  c.inertia = 0.88;
  c.keysUp = [...TOUCHES.avant];
  c.keysDown = [...TOUCHES.arriere];
  c.keysLeft = [...TOUCHES.gauche];
  c.keysRight = [...TOUCHES.droite];
  return c;
}

/** Le visiteur s'arrête net. Babylon garde l'élan à part (movement) : remettre seulement cameraDirection à zéro le laissait continuer */
export function arreterVisiteur(c: BABYLON.UniversalCamera): void {
  c.cameraDirection.setAll(0);
  c.movement.panAccumulatedPixels.setAll(0);
  c.movement.resetPanVelocity();
}

/** Arrêt complet, regard compris : quand la direction est imposée (départ, place choisie, image de la vidéo). Contre un mur, le regard reste libre */
export function figerVisiteur(c: BABYLON.UniversalCamera): void {
  arreterVisiteur(c);
  c.cameraRotation.setAll(0);
  c.movement.rotationAccumulatedPixels.setAll(0);
  c.movement.resetRotationVelocity();
}
