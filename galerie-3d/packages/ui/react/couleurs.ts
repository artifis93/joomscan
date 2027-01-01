/* Codes de couleur tapés par l'utilisateur, et carrés proposés */
export const PALETTE: readonly string[] = ['#ffffff', '#f3f1ec', '#e4e2dc', '#c9c6bf', '#8f8c86', '#4a4a4a', '#141414', '#d8b48c', '#a8744a', '#8a5a45', '#6b8f71', '#4f7cac', '#c2503c', '#e0b83c'];

/** « #abc », « a1b2c3 », « 12, 34, 56 » ou « rgb(12 34 56) » → « #rrggbb » ; null : pas une couleur */
export function lireCouleur(texte: string | null | undefined): string | null {
  const t = (texte ?? '').trim();
  const hexa = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t)?.[1];
  if (hexa) return `#${(hexa.length === 3 ? hexa.replace(/./g, '$&$&') : hexa).toLowerCase()}`;
  const rvb = /^(?:rgb\()?\s*(\d{1,3})\s*[,;\s]\s*(\d{1,3})\s*[,;\s]\s*(\d{1,3})\s*\)?$/i.exec(t);
  return rvb ? `#${rvb.slice(1).map((n) => Math.min(255, Number(n)).toString(16).padStart(2, '0')).join('')}` : null;
}
/** « #rrggbb » → « 12, 34, 56 » */
export function codeRvb(couleur: string): string {
  const n = parseInt(couleur.slice(1), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255].join(', ');
}
