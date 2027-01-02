/* ===== Exporter en vidéo : polices =====
   Les polices sont dans la page (script « polices3d ») et ne sont chargées que si on les choisit : rien n'est demandé à un autre site. */

/** identifiant, nom affiché, épaisseur de la version grasse (0 : la police n'en a qu'une, déjà forte) */
type Famille = readonly [id: string, nom: string, gras: number];
/** Polices proposées, rangées par usage */
export const POLICES: readonly (readonly [usage: string, familles: readonly Famille[]])[] = [
  ['Classique (celle d’origine)', [['georgia', 'Georgia', 700]]],
  ['Sous-titres et texte courant', [['roboto', 'Roboto', 700], ['inter', 'Inter', 700], ['open-sans', 'Open Sans', 700], ['source-sans-3', 'Source Sans 3', 700], ['noto-sans', 'Noto Sans', 700], ['lato', 'Lato', 700], ['dm-sans', 'DM Sans', 700]]],
  ['Titres et sous-titres', [['montserrat', 'Montserrat', 800], ['poppins', 'Poppins', 700], ['work-sans', 'Work Sans', 700], ['plus-jakarta-sans', 'Plus Jakarta Sans', 700], ['manrope', 'Manrope', 700], ['outfit', 'Outfit', 700]]],
  ['Titres percutants', [['oswald', 'Oswald', 700], ['bebas-neue', 'Bebas Neue', 0], ['anton', 'Anton', 0], ['archivo', 'Archivo', 700], ['archivo-black', 'Archivo Black', 0], ['space-grotesk', 'Space Grotesk', 700], ['barlow', 'Barlow', 700], ['barlow-condensed', 'Barlow Condensed', 700]]],
];
const GRAS = new Map(POLICES.flatMap(([, familles]) => familles).map(([id, , gras]) => [id, gras]));
/** lettres contenues dans chaque fichier de police */
const ALPHABETS: Readonly<Record<string, string>> = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
  cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',
  greek: 'U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF',
};

/** Police importée par l'utilisateur, gardée avec l'exposition (data : adresse « data: ») */
export interface PoliceImportee { readonly id: string; readonly nom: string; readonly data: string }
export interface SourcePolices {
  /** contenu du script « polices3d » : « nom.poids.alphabet » → fichier en base64 */ readonly fichiers: () => string;
  readonly importees: () => readonly PoliceImportee[];
  readonly signaler: (ou: string, e: unknown) => void;
}
export interface Polices {
  /** écriture à donner au canevas */ readonly fonte: (id: string, gras: boolean, taille: number) => string;
  /** charge une police une fois ; une police illisible est signalée et n'empêche pas la vidéo */ readonly charger: (id: string) => Promise<void>;
}

const octets = (b64: string): ArrayBuffer => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
const nomInterne = (id: string): string => `g3dv-${id}`;

export function creerPolices({ fichiers, importees, signaler }: SourcePolices): Polices {
  const chargees = new Map<string, Promise<void>>(), importee = (id: string): PoliceImportee | undefined => importees().find((p) => p.id === id);
  let donnees: Readonly<Record<string, string>> | undefined;
  const faces = (id: string): FontFace[] => {
    if (!GRAS.has(id)) {
      const p = importee(id);
      return p ? [new FontFace(nomInterne(id), octets(p.data.slice(p.data.indexOf(',') + 1)))] : [];
    }
    donnees ??= JSON.parse(fichiers()) as Readonly<Record<string, string>>;
    return Object.entries(donnees).map(([cle, b64]) => ({ cle: cle.split('.'), b64 })).filter(({ cle }) => cle[0] === id)
      .map(({ cle: [, poids = '400', alphabet = ''], b64 }) => new FontFace(nomInterne(id), octets(b64), { weight: poids, unicodeRange: ALPHABETS[alphabet] ?? 'U+0-10FFFF' }));
  };
  const lire = async (id: string): Promise<void> => {
    try { await Promise.all(faces(id).map(async (f) => { await f.load(); document.fonts.add(f); })); }
    catch (e) { signaler(`police ${id}`, e); }
  };
  return {
    fonte(id, gras, taille) {
      if (id === 'georgia') return `${gras ? 700 : 400} ${taille}px Georgia, "Times New Roman", serif`;
      const epaisseur = GRAS.get(id), connue = epaisseur !== undefined || importee(id) !== undefined;
      return `${gras ? (epaisseur ?? 700) || 400 : 400} ${taille}px "${nomInterne(connue ? id : 'absente')}", system-ui, sans-serif`;
    },
    charger(id) {
      if (id === 'georgia') return Promise.resolve();
      const deja = chargees.get(id), p = deja ?? lire(id);
      if (!deja) chargees.set(id, p);
      return p;
    },
  };
}

/** Contenu d'un fichier choisi sur l'appareil, en adresse « data: » */
export const enAdresse = (f: Blob): Promise<string> => new Promise((ok, non) => {
  const l = new FileReader();
  l.onload = () => { ok(l.result as string); };
  l.onerror = () => { non(l.error ?? new Error('fichier illisible')); };
  l.readAsDataURL(f);
});
/** Importe une police : essayée avant d'être gardée */
export async function importerPolice(fichier: File): Promise<PoliceImportee> {
  if (fichier.size > 2e6) throw new Error('fichier de plus de 2 Mo');
  await new FontFace('g3dv-essai', await fichier.arrayBuffer()).load();
  return { id: `perso-${Date.now().toString(36)}`, nom: fichier.name.replace(/\.\w+$/, ''), data: await enAdresse(fichier) };
}
