/* ===== Exporter en vidéo, 2/4 : les cartons des génériques et la légende des tableaux =====
   Dessinés sur un canevas 2D par-dessus l'image de la 3D. Ce qui manque à un carton ou à une légende prend sa valeur d'origine. */
import { doux } from './montage.ts';

/** Choix proposés dans le panneau : valeur gardée, nom affiché */
export const CHOIX_VIDEO = {
  fonds: { salle: 'La salle en 3D', oeuvre: 'Un tableau', noir: 'Noir', blanc: 'Blanc' },
  effets: { fondu: 'Fondu', montee: 'Le texte monte', zoom: 'Zoom lent', aucun: 'Sans effet' },
  places: { centre: 'Au centre', haut: 'En haut', bas: 'En bas', gauche: 'À gauche', droite: 'À droite' },
  placesLegende: { 'bas-gauche': 'En bas à gauche', bas: 'En bas au centre', 'bas-droite': 'En bas à droite', 'haut-gauche': 'En haut à gauche', haut: 'En haut au centre', 'haut-droite': 'En haut à droite' },
  cadres: { aucun: 'Sans', boite: 'Boîte autour du texte', bandeau: 'Bandeau sur toute la largeur' },
  logos: { dessus: 'Au-dessus du texte', dessous: 'Au-dessous du texte', 'haut-gauche': 'En haut à gauche', 'haut-droite': 'En haut à droite', 'bas-gauche': 'En bas à gauche', 'bas-droite': 'En bas à droite' },
} as const;

/** nombre tapé ou relu d'un projet */
type Nombre = number | string | null | undefined;
/** Aspect d'un texte, commun aux cartons et à la légende */
export interface StyleTexte {
  readonly police?: string; readonly gras?: boolean; readonly taille?: Nombre; readonly couleur?: string; readonly place?: string;
  readonly contour?: Nombre; readonly contourCouleur?: string; readonly cadre?: string; readonly cadreCouleur?: string; readonly opacite?: Nombre;
}
export interface Carton extends StyleTexte {
  readonly titre?: string; readonly sous?: string; readonly duree?: number | string; readonly fond?: string; readonly effet?: string;
  /** tableau montré en fond */ readonly image?: string;
  readonly logo?: string; readonly logoPlace?: string; readonly logoTaille?: Nombre;
}
/** image décodée ; largeur nulle : elle n'a pas pu l'être */
type Image = Exclude<CanvasImageSource, SVGImageElement | VideoFrame>;
type Images = Readonly<Record<'fond' | 'logo', Image | null | undefined>>;
/** écriture à donner au canevas pour une police */
export type Fonte = (police: string, gras: boolean, taille: number) => string;
type Dessin = CanvasRenderingContext2D;
interface Boite { readonly x: number; readonly y: number; readonly l: number; readonly h: number }

