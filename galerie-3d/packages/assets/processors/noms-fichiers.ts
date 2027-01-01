/* Ce que dit le nom d'un fichier image : numéro d'ordre, titre, année et dimensions. */

/** dimensions en cm écrites dans un texte : « 65 x 55 cm », « 65,5x55x3 cm » */
export const DIMENSIONS = /(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)(?:\s*[x×]\s*\d+(?:[.,]\d+)?)?\s*cm\b/i;

export interface Infos { readonly titre: string; readonly year: string; readonly taille: string }
/** n : Infinity sans numéro */
export interface Numerote extends Infos { readonly n: number }

const ANNEE = '((?:1[4-9]|20)\\d\\d(?:\\s?[-–/]\\s?(?:1[4-9]|20)\\d\\d)?)', ANNEE_APRES = new RegExp(`^[\\s,;–—-]*${ANNEE}(?!\\d)`), ANNEE_AVANT = new RegExp(`^(.*?)[\\s,;–—-]+${ANNEE}[\\s,;–—-]*$`);
/* « IMG_2019 » est un numéro d'appareil photo, pas une année */
const APPAREIL = /^(img|dsc[nf]?|pxl|photo|image|scan|mvi|vid|p)$/i;
const net = (s: string): string => s.replace(/^[\s,;–—-]+|[\s,;–—-]+$/g, '');

/** « NOM, 2026 65x55cm » → titre, année, dimensions ; aussi « NOM-65x55cm-2026 », « NOM_2026_65x55cm », et « NOM, 2026 65x55cm, Paris » (lieu rangé avec les
    dimensions). Sans dimensions ni année reconnues, le titre est le nom tel quel */
export function infosNom(brut: string): Infos {
  /* « (1) » à la fin : copie du même fichier */
  const t = brut.replace(/_+/g, ' ').replace(/\s*\(\d+\)$/, ''), m = DIMENSIONS.exec(t);
  let avant = m ? t.slice(0, m.index) : t, apres = m ? t.slice(m.index + m[0].length) : '', year = '', lieu = '';
  const q = ANNEE_APRES.exec(apres), r = q ? null : ANNEE_AVANT.exec(avant);
  if (q) {
    year = q[1] ?? '';
    apres = apres.slice(q[0].length);
  } else if (r && (m || (/\p{L}/u.test(r[1] ?? '') && !APPAREIL.test(net(r[1] ?? ''))))) {
    avant = r[1] ?? '';
    year = r[2] ?? '';
  }
  if (!m && !year) return { titre: brut, year: '', taille: '' };
  const l = /^\s*,\s*(.*\p{L}.*)$/u.exec(apres);
  if (l) {
    lieu = net(l[1] ?? '');
    apres = '';
  }
  return { titre: [net(avant), net(apres)].filter(Boolean).join(' '), year, taille: m ? m[0] + (lieu ? `, ${lieu}` : '') : '' };
}
/** Fichier numéroté : « 00-nom.jpg », « 01_nom.jpg », « 02 nom.jpg »… Une date (« 24-12-2025 ») ou une année (« 2019-nom ») n'est pas un numéro ;
    « 12 roses » non plus : devant un simple espace, il faut un zéro (« 01 nom »), d'autres fichiers écrits ainsi dans le même lot (zero), ou le nom complet
    « 12 NOM, 2026 65x55cm » */
export function nomNumerote(nom: string, zero = false): Numerote {
  const t = nom.replace(/\.[^.]+$/, '').trim(), date = /^\d{1,2}[-_. ]\d{1,2}[-_. ]\d{2,4}(\D|$)/.test(t), complet = (i: Infos): boolean => !!(i.year && i.taille),
    m = /^(\d{1,3})$/.exec(t) ?? (date ? null : /^(\d{1,3})\s*[-–_.)]+\s*(.*)$/.exec(t) ?? (zero || complet(infosNom(t)) ? /^(\d{1,3})\s+(.+)$/ : /^(0\d{0,2})\s+(.+)$/).exec(t));
  return { n: m ? Number(m[1]) : Infinity, ...infosNom(m?.[2] || t) };
}
/** range les fichiers par numéro (sans numéro : à la fin, dans l'ordre reçu) ; null si moins de deux sont numérotés */
export function listeNumerotee<F extends { readonly name: string }>(fichiers: readonly F[]): (Numerote & { readonly f: F; readonly i: number })[] | null {
  const zero = fichiers.some((f) => /^0\d{0,2}\s/.test(f.name.trim())), L = fichiers.map((f, i) => ({ f, i, ...nomNumerote(f.name, zero) }));
  if (L.filter((o) => o.n < Infinity).length < 2) return null;
  const parNom = (p: F, q: F): number => p.name.localeCompare(q.name, 'fr', { numeric: true });
  return L.sort((p, q) => (p.n === q.n ? (p.n < Infinity ? parNom(p.f, q.f) : 0) || p.i - q.i : p.n - q.n));
}
