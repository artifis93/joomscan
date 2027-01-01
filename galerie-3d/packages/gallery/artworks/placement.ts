/* Place d'un tableau parmi ce qui occupe déjà le mur (tableaux, piles, fenêtres) : 5 cm au moins entre deux cadres. Tout est en mètres ; x est mesuré le
   long du mur ; w et h sont des demi-dimensions, cadre et passe-partout compris. */

export interface Taille { readonly w: number; readonly h: number }
export interface Occupant extends Taille { readonly x: number; readonly y: number }

export const ECART = 0.05;
const JEU = 1e-6, PAS = 1e-4;

export interface Dimensions { readonly w: number; readonly h: number; readonly f?: number; readonly m?: number; readonly sc?: number; readonly cont?: unknown }
/** demi-dimensions d'un tableau en cm, cadre, passe-partout et échelle compris ; une image détourée n'a pas de cadre */
export function encombrement(k: Dimensions): Taille {
  const s = k.sc || 1, bord = k.cont ? 0 : 2 * ((k.m || 0) + (k.f || 0));
  return { w: ((k.w + bord) / 200) * s, h: ((k.h + bord) / 200) * s };
}
/** les deux sont-ils trop près l'un de l'autre ? */
export const seGenent = (a: Occupant, b: Occupant): boolean => Math.abs(b.x - a.x) < a.w + b.w + ECART - JEU && Math.abs(b.y - a.y) < a.h + b.h + ECART - JEU;

/** position libre la plus proche de q.x, à « limite » mètres au plus du milieu du mur ; null : aucune */
export function placeLibre(q: Occupant, autres: readonly Occupant[], limite: number): number | null {
  const gene = (x: number): boolean => autres.some((o) => seGenent({ ...q, x }, o));
  if (!gene(q.x)) return q.x;
  return autres.filter((o) => Math.abs(o.y - q.y) < q.h + o.h + ECART).flatMap((o) => [o.x - q.w - o.w - ECART - PAS, o.x + q.w + o.w + ECART + PAS])
    .sort((a, b) => Math.abs(a - q.x) - Math.abs(b - q.x)).find((x) => Math.abs(x) <= limite && !gene(x)) ?? null;
}
/** q est posé là : les tableaux voisins s'écartent le long du mur, juste assez. fixes : fenêtres ; tient(x, w) : un tableau de demi-largeur w tient en x, du
    côté s du mur. Rend les voisins à déplacer et leur nouvelle position, ou null si la place manque */
export function ecarter<T>(q: Occupant, voisins: readonly (Occupant & { readonly o: T })[], fixes: readonly Occupant[], tient: (x: number, w: number, s: number) => boolean): { readonly o: T; readonly x: number }[] | null {
  const poses = [...fixes];
  if (poses.some((b) => seGenent(q, b))) return null;
  poses.push(q);
  const proches = [...voisins].sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x)), deplaces: { o: T; x: number }[] = [];
  for (const s of [1, -1]) for (const v of proches) {
    if ((v.x >= q.x ? 1 : -1) !== s) continue;
    let x = v.x;
    for (;;) {
      const ici = x, b = poses.find((p) => seGenent({ ...v, x: ici }, p));
      if (!b) break;
      x = b.x + s * (v.w + b.w + ECART + PAS);
    }
    if (x !== v.x) {
      if (!tient(x, v.w, s)) return null;
      deplaces.push({ o: v.o, x });
    }
    poses.push({ x, y: v.y, w: v.w, h: v.h });
  }
  return deplaces;
}
/** Espacement automatique des tableaux L, rangés de gauche à droite : le même vide à gauche et à droite, de cadre à cadre, jusqu'au voisin ou, s'il n'y en a
    pas, jusqu'au bout du mur (gauche, droite ; null : mur rond, sans bout). Rend le vide en mètres, les nouvelles positions et « bout » si un côté va
    jusqu'au bout du mur ; ou un texte qui dit pourquoi c'est impossible */
export function repartir(L: readonly Occupant[], voisins: readonly (Occupant & { readonly fenetre?: boolean })[], gauche: number | null, droite: number | null): { readonly e: number; readonly X: readonly number[]; readonly bout: boolean } | string {
  const lo = Math.min(...L.map((q) => q.x - q.w)), hi = Math.max(...L.map((q) => q.x + q.w)), x0 = L[0]?.x ?? 0, x1 = L.at(-1)?.x ?? 0,
    /* accroché au-dessus ou au-dessous : ce n'est pas un voisin de gauche ou de droite */
    V = voisins.filter((v) => v.x + v.w <= lo + 1e-3 || v.x - v.w >= hi - 1e-3 || L.some((q) => Math.abs(q.y - v.y) < q.h + v.h)),
    entreEux = V.filter((v) => v.x > x0 && v.x < x1);
  if (entreEux.length) return entreEux.some((v) => v.fenetre) ? 'Une fenêtre sépare ces tableaux : espacez-les un par un.' : 'Sélectionnez aussi les tableaux placés entre eux.';
  const G = V.filter((v) => v.x <= x0), D = V.filter((v) => v.x >= x1 && !G.includes(v)),
    g = G.length ? Math.max(...G.map((v) => v.x + v.w)) : gauche, d = D.length ? Math.min(...D.map((v) => v.x - v.w)) : droite;
  if (g === null || d === null) return 'Il faut un tableau voisin de chaque côté.';
  const e = (d - g - L.reduce((t, q) => t + 2 * q.w, 0)) / (L.length + 1);
  if (e < ECART - JEU) return 'Pas assez de place entre les voisins.';
  let x = g;
  const X = L.map((q) => {
    x += e + q.w;
    const centre = x;
    x += q.w;
    return centre;
  });
  return { e, bout: !G.length || !D.length, X };
}
