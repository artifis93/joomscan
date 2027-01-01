/* Tableau ramené peu à peu au milieu de l'écran (téléphone et tablette). Calculs seulement. */
import type { Place } from '../../core/index.ts';
import type { Dedans } from './cadrage.ts';

/** écart mesuré entre le tableau et le centre de l'écran, en pixels : en largeur et en hauteur ; d : distance au tableau, en mètres ; fy : distance focale, en pixels */
export interface EcartEcran { readonly d: number; readonly ex: number; readonly ey: number; readonly fy: number }
export interface Regard extends Place { readonly ry: number; readonly hauteur: number }

/** en dessous, le tableau est centré */
const SEUIL = 1.5;
export const estCentre = (m: EcartEcran): boolean => Math.abs(m.ex) < SEUIL && Math.abs(m.ey) < SEUIL;
/** Un pas vers le centre : le visiteur se décale de côté, ou tourne un peu s'il touche un mur ; en hauteur ce sont les yeux qui montent ou descendent,
    pas le regard qui s'incline : le tableau reste droit */
export function recentrer(m: EcartEcran, v: Regard, dedans: Dedans): Regard {
  let { x, z, ry, hauteur } = v;
  if (Math.abs(m.ex) >= SEUIL) {
    const pas = (m.ex / m.fy) * m.d * 0.35, nx = x + Math.cos(ry) * pas, nz = z - Math.sin(ry) * pas;
    if (dedans(nx, nz)) {
      x = nx;
      z = nz;
    } else ry += Math.atan(m.ex / m.fy) * 0.3;
  }
  if (Math.abs(m.ey) >= SEUIL) hauteur = Math.max(0.5, Math.min(3, hauteur - (m.ey / m.fy) * m.d * 0.6));
  return { x, z, ry, hauteur };
}
