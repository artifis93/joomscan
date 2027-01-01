/* Finesse de l'image. Pendant un mouvement, si l'affichage ralentit, l'image est calculée un peu moins fine ; à l'arrêt, elle est toujours pleine
   définition. Sur un écran tactile, on ne change qu'après une baisse ou une hausse durable : des allers-retours chaque seconde faisaient clignoter l'image. */

/** le visiteur est à l'arrêt quand la caméra n'a pas bougé depuis ce temps, en millisecondes */
const ARRET = 700;
const LENT = 28, RAPIDE = 56;
const PIRE = 1.6, BAISSE = 0.2, HAUSSE = 0.1;
/** écran tactile : nombre de demandes de suite, et temps depuis le dernier changement, avant de changer */
const DURABLE = { baisse: { demandes: 3, attente: 5000 }, hausse: { demandes: 8, attente: 15_000 } } as const;

/** Facteur d'agrandissement des points (1 : pleine définition) d'après les images par seconde */
export function facteurSuivant(facteur: number, images: number): number {
  if (images < LENT && facteur < PIRE) return facteur + BAISSE;
  if (images > RAPIDE && facteur > 1) return Math.max(1, facteur - HAUSSE);
  return facteur;
}

/** Écran tactile : rend vrai quand l'échelle demandée doit vraiment être appliquée */
export function creerFiltreTactile(echelle: number, debut: number): (voulue: number, maintenant: number) => boolean {
  let actuelle = echelle, dernier = debut, baisses = 0, hausses = 0;
  return (voulue, maintenant) => {
    if (Math.abs(voulue - actuelle) < 1e-3) return false;
    const baisse = voulue > actuelle, seuil = baisse ? DURABLE.baisse : DURABLE.hausse;
    if (baisse) {
      baisses++;
      hausses = 0;
    } else {
      hausses++;
      baisses = 0;
    }
    if ((baisse ? baisses : hausses) < seuil.demandes || maintenant - dernier < seuil.attente) return false;
    baisses = hausses = 0;
    dernier = maintenant;
    actuelle = voulue;
    return true;
  };
}

export interface Nettete {
  /** la caméra a bougé il y a moins de 0,7 s */
  readonly bouge: () => boolean;
}
export interface SuiviNettete {
  readonly moteur: BABYLON.AbstractEngine;
  readonly scene: BABYLON.Scene;
  readonly camera: BABYLON.TargetCamera;
  /** échelle de la pleine définition */
  readonly echelle: number;
  readonly auRepos: () => boolean;
  readonly tactile: () => boolean;
}

export function suivreNettete({ moteur, scene, camera, echelle, auRepos, tactile }: SuiviNettete): Nettete {
  let facteur = 1, mouvement = performance.now(), vue = '';
  scene.onBeforeRenderObservable.add(() => {
    const { position: p, rotation: r } = camera, k = [p.x, p.y, p.z, r.x, r.y].map((v) => Math.round(v * 1000)).join();
    if (k === vue) return;
    vue = k;
    mouvement = performance.now();
  });
  const bouge = (): boolean => performance.now() - mouvement < ARRET, filtre = creerFiltreTactile(moteur.getHardwareScalingLevel(), performance.now()),
    brut = moteur.setHardwareScalingLevel.bind(moteur), changer = (v: number): void => { if (!tactile() || filtre(v, performance.now())) brut(v); };
  /* toute demande passe par ici : à l'arrêt, une image moins fine est refusée, d'où qu'elle vienne */
  moteur.setHardwareScalingLevel = (v) => { if (bouge() || v <= echelle + 1e-3) changer(v); };
  setInterval(() => {
    if (auRepos()) return;
    const f = facteurSuivant(facteur, moteur.getFps());
    if (f === facteur) return;
    facteur = f;
    moteur.setHardwareScalingLevel(echelle * f);
  }, 1000);
  setInterval(() => {
    if (bouge()) return;
    facteur = 1;
    if (moteur.getHardwareScalingLevel() > echelle + 1e-3) changer(echelle);
  }, 300);
  return { bouge };
}
