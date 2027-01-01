/* Reflets en direct : le sol poli, et les vitres des fenêtres (un miroir par mur vitré, dans le plan des vitres). Un miroir redessine la salle vue de
   l'autre côté : il ne montre que ce qui se voit, et il y en a peu. */
import type { Niveau } from '../lighting/index.ts';

/** taille de l'image du sol et des vitres, par rapport à l'écran */
const FINESSE = { sol: { high: 0.6, autre: 0.4 }, vitre: { high: 1, autre: 0.75 } } as const;
const VITRES_MAX = 3;
/** sous cette brillance, pas de miroir : le reflet ne se verrait pas */
const BRILLANCE_MIN = 0.04;
/** part de l'image réfléchie dans une vitre regardée de face. Plus faible, le reflet ne se voit plus devant un extérieur clair */
const REFLET = 0.38;

/** ne dessine dans ce miroir que ce qui est dans son champ : à ce moment, scene.frustumPlanes est celui de la vue réfléchie */
function seulementVisible(miroir: BABYLON.MirrorTexture, scene: BABYLON.Scene): void {
  const vus: BABYLON.AbstractMesh[] = [];
  miroir.getCustomRenderList = (_, liste, nombre) => {
    vus.length = 0;
    for (let i = 0; i < nombre; i++) {
      const m = liste?.[i];
      if (m && (m.alwaysSelectAsActiveMesh || m.isInFrustum(scene.frustumPlanes))) vus.push(m);
    }
    return vus;
  };
}
/** le sol extérieur et le ciel ne se reflètent pas : hors de la salle, le reflet est blanc */
const montre = (m: BABYLON.AbstractMesh): boolean => m.isEnabled() && m.isVisible && m.name !== 'gnd' && m.name !== 'dome' && !(m.material && m.material.alpha < 0.05);

/* -- Sol -- */
export interface ReglageSol {
  readonly photo: boolean;
  readonly renforce: boolean;
  readonly niveau: Niveau;
  /** brillance de la matière, de 0 à 1, multipliée par le réglage « Reflets du sol » */
  readonly brillance: number;
}
export interface MiroirDuSol {
  readonly texture: BABYLON.MirrorTexture | null;
  regler(r: ReglageSol): void;
  liberer(): void;
}
/** matiere : celle du sol ; sol : objet du sol en place, qui ne se reflète pas lui-même */
export function creerMiroirDuSol(scene: BABYLON.Scene, matiere: BABYLON.PBRMaterial, sol: () => unknown): MiroirDuSol {
  let texture: BABYLON.MirrorTexture | null = null;
  const creer = (niveau: Niveau): BABYLON.MirrorTexture => {
    const t = new BABYLON.MirrorTexture('rzm', { ratio: niveau === 'high' ? FINESSE.sol.high : FINESSE.sol.autre }, scene, true);
    t.mirrorPlane = new BABYLON.Plane(0, -1, 0, 0);
    t.renderListPredicate = (m) => montre(m) && m !== sol() && m.name !== 'floor' && !/^(cs|ds|sel|gd|gl[0-9])/.test(m.name);
    seulementVisible(t, scene);
    t.clearColor = new BABYLON.Color4(1, 1, 1, 1);
    matiere.reflectionTexture = t;
    return t;
  };
  const liberer = (): void => {
    if (!texture) return;
    matiere.reflectionTexture = null;
    texture.dispose();
    texture = null;
  };
  return {
    get texture() { return texture; },
    liberer,
    regler({ photo, renforce, niveau, brillance }) {
      const g = brillance * (renforce ? 1.7 : 1);
      if (!photo || g <= BRILLANCE_MIN || niveau === 'low') {
        liberer();
        matiere.environmentIntensity = 0;
        matiere.roughness = 0.4;
        return;
      }
      texture ??= creer(niveau);
      /* plus la matière est brillante, plus le reflet est net */
      texture.adaptiveBlurKernel = Math.round(6 + (1 - Math.min(1, g)) * 30);
      texture.level = 1;
      matiere.environmentIntensity = 1;
      matiere.roughness = 0.18;
      /* un reflet trop clair voile les ombres du sol */
      const k = (0.7 + g * 2.4) * (renforce ? 0.7 : 1);
      matiere.reflectionColor = new BABYLON.Color3(k, k, k);
      matiere.useRadianceOverAlpha = false;
    },
  };
}

