/* Objet déplacé au sol : jusqu'où il suit la souris, et comment il se range contre un mur. Calculs seulement, en mètres et radians. */
import type { PanDeMur, Place } from '../../core/index.ts';

type Dedans = (x: number, z: number) => boolean;
export interface Pose extends Place { readonly ry: number }

/** arrondi au pas donné par son inverse : 10 = 10 cm, 20 = 5 cm */
export const auPas = (v: number, parMetre: number): number => Math.round(v * parMetre) / parMetre;

/** à moins de 70 cm d'un mur, l'objet se colle contre lui, à 40 cm, dos au mur ; null : pas de mur proche */
export function contreMur(E: readonly PanDeMur[], x: number, z: number): Pose | null {
  let mieux: { readonly e: PanDeMur; readonly dn: number; readonly da: number } | null = null;
  for (const e of E) {
    const dx = x - e.m[0], dz = z - e.m[1], dn = dx * e.n[0] + dz * e.n[1], da = dx * e.d[0] + dz * e.d[1];
    if (dn >= -0.1 && dn < 0.7 && Math.abs(da) < e.len / 2 && (!mieux || dn < mieux.dn)) mieux = { e, dn, da };
  }
  if (!mieux) return null;
  const { e, da } = mieux;
  return { x: e.m[0] + e.d[0] * da + e.n[0] * 0.4, z: e.m[1] + e.d[1] * da + e.n[1] * 0.4, ry: Math.atan2(-e.n[0], -e.n[1]) };
}
/** Les objets déplacés ensemble ne traversent pas les murs : visés trop loin, ils glissent le long du mur ou s'arrêtent. Déjà dehors, un objet reste libre,
    pour pouvoir rentrer. Rend les directions permises : [en x, en z] ; null : bloqué */
export function glisser(L: readonly { readonly de: Place; readonly vers: Place }[], dedans: Dedans): readonly [boolean, boolean] | null {
  const bon = ([fx, fz]: readonly [boolean, boolean]): boolean => L.every(({ de, vers }) => !dedans(de.x, de.z) || dedans(fx ? vers.x : de.x, fz ? vers.z : de.z));
  return ([[true, true], [true, false], [false, true]] as const).find(bon) ?? null;
}
/** un objet rectangulaire (l × p, tourné de ry) tient-il en entier à cet endroit : son centre et ses quatre coins */
export function tientEntier({ x, z, ry }: Pose, l: number, p: number, dedans: Dedans): boolean {
  const c = Math.cos(ry), s = Math.sin(ry), a = l / 2, b = p / 2;
  return ([[0, 0], [a, b], [-a, b], [a, -b], [-a, -b]] as const).every(([u, v]) => dedans(x + u * c + v * s, z - u * s + v * c));
}
