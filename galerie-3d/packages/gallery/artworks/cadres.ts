/* Cadres des tableaux : 20 modèles, chacun décrit par son profil (la coupe de la moulure) et par ses ornements en relief.
   Seulement des calculs : formes en 3D et vignettes du choix. Les matières sont dans cadres-matieres.js.
   u : du bord intérieur (0) au bord extérieur (1) ; hauteurs : part de la profondeur du cadre (1 = le point le plus haut). */

export type Famille = 'Modernes' | 'Anciens';
/** relief d'un ornement (0 à 1) : s, place le long du motif (un motif par unité) ; t, de 0 à 1 en travers de la bande */
type Ornement = (s: number, t: number) => number;
interface Bande { readonly u0: number; readonly u1: number; /** longueur d'un motif, en largeurs de cadre */ readonly pas: number; /** relief, en largeurs de cadre */ readonly haut: number; readonly orn: Ornement }
/** morceau de profil sans arête : [u, hauteur] */
type Trait = readonly (readonly [number, number])[];
/** ornement d'angle ou de milieu : L, distance au coin intérieur le long du côté, en largeurs (négative au-delà du coin) */
type Motif = (L: number, u: number) => number;
export interface Modele {
  readonly cle: string; readonly nom: string; readonly famille: Famille;
  /** largeur et profondeur conseillées (cm), finition conseillée */
  readonly f: number; readonly t: number; readonly fin: string;
  readonly profil: readonly Trait[];
  readonly bandes?: readonly Bande[];
  readonly coins?: { readonly haut: number; readonly forme: Motif }; readonly milieux?: { readonly haut: number; readonly forme: Motif };
  /** le bord extérieur rentre entre les angles et les milieux, en part de la largeur */
  readonly chantourne?: number;
}
/** réglages d'un cadre, gardés avec l'œuvre (cd) ; absents : valeurs du modèle */
export interface Cadre { readonly t: string; readonly fi?: string; /** relief, patine, reflets, brillance (%) */ readonly re?: number; readonly pa?: number; readonly rf?: number; readonly br?: number }

