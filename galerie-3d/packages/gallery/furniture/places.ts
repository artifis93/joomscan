/* Place au sol d'un meuble ou d'un cube : il revient dans la salle, au plus près, sans toucher les autres. */
import { boite, type Point, type Polygone } from '../../core/index.ts';

/** r : rayon du cercle qui contient l'objet vu de dessus, en mètres */
export interface Pose { readonly x: number; readonly z: number; readonly r: number }
type Dedans = (x: number, z: number) => boolean;

/** distance entre deux places essayées */
const PAS = 0.3;

/** nouvelles places des objets perdus, dans l'ordre : au plus près, entière et libre ; sinon entière ; sinon la plus proche. null : la salle n'en a aucune */
export function rangerDansLaSalle(perdus: readonly Pose[], autres: readonly Pose[], contour: Polygone, dedans: Dedans): (Point | null)[] {
  const { x0, x1, z0, z1 } = boite(contour), cases: Point[] = [], poses = [...autres];
  for (let x = x0 + PAS; x < x1; x += PAS) for (let z = z0 + PAS; z < z1; z += PAS) if (dedans(x, z)) cases.push([x, z]);
  return perdus.map((o) => {
    const { r } = o, loin = ([x, z]: Point): number => Math.hypot(x - o.x, z - o.z), L = [...cases].sort((a, b) => loin(a) - loin(b)),
      entiere = ([x, z]: Point): boolean => dedans(x + r, z) && dedans(x - r, z) && dedans(x, z + r) && dedans(x, z - r),
      libre = ([x, z]: Point): boolean => poses.every((q) => Math.hypot(q.x - x, q.z - z) >= r + q.r),
      place = L.find((c) => entiere(c) && libre(c)) ?? L.find(entiere) ?? L[0] ?? null;
    poses.push(place ? { x: place[0], z: place[1], r } : o);
    return place;
  });
}
/** déplacement de la salle si elle a bougé d'un bloc, sans changer de forme ; sinon null */
export function glissement(avant: Polygone, apres: Polygone): Point | null {
  const [a] = avant, [b] = apres;
  if (!a || !b || avant.length !== apres.length) return null;
  const dx = b[0] - a[0], dz = b[1] - a[1];
  if (Math.hypot(dx, dz) <= 0.001) return null;
  return apres.every((p, i) => { const q = avant[i]; return !!q && Math.hypot(p[0] - q[0] - dx, p[1] - q[1] - dz) < 1e-6; }) ? [dx, dz] : null;
}
