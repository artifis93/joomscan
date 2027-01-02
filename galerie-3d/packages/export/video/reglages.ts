/* ===== Exporter en vidéo : réglages gardés avec l'exposition (S.video) et textes de la fenêtre ===== */
import type { Carton, StyleTexte } from './cartons.ts';
import { choisirCodec, DESTINATIONS, type Codec } from './encodage.ts';
import { dureeDite, repereVideo, VITESSES, type Montage } from './montage.ts';
import type { PoliceImportee } from './polices.ts';

export interface ReglagesVideo {
  /** police de toute la vidéo */ readonly police: string; readonly polices: readonly PoliceImportee[];
  /** texte écrit sous les tableaux */ readonly leg: StyleTexte; readonly legendes: boolean;
  readonly dest: string; readonly codec: string;
  /** secondes devant un tableau */ readonly duree: number; readonly vitesse: string; /** tableaux non filmés */ readonly exclus: readonly string[];
  /** commentaires audio des tableaux */ readonly sons: boolean; /** de 0 à 1 */ readonly volume: number;
  /** adresse de la galerie */ readonly lien: string;
  /** cartons d'ouverture et de fin */ readonly gen: readonly Carton[]; readonly fin: readonly Carton[];
}
/** aspect d'un texte quand rien n'est réglé */
export type StyleComplet = { readonly [C in 'taille' | 'contour' | 'opacite']: number } & { readonly [C in 'couleur' | 'contourCouleur' | 'cadre' | 'cadreCouleur']: string };
export const STYLE_CARTON: StyleComplet = { taille: 100, couleur: '#ffffff', contour: 0, contourCouleur: '#000000', cadre: 'aucun', cadreCouleur: '#0a0b0d', opacite: 60 };
export const STYLE_LEGENDE: StyleComplet = { ...STYLE_CARTON, cadre: 'boite', opacite: 62 };
export const cartonNeuf = (): Carton => ({ titre: 'Nouveau carton', sous: '', duree: 4, fond: 'noir', effet: 'fondu', couleur: '#ffffff', place: 'centre' });

const neufs = (titre: string): ReglagesVideo => ({
  police: 'georgia', polices: [], leg: { police: '', gras: false, ...STYLE_LEGENDE, place: 'bas-gauche' }, dest: 'youtube', codec: 'auto', duree: 6, vitesse: 'normale', legendes: true, sons: true, volume: 0.6, lien: '', exclus: [],
  gen: [{ titre: titre || 'Galerie 3D', sous: 'Exposition', duree: 4, fond: 'salle', effet: 'montee', couleur: '#ffffff', place: 'centre' }],
  fin: [{ titre: 'Merci de votre visite', sous: '', duree: 3, fond: 'noir', effet: 'fondu', couleur: '#ffffff', place: 'centre' }, { titre: 'Visitez la galerie en 3D', sous: '', duree: 5, fond: 'salle', effet: 'fondu', couleur: '#ffffff', place: 'centre' }],
});
type Objet = Record<string, unknown>;
const estObjet = (v: unknown): v is Objet => !!v && typeof v === 'object' && !Array.isArray(v);
const memeGenre = (a: unknown, b: unknown): boolean => typeof a === typeof b && Array.isArray(a) === Array.isArray(b) && a !== null;
function completer(o: Objet, modele: object): void {
  for (const [cle, v] of Object.entries(modele)) if (!memeGenre(o[cle], v)) o[cle] = v;
}
const estPolice = (p: unknown): boolean => estObjet(p) && typeof p['id'] === 'string' && typeof p['nom'] === 'string' && typeof p['data'] === 'string' && p['data'].startsWith('data:');
/** Réglages lus dans le projet, complétés et remis dans des valeurs utilisables (fichier modifié à la main).
    L'objet reçu est complété sur place, pas remplacé : c'est celui que le projet enregistre */
export function completerReglages(lus: unknown, titre: string): ReglagesVideo {
  const r: Objet = estObjet(lus) ? lus : {};
  completer(r, neufs(titre));
  if (!Object.hasOwn(DESTINATIONS, String(r['dest']))) r['dest'] = 'youtube';
  if (!Object.hasOwn(VITESSES, String(r['vitesse']))) r['vitesse'] = 'normale';
  r['duree'] = Math.max(1, Math.min(600, Number(r['duree']) || 6));
  completer(r['leg'] as Objet, neufs('').leg);
  r['polices'] = (r['polices'] as unknown[]).filter(estPolice);
  r['exclus'] = (r['exclus'] as unknown[]).filter((id) => typeof id === 'string');
  for (const cle of ['gen', 'fin']) {
    const cartons = (r[cle] as unknown[]).filter(estObjet);
    for (const c of cartons) if (!(typeof c['logo'] === 'string' && c['logo'].startsWith('data:image/png;base64,'))) delete c['logo'];
    r[cle] = cartons;
  }
  return r as unknown as ReglagesVideo;
}

/** Texte prêt à coller sous la vidéo : titre, lien, et les chapitres (YouTube : le premier à 0:00, au moins 10 s entre deux) */
export function descriptionVideo(m: Montage, titre: string, lien: string): string {
  const chapitres = ['0:00 Générique'];
  let dernier = 0;
  for (const p of m.plans) {
    if (p.type !== 'arret' || !p.nom?.titre || p.t0 - dernier < 10) continue;
    chapitres.push(`${repereVideo(p.t0)} ${p.nom.titre}${p.nom.artiste ? ` — ${p.nom.artiste}` : ''}`);
    dernier = p.t0;
  }
  return `${titre || 'Galerie 3D'} — visite de l’exposition\n${lien ? `\nVisiter la galerie en 3D : ${lien}\n` : ''}${chapitres.length > 2 ? `\n${chapitres.join('\n')}\n` : ''}`;
}
export const VIDEO_IMPOSSIBLE = 'Ce navigateur ne sait pas créer de vidéo : ouvrez la galerie avec Chrome, Edge ou Safari à jour, sur un ordinateur.';
/** Ce que l'appareil fabriquera, dit à l'auteur */
export function phraseCodec(possibles: readonly Codec[], voulu: string): string {
  const c = choisirCodec(possibles, voulu);
  if (!c) return VIDEO_IMPOSSIBLE;
  if (c.id === 'h265') return 'La vidéo sera en H.265 : même qualité qu’en H.264 pour un fichier plus petit.';
  return `${voulu === 'h265' ? 'Cet appareil ne sait pas fabriquer du H.265 : la vidéo' : 'La vidéo'} sera en ${c.nom}${possibles.some((x) => x.id === 'h265') ? '' : ' (le H.265 demande en général un Mac ou un PC récent avec Chrome ou Safari)'}. YouTube et les réseaux sociaux l’acceptent.`;
}
/** sons : fichier fini ; null, aucun son à mettre */
export const phraseFin = (duree: number, octets: number, codec: string, son: 'mis' | 'impossible' | null): string =>
  `Vidéo prête : ${dureeDite(duree)}, ${(octets / 1e6).toFixed(1)} Mo, ${codec}${son === 'mis' ? ', avec le son' : son ? ' — SANS le son : cet appareil ne sait pas l’encoder' : ', sans son'}.`;