const PI = Math.PI, borner = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v)), doux = (v: number): number => { const x = borner(v); return x * x * (3 - 2 * x); };
/* ---------- morceaux de profil ---------- */
const droit = (u0: number, h0: number, u1: number, h1: number, n = 1): Trait => Array.from({ length: n + 1 }, (_, i) => [u0 + (u1 - u0) * i / n, h0 + (h1 - h0) * i / n] as const);
/** moulure courbe entre deux points : b > 0 bombée, b < 0 creuse */
const courbe = (u0: number, h0: number, u1: number, h1: number, b: number, n = 6): Trait => Array.from({ length: n + 1 }, (_, i) => {
  const a = (1 - Math.cos(PI * i / n)) / 2;
  return [u0 + (u1 - u0) * a, h0 + (h1 - h0) * a + b * Math.sqrt(Math.max(0, 1 - (2 * a - 1) ** 2))] as const;
});
/* ---------- ornements ---------- */
const local = (s: number): number => 2 * (s - Math.floor(s)) - 1;
const perles: Ornement = (s, t) => Math.sqrt(Math.max(0, 1 - local(s) ** 2 * 1.1 - (2 * t - 1) ** 2));
const oves: Ornement = (s, t) => {
  const x = Math.abs(local(s)), y = 2 * t - 1, oeuf = Math.sqrt(Math.max(0, 1 - (x / 0.58) ** 2 - (y / 0.92) ** 2)), dard = Math.max(0, 1 - Math.abs(x - 1) / 0.16) * 0.7 * doux((1 - Math.abs(y)) * 4);
  return Math.max(oeuf, dard, 0.28 * Math.max(0, 1 - Math.abs(Math.hypot(x / 0.78, y / 1.05) - 1) * 9));
};
const feuilles: Ornement = (s, t) => {
  const x = Math.abs(local(s)), l = Math.sin(PI * (0.1 + 0.82 * t)) ** 0.7 * (1 - 0.2 * Math.abs(Math.sin(4 * PI * t))), d = x / Math.max(0.05, l);
  return Math.max(0, 1 - d ** 3) * (0.62 + 0.24 * Math.cos(8 * PI * (t + x * 0.35))) + 0.14 * Math.max(0, 1 - x * 9);
};
const coeurs: Ornement = (s, t) => {
  const x = Math.abs(local(s)), bord = Math.sqrt(borner(1 - t)) * 0.95;
  return Math.max(0, 1 - Math.abs(x - bord) * 5) * 0.9 + (x < bord ? 0.45 * (1 - (x / Math.max(0.05, bord)) ** 2) : 0);
};
const torsade: Ornement = (s, t) => Math.sqrt(Math.abs(Math.sin(PI * (s + t * 0.9)))) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));
const ondes: Ornement = (s) => 0.5 + 0.5 * Math.cos(2 * PI * s);
const rinceau: Ornement = (s, t) => {
  const c = s - Math.floor(s), y = t - 0.5, tige = Math.max(0, 1 - Math.abs(y - 0.26 * Math.sin(2 * PI * c)) * 11);
  const fleur = (x: number, h: number): number => { const r = Math.hypot((c - x) * 2.6, y - h), a = Math.atan2(y - h, (c - x) * 2.6); return Math.max(0, 1 - r / (0.3 + 0.07 * Math.cos(5 * a))) ** 0.6; };
  return doux((1 - Math.abs(2 * y)) * 5) * Math.max(0.75 * tige, fleur(0.25, -0.12), fleur(0.75, 0.12));
};
const baguette: Ornement = (s, t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) * (Math.abs(local(s)) > 0.72 ? 0.55 + 0.45 * Math.cos(PI * (Math.abs(local(s)) - 0.72) / 0.07) : 1);
/** éventail ouvert vers l'angle (coquille, palmette) ; les deux côtés du coin donnent la même valeur : pas de fente sur l'onglet */
const eventail = (rayon: number, branches: number, creux: number): Motif => (L, u) => {
  const a = -L - 0.12, b = u - 0.12, r = Math.hypot(a, b), angle = Math.abs(Math.atan2(b - a, a + b)), bord = rayon * (1 - 0.07 * Math.abs(Math.sin(branches * angle)));
  return r < 1e-3 ? 1 : doux((bord - r) / 0.16) * (1 - creux * (0.5 - 0.5 * Math.cos(2 * branches * angle)) * borner(r / rayon * 1.3)) * (0.55 + 0.45 * borner(1 - r / rayon));
};
/** feuille qui court de l'angle vers le milieu du côté */
const acanthe = (long: number): Motif => (L, u) => {
  const x = borner((L + 1) / long), l = (1 - x) ** 0.6 * 0.5 * (1 - 0.22 * Math.abs(Math.sin(5 * PI * x))), d = Math.abs(u - 0.5) / Math.max(0.03, l);
  return x >= 1 ? 0 : doux((1 - d) * 2.5) * (0.62 + 0.3 * Math.cos(9 * PI * (x + Math.abs(u - 0.5) * 0.5))) * doux((1 - x) * 4);
};
const plusHaut = (...F: readonly Motif[]): Motif => (L, u) => Math.max(...F.map((f) => f(L, u)));
/** cartouche au milieu d'un côté : ici L est la distance au milieu */
const cartouche = (demi: number): Motif => (L, u) => {
  const r = Math.hypot(L / demi, (u - 0.55) / 0.48), a = Math.atan2(u - 0.1, L);
  return doux((1 - r) * 3.5) * (0.6 + 0.3 * Math.cos(10 * (a - PI / 2)) * borner(r * 2)) + 0.25 * Math.max(0, 1 - Math.hypot(L / demi, (u - 0.5) / 0.48) * 4);
};

