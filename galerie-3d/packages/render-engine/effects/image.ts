/* Effets appliqués à toute l'image : ombres de contact dans les angles, contours lissés, tonalité de film, halo des lumières, bords assombris, grain. */
import { occlusion, type Niveau } from '../lighting/index.ts';

export interface ReglageImage {
  readonly photo: boolean;
  readonly renforce: boolean;
  readonly niveau: Niveau;
  readonly appareil: string;
  /** « Exposition » ; 1,35 sans réglage */
  readonly exposition: number | undefined;
}
/** rendu photo, puis ce que « Réalisme renforcé » y change. Halo réservé aux sources de lumière : plus large, il voilait de blanc les tableaux sur un mur
    éclairé (cadre noir devenu gris), qui semblaient flous de loin */
const PHOTO = {
  simple: { contraste: 1.18, bords: 1.6, halo: { seuil: 1.6, force: 0.35, taille: 72 } },
  renforce: { contraste: 1.34, bords: 2.2, halo: { seuil: 2.6, force: 0.14, taille: 40 } },
} as const;
export const EXPOSITION = 1.35;

export interface EffetsImage {
  readonly chaine: BABYLON.DefaultRenderingPipeline | null;
  readonly occlusion: BABYLON.SSAO2RenderingPipeline | null;
  /** refait tous les effets pour ces caméras */
  refaire(r: ReglageImage, cameras: BABYLON.Camera[]): void;
}
/** signaler : un effet refusé par la carte graphique est noté, et l'image s'affiche sans lui */
export function creerEffets(scene: BABYLON.Scene, signaler: (ou: string, erreur: unknown) => void): EffetsImage {
  let chaine: BABYLON.DefaultRenderingPipeline | null = null, angles: BABYLON.SSAO2RenderingPipeline | null = null;
  const essayer = (ou: string, f: () => void): void => {
    try {
      f();
    } catch (e) {
      signaler(ou, e);
    }
  };
  const ombrerLesAngles = ({ niveau, renforce, appareil }: ReglageImage, cameras: BABYLON.Camera[]): void => {
    const o = occlusion(niveau, renforce, appareil);
    if (!o) return;
    const a = new BABYLON.SSAO2RenderingPipeline('rzao', scene, { ssaoRatio: 0.5, blurRatio: 0.5 }, cameras);
    a.radius = o.rayon;
    a.totalStrength = o.force;
    a.base = o.base;
    a.samples = o.echantillons;
    a.maxZ = 60;
    a.minZAspect = 0.4;
    a.expensiveBlur = o.flouFin;
    angles = a;
  };
  const developper = (p: BABYLON.DefaultRenderingPipeline, { photo, renforce, niveau, exposition = EXPOSITION }: ReglageImage): void => {
    const i = p.imageProcessing, C = BABYLON.ImageProcessingConfiguration;
    i.toneMappingEnabled = photo;
    if (!photo) {
      i.exposure = 1;
      i.contrast = 1.05;
      p.bloomEnabled = false;
      return;
    }
    const q = renforce ? PHOTO.renforce : PHOTO.simple;
    i.toneMappingType = C.TONEMAPPING_ACES;
    i.exposure = exposition;
    i.contrast = q.contraste;
    i.vignetteEnabled = true;
    i.vignetteWeight = q.bords;
    i.vignetteStretch = 0.6;
    i.vignetteColor = new BABYLON.Color4(0, 0, 0, 0);
    i.vignetteBlendMode = C.VIGNETTEMODE_MULTIPLY;
    p.bloomEnabled = p.grainEnabled = niveau !== 'low';
    p.bloomThreshold = q.halo.seuil;
    p.bloomWeight = q.halo.force;
    p.bloomKernel = q.halo.taille;
    p.bloomScale = 0.5;
    p.grain.intensity = 5;
    p.grain.animated = true;
  };
  return {
    get chaine() { return chaine; },
    get occlusion() { return angles; },
    refaire(r, cameras) {
      essayer('effets d’image', () => chaine?.dispose());
      essayer('effets d’image', () => angles?.dispose());
      chaine = angles = null;
      if (r.photo) essayer('occlusion', () => { ombrerLesAngles(r, cameras); });
      essayer('effets', () => {
        const p = new BABYLON.DefaultRenderingPipeline('p', true, scene, cameras);
        chaine = p;
        /* lignes fines nettes : MSAA ×4 (WebGL 2) et FXAA ; pas de filtre de netteté, il accentuait les marches d'escalier */
        p.samples = scene.getEngine().version >= 2 ? 4 : 1;
        p.fxaaEnabled = true;
        p.sharpenEnabled = false;
        developper(p, r);
      });
    },
  };
}
