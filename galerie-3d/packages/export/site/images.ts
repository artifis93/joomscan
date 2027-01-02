/* Images et sons du dossier publié : des fichiers à part (img/) plutôt que dans expo.json. Le chargement est plus rapide et le navigateur les garde. */
import type { FichierZip } from '../../projects/index.ts';

/** Nom tiré du contenu (empreinte de 53 bits) : la même image garde son nom d'une publication à l'autre, une autre image en a un autre.
    Numérotées 1, 2, 3…, un visiteur déjà venu pouvait revoir l'ancienne image, gardée par son navigateur, sous le titre d'une autre. */
export function empreinte(texte: string): string {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < texte.length; i++) {
    const c = texte.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909);
  b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0');
}

type Objet = Record<string, unknown>;
const estObjet = (v: unknown): v is Objet => !!v && typeof v === 'object';
/** Remplace, partout dans l'objet, les textes qui répondent à « concerne » */
async function remplacer(objet: Objet, concerne: (v: string) => boolean, par: (v: string) => string | Promise<string>): Promise<void> {
  for (const cle of Object.keys(objet)) {
    const v = objet[cle];
    if (typeof v === 'string') { if (concerne(v)) objet[cle] = await par(v); }
    else if (estObjet(v)) await remplacer(v, concerne, par);
  }
}

const MEDIA = /^data:(image\/(jpeg|png|webp|gif)|audio\/mpeg);base64,/;
/** Sort les images et les sons de l'exposition ; une image illisible reste où elle est, et elle est signalée */
export async function separerImages(expo: string, signaler: (e: unknown) => void): Promise<{ readonly json: string; readonly fichiers: readonly FichierZip[] }> {
  const j = JSON.parse(expo) as Objet, fichiers: FichierZip[] = [], vus = new Map<string, string>();
  await remplacer(j, (v) => MEDIA.test(v) && v.length > 4000, (v) => {
    const deja = vus.get(v);
    if (deja) return deja;
    try {
      const type = v.slice(v.indexOf('/') + 1, v.indexOf(';')).replace('jpeg', 'jpg').replace('mpeg', 'mp3'), name = `img/${empreinte(v)}.${type}`;
      fichiers.push({ name, data: Uint8Array.from(atob(v.slice(v.indexOf(',') + 1)), (c) => c.charCodeAt(0)) });
      vus.set(v, name);
      return name;
    } catch (e) { signaler(e); return v; }
  });
  return { json: JSON.stringify(j), fichiers };
}

/** Réduit les grandes images de l'exposition (les originaux du projet ne changent pas) ; une image que la réduction n'allège pas est gardée telle quelle */
export async function allegerImages(expo: string, reduire: (source: string) => Promise<string>, signaler: (e: unknown) => void): Promise<string> {
  const j = JSON.parse(expo) as Objet, faites = new Map<string, string>();
  if (estObjet(j['S'])) delete j['S']['layer'];
  await remplacer(j, (v) => v.startsWith('data:image/') && v.length > 60000, async (v) => {
    const deja = faites.get(v);
    if (deja) return deja;
    let r = v;
    try {
      const petite = await reduire(v);
      if (petite.length < v.length) r = petite;
    } catch (e) { signaler(e); }
    faites.set(v, r);
    return r;
  });
  return JSON.stringify(j);
}