/* ---------- les 20 modèles ---------- */
const LEVRE = 0.35;/* hauteur de la toile dans le cadre */
/** sous un ornement, un point tous les 1/36 de largeur : le relief a besoin de matière */
const affiner = (q: Trait): Trait => q.flatMap((p, i) => {
  const av = q[i - 1], n = av ? Math.ceil((p[0] - av[0]) * 36 - 1e-6) : 1;
  return av && n > 1 ? Array.from({ length: n }, (_, k) => [av[0] + (p[0] - av[0]) * (k + 1) / n, av[1] + (p[1] - av[1]) * (k + 1) / n] as const) : [p];
});
const cadre = (cle: string, nom: string, famille: Famille, f: number, t: number, fin: string, profil: readonly Trait[], reste: Partial<Modele> = {}): Modele => {
  const a = profil[0]?.[0]?.[1] ?? 1, z = profil.at(-1)?.at(-1)?.[1] ?? 1, sculpte = !!(reste.bandes ?? reste.coins);
  const suite = [droit(0, Math.min(LEVRE, a), 0, a), ...profil, droit(1, z, 1, 0)].flatMap((q, i, L) => {
    /* deux morceaux qui ne se touchent pas : une marche droite les relie, sinon on verrait le mur au travers */
    const fin = L[i - 1]?.at(-1), debut = q[0];
    return fin && debut && Math.abs(fin[1] - debut[1]) > 1e-6 ? [droit(fin[0], fin[1], debut[0], debut[1]), q] : [q];
  });
  return { cle, nom, famille, f, t, fin, profil: sculpte ? suite.map(affiner) : suite, ...reste };
};
export const MODELES: readonly Modele[] = [
  cadre('plat', 'Plat', 'Modernes', 3, 2.5, 'noir', [droit(0, 1, 1, 1)]),
  cadre('filet', 'Filet fin', 'Modernes', 1, 3, 'laiton', [droit(0, 1, 1, 1)]),
  cadre('caisse', 'Caisse américaine', 'Modernes', 3, 4, 'chene', [droit(0, 0.4, 0.55, 0.4), droit(0.55, 0.4, 0.55, 1), droit(0.55, 1, 1, 1)]),
  cadre('jonc', 'Jonc arrondi', 'Modernes', 3, 3, 'or', [courbe(0, 0.45, 1, 0.45, 0.55, 12)]),
  cadre('biseau', 'Biseau', 'Modernes', 5, 3, 'argent', [droit(0, 0.45, 0.82, 1), droit(0.82, 1, 1, 1)]),
  cadre('inverse', 'Pente vers le mur', 'Modernes', 5, 4, 'noir', [droit(0, 1, 0.14, 1), droit(0.14, 1, 1, 0.3)]),
  cadre('gradins', 'Gradins', 'Modernes', 6, 4, 'blanc', [droit(0, 0.45, 0.3, 0.45), droit(0.3, 0.45, 0.3, 0.72), droit(0.3, 0.72, 0.63, 0.72), droit(0.63, 0.72, 0.63, 1), droit(0.63, 1, 1, 1)]),
  cadre('gorge', 'Gorge', 'Modernes', 6, 4, 'noyer', [droit(0, 0.5, 0.08, 0.5), courbe(0.08, 0.5, 0.88, 0.95, -0.28, 10), droit(0.88, 1, 1, 1)]),
  cadre('cannele', 'Cannelé', 'Modernes', 5, 3, 'bronze', [0, 1, 2, 3].map((i) => courbe(i / 4, 0.68, (i + 1) / 4, 0.68, 0.32, 10))),
  cadre('profile', 'Profilé métal', 'Modernes', 2, 3.5, 'acier', [droit(0, 1, 0.3, 1), droit(0.3, 1, 0.3, 0.72), droit(0.3, 0.72, 0.7, 0.72), droit(0.7, 0.72, 0.7, 1), droit(0.7, 1, 1, 1)]),
  cadre('renaissance', 'Renaissance à rinceaux', 'Anciens', 9, 4, 'oranc', [courbe(0, 0.55, 0.14, 0.6, 0.2), droit(0.14, 0.5, 0.74, 0.5, 9), courbe(0.74, 0.55, 0.86, 0.8, 0.14), courbe(0.86, 0.8, 1, 0.75, 0.2)],
    { bandes: [{ u0: 0.18, u1: 0.7, pas: 1.05, haut: 0.085, orn: rinceau }] }),
  cadre('hollandais', 'Hollandais à ondes', 'Anciens', 10, 4, 'ebene', [droit(0, 0.5, 0.12, 0.5, 2), droit(0.12, 0.42, 0.34, 0.5, 2), droit(0.34, 0.66, 0.5, 0.66, 2), courbe(0.5, 0.6, 0.8, 0.98, -0.1, 5), droit(0.8, 1, 1, 1, 2)],
    { bandes: [{ u0: 0, u1: 0.12, pas: 0.16, haut: 0.03, orn: ondes }, { u0: 0.34, u1: 0.5, pas: 0.16, haut: 0.035, orn: ondes }, { u0: 0.8, u1: 1, pas: 0.16, haut: 0.035, orn: ondes }] }),
  cadre('louis13', 'Louis XIII à feuilles de chêne', 'Anciens', 9, 5, 'oranc', [droit(0, 0.5, 0.1, 0.5), courbe(0.1, 0.5, 0.82, 0.55, 0.34, 12), courbe(0.82, 0.5, 1, 0.4, 0.14)],
    { bandes: [{ u0: 0.14, u1: 0.78, pas: 0.62, haut: 0.1, orn: feuilles }] }),
  cadre('louis14', 'Louis XIV à palmettes', 'Anciens', 11, 6, 'or', [courbe(0, 0.45, 0.12, 0.5, 0.12), courbe(0.12, 0.45, 0.66, 0.85, -0.16, 9), courbe(0.66, 0.82, 0.88, 0.8, 0.18), courbe(0.88, 0.7, 1, 0.55, 0.05)],
    { bandes: [{ u0: 0, u1: 0.12, pas: 0.2, haut: 0.035, orn: coeurs }, { u0: 0.66, u1: 0.88, pas: 0.3, haut: 0.05, orn: oves }], coins: { haut: 0.13, forme: plusHaut(eventail(1.05, 6, 0.55), acanthe(2.6)) }, milieux: { haut: 0.11, forme: cartouche(0.75) } }),
  cadre('louis15', 'Louis XV rocaille', 'Anciens', 11, 6, 'or', [courbe(0, 0.45, 0.1, 0.5, 0.1), courbe(0.1, 0.45, 0.72, 0.85, -0.2, 10), courbe(0.72, 0.84, 1, 0.55, 0.22, 7)],
    { bandes: [{ u0: 0.72, u1: 0.98, pas: 0.7, haut: 0.04, orn: torsade }], coins: { haut: 0.17, forme: plusHaut(eventail(1.25, 8, 0.6), acanthe(2.2)) }, milieux: { haut: 0.14, forme: cartouche(1) }, chantourne: 0.2 }),
  cadre('louis16', 'Louis XVI à perles', 'Anciens', 7, 4.5, 'or', [courbe(0, 0.5, 0.18, 0.5, 0.1, 6), droit(0.18, 0.42, 0.24, 0.42), courbe(0.24, 0.45, 0.66, 0.8, -0.14, 6), courbe(0.66, 0.8, 0.88, 0.8, 0.14, 6), droit(0.88, 0.7, 1, 0.66)],
    { bandes: [{ u0: 0, u1: 0.18, pas: 0.2, haut: 0.09, orn: perles }, { u0: 0.66, u1: 0.88, pas: 1.1, haut: 0.04, orn: baguette }] }),
  cadre('empire', 'Empire', 'Anciens', 10, 6, 'or', [courbe(0, 0.42, 0.14, 0.46, 0.1, 5), courbe(0.14, 0.42, 0.78, 0.9, -0.26, 11), droit(0.78, 1, 1, 1, 2)],
    { bandes: [{ u0: 0, u1: 0.14, pas: 0.34, haut: 0.035, orn: feuilles }], coins: { haut: 0.1, forme: eventail(0.9, 5, 0.75) } }),
  cadre('oves', 'Classique à oves', 'Anciens', 8, 5, 'argentanc', [courbe(0, 0.45, 0.16, 0.5, 0.1, 5), courbe(0.16, 0.45, 0.44, 0.66, -0.06, 4), courbe(0.44, 0.66, 0.8, 0.74, 0.16, 9), droit(0.8, 0.72, 1, 0.6)],
    { bandes: [{ u0: 0, u1: 0.16, pas: 0.2, haut: 0.035, orn: perles }, { u0: 0.44, u1: 0.8, pas: 0.36, haut: 0.08, orn: oves }] }),
  cadre('torsade', 'Torsadé', 'Anciens', 6, 4.5, 'bronze', [courbe(0, 0.45, 0.2, 0.45, 0.14, 5), courbe(0.2, 0.45, 0.8, 0.45, 0.4, 11), courbe(0.8, 0.45, 1, 0.4, 0.14, 5)],
    { bandes: [{ u0: 0.2, u1: 0.8, pas: 0.55, haut: 0.1, orn: torsade }] }),
  cadre('baroque', 'Baroque sculpté', 'Anciens', 14, 8, 'oranc', [courbe(0, 0.4, 0.1, 0.44, 0.08, 4), courbe(0.1, 0.4, 0.5, 0.72, -0.08, 7), courbe(0.5, 0.72, 1, 0.5, 0.2, 9)],
    { bandes: [{ u0: 0, u1: 0.1, pas: 0.13, haut: 0.03, orn: perles }, { u0: 0.5, u1: 0.96, pas: 0.55, haut: 0.1, orn: feuilles }], coins: { haut: 0.2, forme: plusHaut(eventail(1.2, 7, 0.65), acanthe(2.6)) }, milieux: { haut: 0.15, forme: cartouche(1.1) }, chantourne: 0.14 }),
];
const PAR_CLE: ReadonlyMap<string, Modele> = new Map(MODELES.map((m) => [m.cle, m]));
export const modeleCadre = (cle: unknown): Modele | undefined => (typeof cle === 'string' ? PAR_CLE.get(cle) : undefined);

