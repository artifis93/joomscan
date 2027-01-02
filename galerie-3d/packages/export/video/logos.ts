/* ===== Exporter en vidéo : logos =====
   Un fichier PNG, JPG, WebP, SVG ou AI devient une image PNG à fond transparent, sans marges, de 1000 points au plus. */
import { enAdresse } from './polices.ts';

const MAX = 1000;
export interface Cadre { readonly x: number; readonly y: number; readonly l: number; readonly h: number }
/** Partie dessinée d'une image (rouge, vert, bleu, opacité) ; null si tout est transparent */
export function partieDessinee(points: ArrayLike<number>, large: number, haut: number): Cadre | null {
  let x0 = large, y0 = haut, x1 = -1, y1 = -1;
  for (let y = 0; y < haut; y++) for (let x = 0; x < large; x++) if ((points[(y * large + x) * 4 + 3] ?? 0) > 8) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = y;
  }
  return x1 < 0 ? null : { x: x0, y: y0, l: x1 - x0 + 1, h: y1 - y0 + 1 };
}
/** Taille d'un SVG d'après son cadre, sinon ses dimensions ; cadre : celui à écrire quand il manque */
export function tailleSvg(viewBox: string | null, width: string | null, height: string | null): { readonly l: number; readonly h: number; readonly cadre: string | null } {
  const [, , vl = 0, vh = 0] = (viewBox ?? '').split(/[\s,]+/).map(Number), lue = (v: string | null): number => parseFloat(v ?? '') || 300;
  const w = vl > 0 ? vl : lue(width), h = vh > 0 ? vh : lue(height), k = MAX / Math.max(w, h);
  return { l: Math.round(w * k), h: Math.round(h * k), cadre: vl > 0 ? null : `0 0 ${w} ${h}` };
}

interface Vue { readonly width: number; readonly height: number }
/** ce qui est utilisé de pdf.js */
export interface LecteurPdf {
  getDocument: (o: { data: Uint8Array; isEvalSupported: boolean }) => { readonly promise: Promise<{
    getPage: (n: number) => Promise<{ getViewport: (o: { scale: number }) => Vue; render: (o: { canvasContext: CanvasRenderingContext2D; viewport: Vue; background: string }) => { readonly promise: Promise<unknown> } }>;
    destroy: () => Promise<unknown>;
  }> };
}
type Toile = readonly [HTMLCanvasElement, CanvasRenderingContext2D];
function toile(l: number, h: number): Toile {
  const t = document.createElement('canvas');
  t.width = l; t.height = h;
  const c = t.getContext('2d');
  if (!c) throw new Error('mémoire insuffisante pour dessiner le logo');
  return [t, c];
}
async function depuisPdf(fichier: File, lecteur: LecteurPdf): Promise<Toile> {
  const doc = await lecteur.getDocument({ data: new Uint8Array(await fichier.arrayBuffer()), isEvalSupported: false }).promise;
  try {
    const page = await doc.getPage(1), base = page.getViewport({ scale: 1 }), viewport = page.getViewport({ scale: MAX / Math.max(base.width, base.height) });
    const t = toile(Math.ceil(viewport.width), Math.ceil(viewport.height));
    await page.render({ canvasContext: t[1], viewport, background: 'rgba(0,0,0,0)' }).promise;
    return t;
  } finally { await doc.destroy(); }
}
/** un SVG sans taille n'aurait aucune dimension : on lui donne celle de son cadre */
async function adresseSvg(fichier: File): Promise<string> {
  const x = new DOMParser().parseFromString(await fichier.text(), 'image/svg+xml'), r = x.documentElement;
  if (r.nodeName !== 'svg') throw new Error('fichier SVG illisible');
  const t = tailleSvg(r.getAttribute('viewBox'), r.getAttribute('width'), r.getAttribute('height'));
  if (t.cadre) r.setAttribute('viewBox', t.cadre);
  r.setAttribute('width', String(t.l));
  r.setAttribute('height', String(t.h));
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(x))}`;
}
async function depuisImage(src: string): Promise<Toile> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight)), t = toile(Math.max(1, Math.round(img.naturalWidth * k)), Math.max(1, Math.round(img.naturalHeight * k)));
  t[1].drawImage(img, 0, 0, t[0].width, t[0].height);
  return t;
}
/** lecteurPdf : chargé seulement pour un fichier .ai ou .pdf */
export async function lireLogo(fichier: File, lecteurPdf: () => LecteurPdf): Promise<string> {
  if (fichier.size > 15e6) throw new Error('fichier de plus de 15 Mo');
  const nom = fichier.name.toLowerCase(), pdf = new TextDecoder().decode(await fichier.slice(0, 1024).arrayBuffer()).includes('%PDF');
  if (!pdf && /\.(ai|eps|pdf)$/.test(nom)) throw new Error('ce fichier .ai n’a pas été enregistré avec « Créer un fichier compatible PDF »');
  const [t, c] = pdf ? await depuisPdf(fichier, lecteurPdf()) : await depuisImage(nom.endsWith('.svg') ? await adresseSvg(fichier) : await enAdresse(fichier));
  const p = partieDessinee(c.getImageData(0, 0, t.width, t.height).data, t.width, t.height);
  if (!p) throw new Error('le dessin est vide');
  const [rogne, r] = toile(p.l, p.h);
  r.drawImage(t, -p.x, -p.y);
  return rogne.toDataURL('image/png');
}