export const teinteOuDefaut = (v: string | null | undefined, defaut: string): string => (v && /^#[0-9a-f]{6}$/i.test(v) ? v : defaut);
export const nombreBorne = (v: Nombre, min: number, max: number, defaut: number): number => (v !== '' && v !== null && Number.isFinite(Number(v)) ? Math.max(min, Math.min(max, Number(v))) : defaut);
/** texte coupé en lignes qui tiennent dans la largeur ; un mot trop long garde sa ligne */
export function couperLignes(texte: string, large: number, mesurer: (t: string) => number): string[] {
  return texte.split('\n').flatMap((par) => {
    const lignes: string[] = [];
    let l = '';
    for (const mot of par.split(/\s+/)) {
      const essai = l ? `${l} ${mot}` : mot;
      if (l && mesurer(essai) > large) { lignes.push(l); l = mot; } else l = essai;
    }
    return [...lignes, l];
  });
}
/** opacité d'un carton : monte et descend en une demi-seconde environ */
const voile = (k: number, d: number): number => Math.max(0, Math.min(1, (k * d) / 0.6, ((1 - k) * d) / 0.6));
const aUnFond = (s: StyleTexte): boolean => s.cadre === 'boite' || s.cadre === 'bandeau';

/** fond du texte : boîte autour du bloc, ou bandeau sur toute la largeur W ; u : centième du petit côté de l'image */
function dessinerFond(c: Dessin, style: StyleTexte, W: number, { x, y, l, h }: Boite, u: number): void {
  if (!aUnFond(style)) return;
  const opacite = c.globalAlpha;
  c.globalAlpha = (opacite * nombreBorne(style.opacite, 0, 100, 60)) / 100;
  c.fillStyle = teinteOuDefaut(style.cadreCouleur, '#0a0b0d');
  if (style.cadre === 'bandeau') c.fillRect(0, y - u * 2, W, h + u * 4);
  else {
    c.beginPath();
    c.roundRect(x - u * 2.5, y - u * 2, l + u * 5, h + u * 4, u * 1.2);
    c.fill();
  }
  c.globalAlpha = opacite;
}
/** une ligne de texte, avec son contour s'il y en a un (dessiné dessous : il n'épaissit pas les lettres) */
function ecrire(c: Dessin, style: StyleTexte, texte: string, x: number, y: number, u: number, large: number): void {
  const e = nombreBorne(style.contour, 0, 10, 0);
  if (e) {
    c.strokeStyle = teinteOuDefaut(style.contourCouleur, '#000000');
    c.lineWidth = e * u * 0.18;
    c.lineJoin = 'round';
    c.strokeText(texte, x, y, large);
  }
  c.fillText(texte, x, y, large);
}
const taillesDe = (i: Image): readonly [l: number, h: number] => [i.width, i.height];
function peindreFond(c: Dessin, W: number, H: number, carton: Carton, k: number, image: Image | null | undefined): void {
  if (carton.fond === 'noir' || carton.fond === 'blanc') {
    c.fillStyle = carton.fond === 'noir' ? '#0d0e10' : '#f7f6f3';
  } else {
    if (carton.fond === 'oeuvre' && image?.width) {
      const [l, h] = taillesDe(image), s = Math.max(W / l, H / h) * (carton.effet === 'zoom' ? 1 + 0.12 * k : 1);
      c.drawImage(image, (W - l * s) / 2, (H - h * s) / 2, l * s, h * s);
    }
    c.fillStyle = 'rgba(8,9,11,.45)';
  }
  c.fillRect(0, 0, W, H);
}
/** taille du logo : sa largeur réglée, mais 45 % de la hauteur de l'image au plus */
function tailleLogo(logo: Image | null, carton: Carton, H: number, u: number): readonly [l: number, h: number] {
  if (!logo) return [0, 0];
  const [l, h] = taillesDe(logo), lw = u * nombreBorne(carton.logoTaille, 5, 90, 25), lh = (lw * h) / l, r = Math.min(1, (H * 0.45) / lh);
  return [lw * r, lh * r];
}

interface Bloc { readonly lignes: readonly string[]; readonly taille: number; readonly font: string; readonly large: number; readonly interligne: number }
/** c : contexte 2D (W × H) ; k : avancement du plan, d : sa durée ; police : celle de la vidéo quand le carton n'en choisit pas */
export function dessinerCarton(c: Dessin, W: number, H: number, carton: Carton, k: number, d: number, images: Partial<Images>, police: string, fonte: Fonte): void {
  const u = Math.min(W, H) / 100, place = carton.place || 'centre', id = carton.police || police || 'georgia';
  const x = place === 'gauche' ? W * 0.08 : place === 'droite' ? W * 0.92 : W / 2, large = W * (place === 'gauche' || place === 'droite' ? 0.6 : 0.84);
  /* bord gauche d'un élément de largeur l, selon la place du texte */
  const gauche = (l: number): number => (place === 'gauche' ? x : place === 'droite' ? x - l : x - l / 2);
  c.save();
  peindreFond(c, W, H, carton, k, images.fond);
  const monte = carton.effet === 'montee' ? (1 - doux(Math.min(1, (k * d) / 1.2))) * u * 6 : 0, grossir = ((carton.effet === 'zoom' ? 1 + 0.05 * k : 1) * nombreBorne(carton.taille, 40, 250, 100)) / 100;
  let couleur = teinteOuDefaut(carton.couleur, '#ffffff');
  if (carton.fond === 'blanc' && couleur.toLowerCase() === '#ffffff' && !aUnFond(carton)) couleur = '#17181b';
  c.globalAlpha = carton.effet === 'aucun' ? 1 : voile(k, d);
  c.textAlign = place === 'gauche' ? 'left' : place === 'droite' ? 'right' : 'center';
  c.textBaseline = 'alphabetic';
  const bloc = (texte: string | undefined, taille: number, interligne: number, gras: boolean, penche: boolean): Bloc => {
    c.font = (penche && id === 'georgia' ? 'italic ' : '') + fonte(id, gras, taille);
    const mesurer = (t: string): number => c.measureText(t).width, lignes = texte ? couperLignes(texte, large, mesurer) : [];
    return { lignes, taille, font: c.font, interligne, large: Math.max(0, ...lignes.map((t) => Math.min(large, mesurer(t)))) };
  };
  const hauteur = (b: Bloc): number => b.lignes.length * b.taille * b.interligne;
  const titre = bloc(carton.titre, u * 8 * grossir, 1.18, !!carton.gras, false), sous = bloc(carton.sous, u * 3.6 * grossir, 1.35, false, true);
  const texteH = hauteur(titre) + (sous.lignes.length ? u * 3 + hauteur(sous) : 0);
  const logo = images.logo?.width ? images.logo : null, ou = carton.logoPlace || 'dessus', [lw, lh] = tailleLogo(logo, carton, H, u);
  const avecTexte = !!logo && (ou === 'dessus' || ou === 'dessous'), espace = texteH ? u * 4 : 0, haut = texteH + (avecTexte ? lh + espace : 0);
  let y = (place === 'bas' ? H - haut - u * 9 : place === 'haut' ? u * 9 : (H - haut) / 2) + monte;
  if (logo && !avecTexte) c.drawImage(logo, ou.endsWith('gauche') ? u * 5 : W - u * 5 - lw, ou.startsWith('haut') ? u * 5 : H - u * 5 - lh, lw, lh);
  if (avecTexte && ou === 'dessus') {
    c.drawImage(logo, gauche(lw), y, lw, lh);
    y += lh + espace;
  }
  const l = Math.max(titre.large, sous.large);
  if (texteH) dessinerFond(c, carton, W, { x: gauche(l), y, l, h: texteH }, u);
  for (const b of [titre, sous]) {
    if (b === sous && b.lignes.length) y += u * 3;
    c.font = b.font;
    c.fillStyle = couleur;
    for (const t of b.lignes) {
      y += b.taille * b.interligne;
      ecrire(c, carton, t, x, y - b.taille * (b.interligne - 1), u, large);
    }
  }
  if (avecTexte && ou === 'dessous') c.drawImage(logo, gauche(lw), y + espace, lw, lh);
  c.restore();
}

/** le titre et l'artiste pendant l'arrêt devant un tableau */
export function dessinerLegende(c: Dessin, W: number, H: number, titre: string, artiste: string, k: number, d: number, style: StyleTexte, police: string, fonte: Fonte): void {
  const opacite = Math.max(0, Math.min(1, (k * d - 0.4) / 0.6, ((1 - k) * d) / 0.6));
  if (!opacite || (!titre && !artiste)) return;
  const u = Math.min(W, H) / 100, f = nombreBorne(style.taille, 40, 250, 100) / 100, id = style.police || police || 'georgia', place = style.place || 'bas-gauche', large = W * 0.84, marge = u * 6;
  c.save();
  c.globalAlpha = opacite;
  c.textBaseline = 'alphabetic';
  const lignes = [{ t: titre, taille: u * 3.6 * f, gras: !!style.gras }, { t: artiste, taille: u * 2.6 * f, gras: false }].filter((o) => o.t).map((o) => {
    c.font = fonte(id, o.gras, o.taille);
    return { ...o, font: c.font, l: Math.min(large, c.measureText(o.t).width) };
  });
  const l = Math.max(...lignes.map((o) => o.l)), h = lignes.reduce((s, o) => s + o.taille * 1.3, 0);
  const aGauche = place.endsWith('gauche'), aDroite = place.endsWith('droite'), x = aGauche ? marge : aDroite ? W - marge - l : (W - l) / 2;
  let y = place.startsWith('haut') ? marge : H - marge - h;
  dessinerFond(c, style, W, { x, y, l, h }, u);
  c.textAlign = aGauche ? 'left' : aDroite ? 'right' : 'center';
  c.fillStyle = teinteOuDefaut(style.couleur, '#ffffff');
  for (const o of lignes) {
    c.font = o.font;
    y += o.taille * 1.3;
    ecrire(c, style, o.t, aGauche ? x : aDroite ? x + l : x + l / 2, y - o.taille * 0.3, u, large);
  }
  c.restore();
}
