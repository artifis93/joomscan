/* Lumières de toute la salle : l'ambiance, égale partout, et un soleil qui donne leur direction aux ombres. Réglages en un seul endroit. */
import type { Generateur } from './shadow-manager.ts';

/** ce que l'éclairage a besoin de savoir du toit (S.roof) */
export interface ToitEclaire {
  readonly t?: string;
  /** lucarnes, rangées vitrées, bandeau vitré, matière des panneaux */
  readonly sk?: number;
  readonly rg?: number | string;
  readonly bd?: number | string;
  readonly pm?: string;
  /** lumière du jour voulue sous une verrière, de 0 (éteinte) à 1 */
  readonly lj?: number | string;
}
export interface Rendu {
  /** « Rendu photo » */
  readonly photo: boolean;
  /** « Réalisme renforcé » */
  readonly renforce: boolean;
}

const VERRIERES = /^(cat|catoct|catpuits|cathall|glass|gablegl|vault|coffer|lantern)$/;
/** Le toit laisse-t-il entrer le jour ? */
export function laisseJour(R: ToitEclaire): boolean {
  if (!R.t || R.t === 'none') return false;
  return VERRIERES.test(R.t) || !!R.sk || Number(R.rg) > 0 || Number(R.bd) > 0 || R.pm === 'glass';
}

/** part de la lumière ambiante selon le rendu choisi */
const AMBIANCE = { simple: 0.8, photo: 0.62, renforce: 0.74 } as const;
/** « Réalisme renforcé » : moins d'ambiance sur ce qui regarde le ciel (le sol surtout), où elle effaçait l'ombre des meubles ; les murs gardent la
    lumière renvoyée par le sol */
const DESSUS = { jour: 0.36, ferme: 0.56 } as const;

/** Lumière ambiante : intensité, teinte de ce qui regarde le haut et de ce qui regarde le bas (1 : blanc). Sous une verrière, elle vient d'en haut :
    dessus plus clairs, côtés et dessous plus sombres, sans aucune lampe en plus */
export function ambiance(toit: ToitEclaire, { photo, renforce }: Rendu): { readonly intensite: number; readonly dessus: number; readonly dessous: number } {
  const jour = laisseJour(toit), v = jour ? Math.max(0, Math.min(1, Number(toit.lj) || 0)) : 0;
  return {
    intensite: (renforce ? AMBIANCE.renforce : photo ? AMBIANCE.photo : AMBIANCE.simple) * (1 + 0.35 * v),
    dessus: renforce ? (jour ? DESSUS.jour : DESSUS.ferme) : 1,
    dessous: 1 - 0.8 * v,
  };
}

export interface Lumieres {
  readonly ciel: BABYLON.HemisphericLight;
  readonly soleil: BABYLON.DirectionalLight;
}
export function creerLumieres(scene: BABYLON.Scene): Lumieres {
  const ciel = new BABYLON.HemisphericLight('h', new BABYLON.Vector3(0, 1, 0), scene), soleil = new BABYLON.DirectionalLight('sun', new BABYLON.Vector3(0.5, -1, 0.3), scene);
  ciel.intensity = AMBIANCE.simple;
  ciel.diffuse = new BABYLON.Color3(1, 1, 1);
  ciel.groundColor = new BABYLON.Color3(1, 1, 1);
  soleil.position = new BABYLON.Vector3(0, 9, 0);
  soleil.intensity = SOLEIL_RENDU.simple.intensite;
  return { ciel, soleil };
}
export function reglerAmbiance(ciel: BABYLON.HemisphericLight, toit: ToitEclaire, rendu: Rendu): void {
  const { intensite, dessus, dessous } = ambiance(toit, rendu);
  ciel.intensity = intensite;
  ciel.groundColor.set(dessous, dessous, dessous);
  ciel.diffuse.set(dessus, dessus, dessus);
}

/** soleil selon le rendu : intensité, part de lumière gardée dans l'ombre. « Réalisme renforcé » règle ensuite les siens (soleilRenforce) */
const SOLEIL_RENDU = { simple: { intensite: 0.22, clarte: 0.65 }, photo: { intensite: 0.5, clarte: 0.12, contact: 0.08 } } as const;
export function reglerSoleil(soleil: BABYLON.DirectionalLight, carte: Pick<Generateur, 'setDarkness' | 'contactHardeningLightSizeUVRatio'>, { photo, renforce }: Rendu): void {
  soleil.direction.set(renforce ? 0.55 : 0.5, -1, renforce ? 0.4 : 0.3);
  const r = photo ? SOLEIL_RENDU.photo : SOLEIL_RENDU.simple;
  soleil.intensity = r.intensite;
  carte.setDarkness(r.clarte);
  if (photo) carte.contactHardeningLightSizeUVRatio = SOLEIL_RENDU.photo.contact;
}
