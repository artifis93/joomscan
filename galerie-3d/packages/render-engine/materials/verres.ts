/* Verres de la galerie : fenêtres (voilée, claire, à miroir, bords), verrières et lucarnes des toits. */
import { pinceau, toile } from './bruit.ts';
import { creerMiroirsDesVitres, type Vitre } from '../reflections/miroirs.ts';
import type { Niveau } from '../lighting/index.ts';

/** réglages arrondis à 5 % : des vitres presque pareilles partagent la même matière */
const arrondir = (v: number): number => Math.round(v * 20) / 20;
/** lumière du dehors vue à travers une vitre, selon sa luminosité */
const lueur = (k: number): BABYLON.Color3 => new BABYLON.Color3(0.22 + 0.78 * k, 0.27 + 0.72 * k, 0.33 + 0.66 * k);

/** [nom, teinte, opacité, lumière propre] des verres de toit ; la lumière du jour y est ajoutée ensuite (gallery/ceilings/toit.js) */
const TOITS = {
  verriere: ['roofg', [0.8, 0.9, 1], 0.16, [0.7, 0.75, 0.8]],
  lucarne: ['rrg', [0.85, 0.93, 1], 0.5, [0.8, 0.86, 0.95]],
  panneau: ['rpg', [0.85, 0.93, 1], 0.22, [0.72, 0.78, 0.84]],
} as const;

export interface Verres {
  /** vitre voilée, sans transparence réglée */
  voilee(clarte: number): BABYLON.Material;
  /** vitre transparente, avec un vrai reflet de la salle si le niveau le permet (null : sans) */
  claire(v: Vitre, niveau: Niveau | null): BABYLON.Material;
  /** bords du verre sur une vitre claire ; proportions : largeur / hauteur */
  bords(transparence: number, proportions: number): BABYLON.Material;
  toit(genre: keyof typeof TOITS): BABYLON.StandardMaterial;
  /** matières gardées d'une salle à l'autre, à ne pas libérer avec les objets */
  partagees(): readonly BABYLON.Material[];
  /** libère les miroirs, avant de reconstruire la salle */
  liberer(): void;
}

/** fin liseré clair et ombre douce le long du cadre, rien au milieu (un triangle de lumière y blanchissait la vue) */
function dessinerBords(r: number): HTMLCanvasElement {
  const W = r >= 1 ? 512 : Math.round(512 * r), H = r >= 1 ? Math.round(512 / r) : 512, c = toile(W, H), g = pinceau(c), petit = Math.min(W, H), trait = Math.max(2, Math.round(petit / 150)), b = petit * 0.09;
  /* [dégradé de… à…, rectangle, force] : haut, bas, gauche, droite */
  const cotes = [[0, 0, 0, b, 0, 0, W, b, 0.3], [0, H, 0, H - b, 0, H - b, W, b, 0.16], [0, 0, b, 0, 0, 0, b, H, 0.14], [W, 0, W - b, 0, W - b, 0, b, H, 0.14]] as const;
  for (const [x0, y0, x1, y1, x, y, w, h, force] of cotes) {
    const d = g.createLinearGradient(x0, y0, x1, y1);
    d.addColorStop(0, `rgba(25,35,38,${force})`);
    d.addColorStop(1, 'rgba(25,35,38,0)');
    g.fillStyle = d;
    g.fillRect(x, y, w, h);
  }
  g.strokeStyle = 'rgba(255,255,255,.45)';
  g.lineWidth = trait;
  g.strokeRect(trait / 2, trait / 2, W - trait, H - trait);
  return c;
}

export function creerVerres(scene: BABYLON.Scene, signaler: (ou: string, erreur: unknown) => void): Verres {
  const voilees = new Map<number, BABYLON.Material>(), claires = new Map<string, BABYLON.Material>(), images = new Map<number, BABYLON.Texture>(), bordures = new Map<string, BABYLON.Material>(),
    miroirs = creerMiroirsDesVitres(scene);
  const garder = <K, V>(m: Map<K, V>, cle: K, faire: () => V): V => {
    let v = m.get(cle);
    if (v === undefined) m.set(cle, (v = faire()));
    return v;
  };
  const standard = (nom: string): BABYLON.StandardMaterial => new BABYLON.StandardMaterial(nom, scene);
  /* presque invisible de face, elle garde un reflet de la salle, plus fort quand on la regarde en biais (effet de Fresnel du matériau physique, indice
     d'un double vitrage) */
  const sansMiroir = (q: number, u: number): BABYLON.Material => garder(claires, `${q}/${u}`, () => {
    const m = new BABYLON.PBRMaterial('wglt', scene);
    m.albedoColor = new BABYLON.Color3(0.02, 0.025, 0.03);
    m.metallic = 0;
    m.roughness = 0.02;
    m.indexOfRefraction = 1.9;
    m.environmentIntensity = 0.9;
    m.emissiveColor = lueur(q).scale((1 - u) * (1 - u));
    m.alpha = (0.25 + 0.6 * q) * (1 - 0.93 * u);
    m.backFaceCulling = false;
    return m;
  });
  return {
    voilee: (clarte) => garder(voilees, arrondir(clarte), () => {
      const q = arrondir(clarte), m = standard('wgl');
      m.diffuseColor = new BABYLON.Color3(0.75, 0.85, 0.92);
      m.specularColor = new BABYLON.Color3(1, 1, 1);
      m.specularPower = 96;
      m.emissiveColor = lueur(q);
      m.alpha = 0.25 + 0.6 * q;
      m.backFaceCulling = false;
      return m;
    }),
    claire(v, niveau) {
      const q = arrondir(v.clarte), u = arrondir(v.transparence), base = sansMiroir(q, u);
      if (!niveau || niveau === 'low') return base;
      try {
        return miroirs.prendre({ ...v, clarte: q, transparence: u }, niveau, lueur(q)) ?? base;
      } catch (e) {
        signaler('reflets', e);
        return base;
      }
    },
    bords(transparence, proportions) {
      const u = arrondir(transparence), r = Math.max(0.25, Math.min(6, Math.round(proportions * 4) / 4));
      return garder(bordures, `${u}/${r}`, () => {
        const t = garder(images, r, () => {
          const x = new BABYLON.Texture(dessinerBords(r).toDataURL(), scene);
          x.hasAlpha = true;
          x.wrapU = x.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE;
          return x;
        }), m = standard('wgle');
        m.disableLighting = true;
        m.diffuseColor = new BABYLON.Color3(0, 0, 0);
        m.emissiveTexture = m.opacityTexture = t;
        m.alpha = 0.3 + 0.7 * u;
        m.disableDepthWrite = true;
        return m;
      });
    },
    toit(genre) {
      const [nom, teinte, opacite, propre] = TOITS[genre], m = standard(nom);
      m.diffuseColor = new BABYLON.Color3(...teinte);
      m.specularColor = new BABYLON.Color3(1, 1, 1);
      m.alpha = opacite;
      m.backFaceCulling = false;
      m.emissiveColor = new BABYLON.Color3(...propre);
      return m;
    },
    partagees: () => [...voilees.values(), ...claires.values(), ...bordures.values()],
    liberer() {
      try {
        miroirs.liberer();
      } catch (e) {
        signaler('libération de mémoire', e);
      }
    },
  };
}
