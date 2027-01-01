/* Images d'ombre posées sur un plan : au sol sous un objet, au mur sous un cadre. Calculées une fois, partagées entre objets identiques au même
   éclairage ; celles qui ne servent plus sont libérées. */
import type { ImageOmbre, Morceau } from './shadow-contact.ts';
import { lire } from './shadow-utils.ts';

export interface OmbrePeinte {
  readonly mat: BABYLON.StandardMaterial;
  /** taille en mètres, et centre dans le repère de l'objet */
  readonly l: number;
  readonly p: number;
  readonly cx: number;
  readonly cz: number;
}

function matiere(scene: BABYLON.Scene, { A, nx, nz }: ImageOmbre, force: number): BABYLON.StandardMaterial {
  const d = new Uint8Array(nx * nz * 4), m = new BABYLON.StandardMaterial('ombre-contact', scene);
  /* un léger bruit évite les paliers visibles dans un dégradé très doux */
  for (let i = 0; i < nx * nz; i++) d[i * 4 + 3] = lire(A, i) > 0 ? Math.max(0, Math.min(255, lire(A, i) * 255 + Math.random() - 0.5)) : 0;
  const t = BABYLON.RawTexture.CreateRGBATexture(d, nx, nz, scene, false, false, BABYLON.Texture.BILINEAR_SAMPLINGMODE);
  t.hasAlpha = true;
  t.wrapU = t.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE;
  m.diffuseTexture = t;
  m.useAlphaFromDiffuseTexture = true;
  m.diffuseColor = m.emissiveColor = m.specularColor = BABYLON.Color3.Black();
  m.disableLighting = true;
  m.alpha = force;
  m.backFaceCulling = false;
  m.metadata = { keep: 1 };
  return m;
}
/** null : rien à peindre */
export const peindreOmbre = (scene: BABYLON.Scene, i: ImageOmbre | null, force: number): OmbrePeinte | null => i && { mat: matiere(scene, i, force), l: i.l, p: i.p, cx: i.cx, cz: i.cz };

/** triangles d'un objet dans le repère du sol qui le porte */
export function triangles(objets: readonly BABYLON.Mesh[], repere: BABYLON.Matrix): Morceau[] {
  const inverse = BABYLON.Matrix.Invert(repere);
  return objets.flatMap((m): Morceau[] => {
    const P = m.getVerticesData(BABYLON.VertexBuffer.PositionKind), I = m.getIndices();
    if (!P || !I?.length) return [];
    const W = m.computeWorldMatrix(true), places = m.thinInstanceCount > 0 ? m.thinInstanceGetWorldMatrices().map((t) => t.multiply(W)) : [W];
    return places.map((M) => ({ P, I, M: M.multiply(inverse).m }));
  });
}

interface Origine { readonly matiere: BABYLON.Nullable<BABYLON.Material>; readonly echelle: BABYLON.Vector3; readonly position: BABYLON.Vector3 }
const origines = new WeakMap<BABYLON.AbstractMesh, Origine>();
/** Pose l'ombre calculée sur le plan d'ombre m (dimensions d'origine l0 × p0), ou lui rend la sienne */
export function poserOmbre(m: BABYLON.AbstractMesh, o: OmbrePeinte | null = null, l0 = 1, p0 = 1, mur = false): void {
  let v = origines.get(m);
  if (!v) origines.set(m, (v = { matiere: m.material, echelle: m.scaling.clone(), position: m.position.clone() }));
  if (!o) {
    m.material = v.matiere;
    m.scaling.copyFrom(v.echelle);
    if (m.parent) m.position.copyFrom(v.position);
    return;
  }
  m.material = o.mat;
  if (mur) {
    m.scaling.set(o.l / l0, o.p / p0, 1);
    m.position.set(0, 0, v.position.z);
    return;
  }
  m.scaling.set(o.l / l0, 1, o.p / p0);
  if (m.parent) m.position.set(o.cx, v.position.y, o.cz);
}

/** beaucoup d'objets d'un coup : les premiers tout de suite, les autres par petits lots entre deux images, pour ne pas bloquer l'écran */
const LOTS = { premier: { nombre: 4, temps: 150 }, suivant: { nombre: 1, temps: 20 } } as const;
export interface Reserve {
  /** ombres gardées, par clé ; null : aucune n'a encore servi */
  readonly images: Map<string, OmbrePeinte | null> | null;
  commencer(suite: boolean): void;
  /** ombre de cette clé, calculée si besoin. undefined : pas encore, son tour viendra au lot suivant */
  prendre(cle: string, calculer: () => OmbrePeinte | null): OmbrePeinte | null | undefined;
  /** libère les ombres qui n'ont pas servi depuis commencer(). Rend vrai s'il en reste à calculer */
  finir(garder: boolean): boolean;
}
export function creerReserve(horloge: () => number = () => performance.now()): Reserve {
  let images: Map<string, OmbrePeinte | null> | null = null, lot: (typeof LOTS)[keyof typeof LOTS] = LOTS.premier, debut = 0, faites = 0, reste = false;
  const utiles = new Set<string>();
  return {
    get images() { return images; },
    commencer(suite) {
      images ??= new Map();
      lot = suite ? LOTS.suivant : LOTS.premier;
      debut = horloge();
      faites = 0;
      reste = false;
      utiles.clear();
    },
    prendre(cle, calculer) {
      images ??= new Map();
      utiles.add(cle);
      if (!images.has(cle)) {
        if (faites >= lot.nombre && horloge() - debut > lot.temps) {
          reste = true;
          return undefined;
        }
        images.set(cle, calculer());
        faites++;
      }
      return images.get(cle);
    },
    finir(garder) {
      images?.forEach((o, cle) => {
        if (utiles.has(cle)) return;
        o?.mat.dispose(false, true);
        images?.delete(cle);
      });
      if (!garder) images = null;
      return garder && reste;
    },
  };
}
