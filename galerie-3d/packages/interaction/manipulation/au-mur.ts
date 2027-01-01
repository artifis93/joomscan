/* Objet déplacé sur un mur. Calculs seulement, en mètres. */
import { auPas } from './au-sol.ts';

/** Aimant : position par pas de 10 cm, et hauteur attirée par 1,50 m (hauteur d'accrochage habituelle) à moins de 15 cm */
export function aimanter(a: number, y: number): { readonly a: number; readonly y: number } {
  const h = auPas(y, 10);
  return { a: auPas(a, 10), y: Math.abs(h - 1.5) < 0.15 ? 1.5 : h };
}