/* ---------- hauteur d'un point ---------- */
/** relief des ornements en un point (en largeurs de cadre) et creux (0 : sommet, 1 : fond), pour la patine.
    L : distance au coin intérieur ; demi : demi-côté ; le tout en largeurs de cadre. nb : nombre de motifs d'une bande sur un demi-côté */
function ornement(m: Modele, L: number, u: number, demi: number, pas: readonly number[]): { h: number; creux: number } {
  let h = 0, creux = 0;
  m.bandes?.forEach((b, i) => {
    if (u < b.u0 || u > b.u1) return;
    /* nombre entier de motifs du coin au milieu : le dessin est symétrique. Au-delà du coin, pas commun aux deux côtés */
    const p = pas[i] ?? b.pas, s = L >= 0 ? L / (demi / Math.max(1, Math.round(demi / p))) : L / p, o = b.orn(s, (u - b.u0) / (b.u1 - b.u0));
    h = b.haut * o;
    creux = 1 - borner(o * 1.2);
  });
  const sculpte = (c: { readonly haut: number; readonly forme: Motif } | undefined, x: number): void => {
    /* s'efface au bord de la toile : son ombre et sa saillie ne mordent pas sur le tableau */
    const o = c ? c.forme(x, u) * doux(u * 7) : 0;
    if (!c || o <= 0) return;
    const k = borner(o * 4);
    h = Math.max(h * (1 - k), c.haut * o);
    creux = creux * (1 - k) + (1 - borner(o * 1.35)) * k;
  };
  sculpte(m.coins, L);
  if (demi > 3.2) sculpte(m.milieux, demi - L);
  return { h, creux };
}
/** part de la largeur gardée à cet endroit du côté : 1 aux angles et au milieu */
function contourLibre(m: Modele, L: number, demi: number): number {
  if (!m.chantourne || demi <= 3.2) return 1;
  const x = borner((L - 1.1) / (demi - 2.1));
  return 1 - m.chantourne * doux(4 * x * (1 - x)) * (0.82 + 0.18 * Math.cos(6 * PI * x));
}

