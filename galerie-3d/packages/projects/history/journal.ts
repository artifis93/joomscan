/* Historique d'un éditeur (plan 2D) : chaque action est un état ; on revient à l'un d'eux, ou à un instantané gardé à part. Aucun affichage. */

/** s : l'état ; cl : ce qui l'accompagne ; l : nom ; t : heure ; im : vignette */
export interface Etape { readonly s: string; readonly cl: string; readonly l: string; readonly t: string; readonly im: string }
const MARQUE = /@@g3dimg(\d+)@@/g;

export class Journal {
  L: Etape[] = [];
  /** état affiché ; −1 : aucun */ cur = -1;
  snaps: Etape[] = [];
  /* les images ne sont gardées qu'une fois : chaque état n'en garde qu'une référence */
  private readonly memoire = new Map<number, string>();
  private readonly cles = new Map<string, number>();
  private derniere = 0;
  private readonly maxi: number;
  constructor(maxi = 50) { this.maxi = maxi; }
  get courant(): Etape | undefined { return this.L[this.cur]; }
  /** nombre d'images gardées */ images(): number { return this.memoire.size; }

  ranger(t: string): string {
    return t.replace(/data:[^"\\]{2000,}/g, (u) => {
      let k = this.cles.get(u);
      if (k === undefined) { k = ++this.derniere; this.memoire.set(k, u); this.cles.set(u, k); }
      return `@@g3dimg${String(k)}@@`;
    });
  }
  deplier(t: string): string { return t.replace(MARQUE, (m, k) => this.memoire.get(Number(k)) ?? m); }
  /** une image qu'aucun état ni instantané ne montre plus est oubliée */
  private trier(): void {
    if (this.memoire.size === 0) return;
    const vues = new Set([...this.L, ...this.snaps].flatMap((e) => [...(e.s + e.cl).matchAll(MARQUE)].map((m) => Number(m[1]))));
    for (const [k, u] of this.memoire) if (!vues.has(k)) { this.memoire.delete(k); this.cles.delete(u); }
  }
  /** nouvel état après l'état affiché : ceux qui le suivaient (annulés) sont oubliés, et les plus anciens au-delà du nombre gardé */
  ajouter(e: Etape): void {
    this.L = [...this.L.slice(0, this.cur + 1), e].slice(-this.maxi);
    this.cur = this.L.length - 1;
    this.trier();
  }
  /** repart de ce seul état ; les instantanés restent */
  recommencer(e: Etape): void { this.L = [e]; this.cur = 0; this.trier(); }
  /** garde l'état affiché à part ; image : sa vignette d'aujourd'hui */
  garder(image: string): void {
    const e = this.courant;
    if (e) this.snaps.push({ ...e, l: `Instantané ${String(this.snaps.length + 1)}`, im: image });
  }
  /** oublie l'état i et ceux qui le suivent */
  couper(i: number): void { this.L = this.L.slice(0, i); this.cur = Math.min(this.cur, this.L.length - 1); this.trier(); }
  vider(): void { this.L = []; this.cur = -1; this.snaps = []; this.memoire.clear(); this.cles.clear(); }
}

type Liste = readonly Readonly<Record<string, unknown>>[];
interface Etat { readonly p: string; readonly w: Liste; readonly b?: Liste; readonly h?: number }
const pareil = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
function actionFenetre(a: Liste, b: Liste, geste: string | null): string {
  if (b.length !== a.length) return b.length > a.length ? 'Ajouter une fenêtre' : 'Supprimer une fenêtre';
  if (geste?.startsWith('Fenêtre :')) return geste;
  const i = b.findIndex((w, k) => !pareil(w, a[k])), u = a[i], v = b[i];
  if (!u || !v) return 'Modifier une fenêtre';
  return u['w'] !== v['w'] ? 'Largeur de la fenêtre' : u['e'] !== v['e'] ? 'Fenêtre sur un autre mur' : u['a'] !== v['a'] ? 'Déplacer la fenêtre' : 'Modifier une fenêtre';
}
function actionCube(a: Liste, b: Liste, geste: string | null): string {
  if (b.length < a.length) return geste?.startsWith('Supprimer :') ? geste : 'Supprimer : cube';
  if (b.length > a.length) return 'Ajouter : cube';
  return geste && /cube|objets/i.test(geste) ? geste : 'Déplacer : cube';
}
/** Nom d'une action, déduit de ce qui change entre deux états ; geste : ce que la souris ou le bouton a annoncé */
export function nommerAction(avant: string, apres: string, geste: string | null): string {
  const a = JSON.parse(avant) as Etat, b = JSON.parse(apres) as Etat;
  if (a.h !== b.h) return `Hauteur des murs : ${String(b.h).replace('.', ',')} m`;
  if (a.p === b.p) return pareil(a.w, b.w) && !pareil(a.b ?? [], b.b ?? []) ? actionCube(a.b ?? [], b.b ?? [], geste) : actionFenetre(a.w, b.w, geste);
  if (geste) return geste;
  const pa = JSON.parse(a.p) as { r: unknown[]; d: unknown }, pb = JSON.parse(b.p) as typeof pa;
  return pb.r.length > pa.r.length ? 'Nouvelle forme' : pb.r.length < pa.r.length ? 'Supprimer' : pareil(pa.d, pb.d) ? 'Modification' : 'Ouverture';
}
