/* Fonctions absentes des navigateurs de 2021-2022 (Safari 15.3 et 15.6, Firefox 111) : ajoutées seulement si elles manquent.
   Ce fichier doit rester le premier appelé par apps/web/modules.ts : le reste du nouveau code s'en sert dès l'ouverture de la page. */

/** Ce que la page reçoit du navigateur ; les tests en donnent une copie incomplète */
export interface Navigateur { structuredClone?: unknown }
interface Dessin { moveTo(x: number, y: number): void; arcTo(x1: number, y1: number, x2: number, y2: number, r: number): void; closePath(): void }

/** Copie d'une fiche simple (nombres, textes, listes) : la galerie ne copie rien d'autre */
const copier = (o: unknown): unknown => JSON.parse(JSON.stringify(o));
function element(this: ArrayLike<unknown>, i: number): unknown {
  const n = Math.trunc(i) || 0;
  return this[n < 0 ? this.length + n : n];
}
function rangDuDernier(this: ArrayLike<unknown>, convient: (v: unknown, i: number, liste: ArrayLike<unknown>) => unknown): number {
  for (let i = this.length - 1; i >= 0; i--) if (convient(this[i], i, this)) return i;
  return -1;
}
const aEnPropre = (o: object, cle: PropertyKey): boolean => Object.prototype.hasOwnProperty.call(o, cle);
function rectangleArrondi(this: Dessin, x: number, y: number, w: number, h: number, rayon: number): void {
  const r = Math.min(rayon || 0, Math.abs(w) / 2, Math.abs(h) / 2);
  this.moveTo(x + r, y);
  this.arcTo(x + w, y, x + w, y + h, r);
  this.arcTo(x + w, y + h, x, y + h, r);
  this.arcTo(x, y + h, x, y, r);
  this.arcTo(x, y, x + w, y, r);
  this.closePath();
}

export function completerNavigateur(page: Navigateur, objets: object, listes: object, dessin: object | undefined): void {
  const ajouter = (ou: object, nom: string, value: unknown): void => {
    if (!(nom in ou)) Object.defineProperty(ou, nom, { configurable: true, writable: true, value });
  };
  ajouter(page, 'structuredClone', copier);
  ajouter(objets, 'hasOwn', aEnPropre);
  ajouter(listes, 'at', element);
  ajouter(listes, 'findLastIndex', rangDuDernier);
  if (dessin) ajouter(dessin, 'roundRect', rectangleArrondi);
}
completerNavigateur(globalThis, Object, Array.prototype, typeof CanvasRenderingContext2D === 'undefined' ? undefined : CanvasRenderingContext2D.prototype);