/* ---------- forme en 3D ---------- */
export interface FormeCadre { readonly positions: number[]; readonly normales: number[]; readonly uvs: number[]; readonly couleurs: number[]; readonly indices: number[] }
type P3 = readonly [number, number, number];
/** l, h : ouverture du cadre ; f, t : largeur et profondeur (m) ; relief et patine : 0 à 1 et plus ; triangles : environ, au plus */
export function formeCadre(m: Modele, l: number, h: number, f: number, t: number, relief: number, patine: number, triangles: number): FormeCadre {
  const R: FormeCadre = { positions: [], normales: [], uvs: [], couleurs: [], indices: [] }, rangs = m.profil.reduce((s, q) => s + q.length - 1, 0), sculpte = !!(m.bandes || m.coins);
  /* assez de points pour un motif, sinon des motifs plus grands : une perle dessinée avec trois points serait un grain informe */
  const tour = 2 * (l + h) + 4 * f, maille = tour / Math.max(40, triangles / rangs / 2), pas = (m.bandes ?? []).map((b) => Math.max(b.pas, 7 * maille / f));
  for (const [ox, oy, tx, ty, demi, dist] of [[0, 1, 1, 0, l / 2, h / 2], [0, -1, -1, 0, l / 2, h / 2], [1, 0, 0, -1, h / 2, l / 2], [-1, 0, 0, 1, h / 2, l / 2]] as const) {
    const n = sculpte ? Math.max(4, 2 * Math.ceil((demi + f) / maille)) : 1, D = demi / f;
    let arc = 0;
    for (const [rang0, trait] of m.profil.entries()) {
      const points: P3[][] = [], creux: number[][] = [], base = R.positions.length / 3, large = n + 1, longueurs = [arc];
      trait.forEach(([u, p], j) => {
        const av = trait[j - 1];
        if (av) longueurs.push(arc += Math.hypot((u - av[0]) * f, (p - av[1]) * t));
      });
      trait.forEach(([u, p], j) => {
        const rang: P3[] = [], fonds: number[] = [];
        for (let i = 0; i <= n; i++) {
          const x = (2 * i / n - 1) * (demi + u * f), L = D - Math.abs(x) / f, o = sculpte && p > 0.01 && (rang0 || j) ? ornement(m, L, u, D, pas) : { h: 0, creux: 0 }, d = u * f * (sculpte ? contourLibre(m, L, D) : 1);
          rang.push([ox * (dist + d) + tx * x, oy * (dist + d) + ty * x, -(p * t + o.h * f * relief)]);
          fonds.push(sculpte ? borner(0.35 * (1 - p) + 0.65 * o.creux) : borner(0.5 * (1 - p)));
        }
        points.push(rang);
        creux.push(fonds);
      });
      const en = (j: number, i: number): P3 => points[j]?.[i] ?? [0, 0, 0];
      trait.forEach(([u], j) => {
        for (let i = 0; i <= n; i++) {
          const a = en(j, Math.max(0, i - 1)), b = en(j, Math.min(n, i + 1)), c = en(Math.max(0, j - 1), i), d = en(Math.min(trait.length - 1, j + 1), i), q = en(j, i);
          const e: P3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], g: P3 = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
          const N: P3 = [g[1] * e[2] - g[2] * e[1], g[2] * e[0] - g[0] * e[2], g[0] * e[1] - g[1] * e[0]], k = 1 / (Math.hypot(...N) || 1), fond = creux[j]?.[i] ?? 0;
          R.positions.push(...q);
          R.normales.push(N[0] * k, N[1] * k, N[2] * k);
          R.uvs.push((2 * i / n - 1) * (demi + u * f), longueurs[j] ?? 0);
          const sombre = 1 - 0.85 * patine * fond;
          R.couleurs.push(sombre, sombre * (1 - 0.08 * patine * fond), sombre * (1 - 0.2 * patine * fond), 1);
          if (j && i) {
            const z = base + j * large + i;
            R.indices.push(z, z - 1, z - large - 1, z, z - large - 1, z - large);
          }
        }
      });
    }
  }
  return R;
}

