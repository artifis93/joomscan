/* Ouverture et fenêtres : ce qui tient vraiment dans un mur, et le numéro de mur enregistré dans le projet. */
import type { Point } from '../../core/index.ts';

const centimetre = (v: number): number => Math.round(v * 100) / 100;
const entre = (min: number, v: number, max: number): number => Math.max(min, Math.min(max, v));

/** mur (à partir de 0), décalage depuis son milieu, largeur, en mètres */
export interface Ouverture { readonly e: number; readonly a: number; readonly w: number }
/** Ouverture principale après une saisie : mur existant, largeur et décalage qui tiennent dans ce mur. « plan » : coins de la salle, en mètres */
export function reglerOuverture(porte: Ouverture, saisie: Partial<Ouverture>, plan: readonly Point[]): Ouverture {
  if (saisie.e !== undefined) return { ...porte, e: entre(0, Math.round(saisie.e), plan.length - 1) };
  const i = Math.min(porte.e, plan.length - 1), p = plan[i], q = plan[(i + 1) % plan.length];
  if (!p || !q) return porte;
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]), large = Math.min(saisie.w === undefined ? porte.w || 3.5 : Math.max(1, saisie.w), long - 0.6);
  const reste = Math.max(0, long / 2 - large / 2 - 0.2);
  return { e: porte.e, w: saisie.w === undefined ? porte.w : Math.max(1, centimetre(large)), a: centimetre(entre(-reste, saisie.a ?? porte.a, reste)) };
}

/** décalage a, largeur w, hauteur hh, allège y, en mètres */
export interface Fenetre { a: number; w: number; hh: number; y: number }
/** Une fenêtre reste visible : pas plus large que son mur ni hors de ses bouts, et au moins 30 cm sous le haut du mur */
export function tenirFenetre(f: Partial<Fenetre>, longueur: number, hauteur: number): Fenetre {
  const w = Math.min(Number(f.w) || 1.2, longueur), reste = Math.floor(Math.max(0, longueur - w) * 50) / 100;
  return { w, a: entre(-reste, Number(f.a) || 0, reste), hh: Math.min(Number(f.hh) || 1.4, hauteur), y: Math.min(Number(f.y) || 0.9, centimetre(hauteur - 0.3)) };
}

/* L'ouverture principale coupe son mur en deux pans : les numéros enregistrés ignorent cette coupe. « gapI » : pan qui suit l'ouverture, -1 sans ouverture */
interface Salle { readonly E: readonly { readonly ol?: unknown; readonly circ?: unknown }[]; readonly gapI: number }
/** Numéro enregistré pour une fenêtre posée sur ce pan ; -1 : pas de fenêtre ici (cloison, mur rond, mur de l'ouverture) */
export function murDeFenetre({ E, gapI }: Salle, pan: number): number {
  const p = E[pan];
  if (!p?.ol || p.circ) return -1;
  if (gapI < 0) return pan;
  return pan === gapI - 1 || pan === gapI ? -1 : pan > gapI ? pan - 1 : pan;
}
/** Pan de mur qui porte la fenêtre enregistrée sous ce numéro */
export const panDeFenetre = (gapI: number, mur: number): number => (gapI >= 0 && mur >= gapI - 1 ? mur + 1 : mur);
