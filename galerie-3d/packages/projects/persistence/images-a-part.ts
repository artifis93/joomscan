/* Images d'une exposition, gardées une seule fois à part : le texte n'en garde que la référence. Sert à la sauvegarde automatique (qui n'écrit alors que ce qui a
   changé) et à « Annuler ». Deux textes sont égaux si et seulement si les expositions le sont. */
const REFERENCE = '\u0001img:', LONG = 2000;

/** numéros des images dont ce texte a besoin */
export const references = (t: string | null | undefined): Set<string> => new Set([...(t ?? '').matchAll(/"\\u0001img:([^"]+)"/g)].map((m) => m[1] ?? ''));
/** l'exposition, images remises en place ; perdues : nombre d'images introuvables, laissées vides */
export function remettreImages(t: string, image: (id: string) => string | undefined): { readonly j: unknown; readonly perdues: number } {
  let perdues = 0;
  const j: unknown = JSON.parse(t, (_, v: unknown) => {
    if (typeof v !== 'string' || !v.startsWith(REFERENCE)) return v;
    const x = image(v.slice(REFERENCE.length));
    if (x === undefined) perdues++;
    return x ?? '';
  });
  return { j, perdues };
}
export class ImagesAPart {
  private readonly parContenu = new Map<string, string>();
  private readonly parNumero = new Map<string, string>();
  private derniere = 0;
  private readonly session: string;
  /** session : début des numéros, différent à chaque page ouverte si les images vont dans une base commune */
  constructor(session = '') { this.session = session; }
  get nombre(): number { return this.parNumero.size; }
  /** texte de l'exposition, sans ses images */
  alleger(exposition: unknown): string {
    return JSON.stringify(exposition, (_, v: unknown) => {
      if (typeof v !== 'string' || v.length < LONG) return v;
      let id = this.parContenu.get(v);
      if (id === undefined) { id = this.session + String(++this.derniere); this.parContenu.set(v, id); this.parNumero.set(id, v); }
      return REFERENCE + id;
    });
  }
  remettre(t: string): { readonly j: unknown; readonly perdues: number } { return remettreImages(t, (id) => this.parNumero.get(id)); }
  /** images de ce texte, par numéro */
  de(t: string): Map<string, string> {
    return new Map([...references(t)].flatMap((id) => { const x = this.parNumero.get(id); return x === undefined ? [] : [[id, x] as const]; }));
  }
  /** oublie les images qu'aucun de ces textes ne montre */
  garder(textes: readonly (string | null | undefined)[]): void {
    const vues = new Set(textes.flatMap((t) => [...references(t)]));
    for (const [id, x] of this.parNumero) if (!vues.has(id)) { this.parNumero.delete(id); this.parContenu.delete(x); }
  }
}