/* ---------- vignette du choix : un angle du cadre, éclairé d'en haut à gauche ---------- */
/** relief éclairé (0 à 1) de chaque point d'un carré de n × n ; -1 : dans le tableau */
export function vignetteCadre(m: Modele, n: number): Float32Array {
  const S = new Float32Array(n * n), larg = n * 0.62, lisse = m.profil.slice(1, -1), rapport = m.t / m.f, pas = (m.bandes ?? []).map((b) => Math.max(b.pas, 7 / larg));
  const haut = (x: number, y: number): number => {
    const a = 1 - x / larg, b = 1 - y / larg, u = Math.max(a, b), L = -Math.min(a, b);
    if (u < 0) return -1;
    const k = lisse.find((q) => u <= (q.at(-1)?.[0] ?? 1) + 1e-9) ?? [], i = k.findIndex((q) => q[0] >= u - 1e-9), p = k[i], q = k[Math.max(0, i - 1)];
    const h = p && q ? q[1] + (p[1] - q[1]) * (p[0] > q[0] ? (u - q[0]) / (p[0] - q[0]) : 1) : 1;
    return h * rapport + ornement(m, L, u, 40, pas).h;
  };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const h = haut(x, y);
    if (h < 0) { S[y * n + x] = -1; continue; }
    const dx = (haut(x + 1, y) - h) * larg, dy = (haut(x, y + 1) - h) * larg, k = Math.hypot(dx, dy, 1);
    S[y * n + x] = borner(0.28 + 0.72 * (0.45 * dx + 0.6 * dy + 0.66) / k);
  }
  return S;
}
