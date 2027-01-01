/* Sol et murs : matières proposées, ce que change le choix d'une matière, et les murs qui partagent la même tranche. */

/** Aspect enregistré d'un mur ou du sol : couleur, matière, dimension du motif en mètres (0 : étiré), image personnelle */
export interface Surface { c: string; t: string; z: number; img?: string | null }
/** surface choisie : le sol, ou le numéro d'un mur */
export type CleSurface = 'f' | number;

/** image personnelle : la matière enregistrée est vide */
export const IMAGE_PERSO = '';
export const MATIERES_SALLE: readonly (readonly [cle: string, nom: string])[] = [
  ['none', 'Unie'], ['murblanc', 'Texture-Mur-Blanc'], ['whitewall', 'Mur blanc (procédural)'], ['plaster', 'Plâtre'], ['concrete', 'Béton'], ['brick', 'Brique'], ['wood', 'Bois'], ['metal', 'Métal brossé'], ['marble', 'Marbre'],
  ['polished', 'Béton ciré poli'], ['terrazzo', 'Terrazzo'], ['marblep', 'Marbre poli (dalles)'], ['oak', 'Parquet chêne (lames)'], ['chevron', 'Parquet point de Hongrie'], ['tiles', 'Grand carrelage gris'], ['travertin', 'Travertin'],
  ['chaux', 'Enduit à la chaux'], ['banche', 'Béton banché'], [IMAGE_PERSO, 'Image perso'],
];
export const MATIERES_PLINTHES: typeof MATIERES_SALLE = [['none', 'Unie'], ['concrete', 'Béton'], ['brick', 'Brique'], ['wood', 'Bois'], ['metal', 'Métal brossé'], ['marble', 'Marbre'], [IMAGE_PERSO, 'Image perso']];

/* les matières blanches sont légèrement grisées ; les autres gardent les couleurs de leur motif */
const TEINTES: Readonly<Record<string, string>> = { plaster: '#e2e2e2', murblanc: '#e2e2e2', whitewall: '#e2e2e2', none: '#e2e2e2', concrete: '#e4e4e4' };

/** Ce que change le choix d'une matière ; « motif » : dimension conseillée, si la matière en a une */
export const poserMatiere = (t: string, motif?: number): Partial<Surface> => ({ t, img: null, c: TEINTES[t] ?? '#ffffff', ...(motif && { z: motif }) });
/** Ce que change une image personnelle : étirée sur toute la surface, sans teinte */
export const poserImage = (img: string): Partial<Surface> => ({ img, z: 0, c: '#ffffff' });

/** Pan de mur : « ol » s'il est au contour de la salle ; sinon il appartient à un volume de « c » faces, dont la première est « o » */
interface Pan { readonly ol?: unknown; readonly c?: unknown; readonly o?: unknown }
/** Murs dont la tranche change avec celle de ce mur : lui seul, ou toutes les faces de la cloison ou du volume */
export function tranchesLiees(pans: readonly Pan[], mur: number): readonly number[] {
  const pan = pans[mur];
  if (!pan) return [];
  return pan.ol ? [mur] : Array.from({ length: Number(pan.c) || 0 }, (_, j) => Number(pan.o) + j);
}
