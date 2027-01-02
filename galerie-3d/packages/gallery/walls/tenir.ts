/* Ce qui est accroché suit les murs : calculs, sans 3D ni état */

/** Réglages rangés par numéro de mur, quand les numéros changent : chaque mur reprend ceux de l'ancien mur qu'il recouvre (de : son numéro, −1 : aucun).
    retrouves : réglages d'avant (annuler), pour un mur qui n'existait plus. L'objet est modifié sur place ; ses autres noms (sol, portes…) ne changent pas */
export function renumeroter(reglages: Record<string, unknown>, de: readonly number[], retrouves: Readonly<Record<string, unknown>> = {}): void {
  const avant = { ...reglages };
  for (const cle of Object.keys(reglages)) if (Number(cle) >= 0) Reflect.deleteProperty(reglages, cle);
  de.forEach((j, i) => {
    const x = j < 0 ? retrouves[i] : avant[j];
    if (x !== undefined) reglages[i] = x && typeof x === 'object' ? { ...x } : x;
  });
}
/** Place ramenée dans le mur ; ce qui tient ne bouge pas. bord : limite au plus juste ; confort : limite où l'on replace */
export const tenirEnLargeur = (a: number, bord: number, confort: number): number => (Math.abs(a) > bord + 1e-6 ? Math.max(-Math.max(0, confort), Math.min(Math.max(0, confort), a)) : a);
/** dépasse du sol ou du plafond */
export const depasse = (y: number, demi: number, hauteur: number): boolean => y - demi < -1e-6 || y + demi > hauteur + 1e-6;

const CENT = 100, arrondi = (v: number): number => Math.round(v * CENT) / CENT;
/** Réduction (1 : aucune) pour qu'un texte ou une affiche, en centimètres, ne dépasse pas son mur, en mètres ; h : seulement pour une affiche */
export const reductionAuMur = (w: number, h: number | null, large: number, haut: number): number => Math.min(1, (CENT * large) / w, h ? (CENT * haut) / h : 1);
export interface TexteAuMur { w: number; h?: number; size?: number; lines?: { size?: number }[] }
/** Réduit sur place ; lettres : les lettres suivent. La hauteur d'un texte seul vient de ses lignes : elle n'est pas forcée */
export function reduireTexte(t: TexteAuMur, k: number, affiche: boolean, lettres: boolean): void {
  t.w = arrondi(t.w * k);
  if (affiche && t.h !== undefined) t.h = arrondi(t.h * k);
  if (!lettres) return;
  if (t.size !== undefined) t.size = arrondi(t.size * k);
  for (const l of t.lines ?? []) if (l.size) l.size = arrondi(l.size * k);
}
export interface Hauteur { readonly m: number; /** l'objet qui l'impose */ readonly quoi: string }
/** Hauteur la plus basse possible pour les murs : 2,4 m, et jamais moins que l'objet le plus haut, arrondie au centimètre du dessus */
export function hauteurMinimale(objets: readonly Hauteur[]): Hauteur {
  const { m, quoi } = objets.reduce((a, b) => (b.m > a.m + 1e-6 ? b : a), { m: 2.4, quoi: '' });
  return { m: Math.ceil(m * CENT - 1e-6) / CENT, quoi };
}