/* -- Vitres -- */
export interface Vitre {
  /** luminosité et transparence, de 0 à 1 */
  readonly clarte: number;
  readonly transparence: number;
  /** un point du plan des vitres, et la direction du dehors */
  readonly point: BABYLON.Vector3;
  readonly dehors: BABYLON.Vector3;
}
export interface MiroirsDesVitres {
  /** matière de cette vitre, ou null quand il y a déjà assez de miroirs. Même mur, même verre : une seule image pour toutes les vitres */
  prendre(v: Vitre, niveau: Niveau, lueur: BABYLON.Color3): BABYLON.Material | null;
  liberer(): void;
}
/** opacité d'une vitre : voile blanc (il baisse avec le carré de la transparence), et opacité vue de face, reflet compris */
export function opaciteVitre(clarte: number, transparence: number): { readonly voile: number; readonly face: number } {
  const voile = (0.25 + 0.6 * clarte) * (1 - transparence) * (1 - transparence);
  return { voile, face: voile + REFLET * (1 - voile) };
}
export function creerMiroirsDesVitres(scene: BABYLON.Scene): MiroirsDesVitres {
  const enPlace = new Map<string, { matiere: BABYLON.StandardMaterial; miroir: BABYLON.MirrorTexture }>(), moteur = scene.getEngine();
  const miroir = (v: Vitre, niveau: Niveau): BABYLON.MirrorTexture => {
    const part = niveau === 'high' ? FINESSE.vitre.high : FINESSE.vitre.autre, cote = (n: number): number => Math.max(64, Math.round(n * part)),
      taille = (): { width: number; height: number } => ({ width: cote(moteur.getRenderWidth()), height: cote(moteur.getRenderHeight()) });
    /* reflet net : résolution de l'écran et contours lissés. Taille donnée en points : une proportion est arrondie par le moteur à 256, 512, 1024… */
    const t = new BABYLON.MirrorTexture('wmir', taille(), scene, true), lisser = (): void => { if (moteur.version >= 2) t.samples = 4; };
    lisser();
    /* elle suit l'écran, sauf pour un petit écart */
    const suivre = moteur.onResizeObservable.add(() => {
      const n = taille(), a = t.getSize();
      if (Math.abs(n.width / a.width - 1) <= 0.1 && Math.abs(n.height / a.height - 1) <= 0.1) return;
      t.resize(n);
      /* perdu au changement de taille */
      lisser();
    });
    t.onDisposeObservable.addOnce(() => { moteur.onResizeObservable.remove(suivre); });
    t.mirrorPlane = BABYLON.Plane.FromPositionAndNormal(v.point, v.dehors);
    t.clearColor = new BABYLON.Color4(1, 1, 1, 1);
    t.renderListPredicate = (m) => montre(m) && !(m.material && m.material.name.startsWith('wgl')) && !/^(cs|ds|sel|gd|gl[0-9]|wpool|whalo)/.test(m.name);
    seulementVisible(t, scene);
    return t;
  };
  /* pas le matériau physique ici : la transparence y effaçait aussi le reflet. L'image du miroir est mêlée à ce qu'on voit derrière : 38 % de reflet de
     face, 90 % en rasant */
  const fabriquer = (v: Vitre, niveau: Niveau, lueur: BABYLON.Color3): { matiere: BABYLON.StandardMaterial; miroir: BABYLON.MirrorTexture } => {
    const { voile, face } = opaciteVitre(v.clarte, v.transparence), m = new BABYLON.StandardMaterial('wglm', scene), t = miroir(v, niveau), f = new BABYLON.FresnelParameters();
    m.disableLighting = true;
    m.diffuseColor = new BABYLON.Color3(0, 0, 0);
    m.emissiveColor = lueur.scale((voile * (1 - REFLET)) / face);
    m.backFaceCulling = false;
    /* le moteur AJOUTE l'opacité de Fresnel à celle-ci : à 1, la vitre était un miroir presque opaque et on ne voyait à peu près rien dehors */
    m.alpha = 0.001;
    t.level = REFLET / face;
    f.leftColor = new BABYLON.Color3(0.9, 0.9, 0.9);
    f.rightColor = new BABYLON.Color3(face, face, face);
    f.power = 1;
    f.bias = 0;
    m.opacityFresnelParameters = f;
    m.reflectionTexture = t;
    return { matiere: m, miroir: t };
  };
  return {
    prendre(v, niveau, lueur) {
      const cle = [v.clarte, v.transparence, ...[v.dehors.x, v.dehors.z, BABYLON.Vector3.Dot(v.point, v.dehors)].map((n) => n.toFixed(3))].join('/');
      let q = enPlace.get(cle);
      if (!q) {
        if (enPlace.size >= VITRES_MAX) return null;
        q = fabriquer(v, niveau, lueur);
        enPlace.set(cle, q);
      }
      return q.matiere;
    },
    liberer() {
      for (const { matiere, miroir: t } of enPlace.values()) {
        t.dispose();
        matiere.dispose();
      }
      enPlace.clear();
    },
  };
}
