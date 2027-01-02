/* Anti-chevauchement des emplacements : sur chaque mur, deux repères de même hauteur ne peuvent pas être plus proches que la largeur des tableaux plus un écart.
   Les repères trop proches sont écartés (ou répartis également si le mur est trop court) et les tableaux et affiches suivent leur repère. Sans 3D : les mesures sont données. */

/** demi-largeur et demi-hauteur, en mètres */
export interface Demi { readonly w: number; readonly h: number }
/** mur, place le long du mur depuis son milieu, hauteur */
export interface Repere { wall: number; a: number; y: number }
interface Accroche { readonly wall: number; readonly a: number; readonly y?: number | undefined }
export interface DemandeReperes<O extends Accroche> {
  /** modifiés sur place : ce sont ceux de l'exposition */ readonly reperes: Repere[];
  /** tableaux, piles et textes accrochés */ readonly objets: readonly O[];
  /** demi-largeur et demi-hauteur réelles (cadre, marge et échelle compris) */ readonly taille: (o: O) => Demi;
  /** longueur d'un mur ; undefined : il n'existe pas */ readonly longueur: (mur: number) => number | undefined;
  /** place la plus éloignée du milieu pour un objet de cette demi-largeur */ readonly bord: (mur: number, demi: number) => number;
  /** cet objet peut être celui de ce repère */ readonly correspond: (c: Repere, o: O) => boolean;
}
export interface ReperesEcartes<O> {
  /** repère de chaque objet qui en a un */ readonly repereDe: ReadonlyMap<O, Repere>;
  /** objets sans place sur leur mur ni sur un autre repère : à reposer */ readonly ailleurs: readonly O[];
  readonly change: boolean; /** tableaux partis d'un mur trop court */ readonly deplaces: number; /** repères vides retirés */ readonly otes: number; /** murs où l'écart n'a pas pu être tenu */ readonly serres: number;
}
/** entre deux cadres */
const ECART = 0.05;
const arrondi = (v: number): number => Math.round(v * 100) / 100;
const entre = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));
const hauteur = (o: Accroche): number => o.y || 1.5;

/** chaque objet prend le repère libre le plus proche */
function attribuer<O extends Accroche>({ reperes, objets, correspond }: DemandeReperes<O>): Map<O, Repere> {
  const repereDe = new Map<O, Repere>(), pris = new Set<Repere>();
  for (const o of objets) {
    let choisi: Repere | undefined, proche = 9;
    for (const c of reperes) {
      const d = Math.abs(c.a - o.a) + Math.abs(hauteur(c) - hauteur(o));
      if (!pris.has(c) && d < proche && correspond(c, o)) { proche = d; choisi = c; }
    }
    if (choisi) { repereDe.set(o, choisi); pris.add(choisi); }
  }
  return repereDe;
}
/** Places d'une rangée : ce qui a sa place ne bouge pas ; limite : bord du mur pour chacun ; serre : trop de monde, tout est réparti également */
export function placesEnRangee(places: readonly number[], limites: readonly number[], ecart: (i: number) => number): { readonly places: number[]; readonly serre: boolean } {
  const n = places.length, lim = (i: number): number => limites[i] ?? 0, A = places.map((a, i) => entre(a, -lim(i), lim(i))), a = (i: number): number => A[i] ?? 0;
  for (let i = 1; i < n; i++) if (a(i) - a(i - 1) < ecart(i) - 1e-6) A[i] = a(i - 1) + ecart(i);
  if (n > 0 && a(n - 1) > lim(n - 1)) {
    A[n - 1] = lim(n - 1);
    for (let i = n - 2; i >= 0; i--) A[i] = Math.min(a(i), lim(i), a(i + 1) - ecart(i + 1));
  }
  const serre = n > 1 && a(0) < -lim(0) - 1e-6;
  return { places: serre ? A.map((_, i) => lim(i) * ((2 * i) / (n - 1) - 1)) : A, serre };
}

export function ecarterReperes<O extends Accroche>(demande: DemandeReperes<O>): ReperesEcartes<O> {
  const { reperes, taille, longueur, bord } = demande, repereDe = attribuer(demande), occupants = new Map([...repereDe].map(([o, c]) => [c, o])), ailleurs: O[] = [];
  let change = false, deplaces = 0, otes = 0, serres = 0;
  const pris = (c: Repere): boolean => occupants.has(c);
  const dim = (c: Repere): Demi => { const o = occupants.get(c); return o ? taille(o) : { w: 0.3, h: 0 }; };
  /* deux tableaux : 5 cm entre les cadres, et rien s'ils sont l'un au-dessus de l'autre ; avec un repère vide : de quoi y accrocher un tableau de 60 cm */
  const distance = (a: Repere, b: Repere): number => {
    const A = dim(a), B = dim(b);
    if (!pris(a) || !pris(b)) return Math.max(0.5, Math.max(0.3, A.w) + Math.max(0.3, B.w) + 0.08);
    return Math.abs(a.y - b.y) >= A.h + B.h ? 0 : A.w + B.w + ECART;
  };
  const retirer = (c: Repere): void => { reperes.splice(reperes.indexOf(c), 1); change = true; };
  const poser = (c: Repere, a: number): void => {
    if (Math.abs(a - c.a) <= 1e-6) return;
    c.a = pris(c) ? a : arrondi(a); // arrondir un tableau l'approcherait de son voisin à moins de 5 cm
    change = true;
  };
  /** repère libre d'un autre mur où un objet de cette taille tient sans toucher personne */
  const libreAilleurs = (mur: number, D: Demi): Repere | undefined => reperes.find((c) => c.wall !== mur && !pris(c) && longueur(c.wall) !== undefined && Math.abs(c.a) <= bord(c.wall, D.w)
    && !reperes.some((v) => v !== c && v.wall === c.wall && pris(v) && Math.abs(v.a - c.a) < dim(v).w + D.w + ECART && Math.abs(v.y - c.y) < dim(v).h + D.h));

  function rangee(mur: number, long: number, R: Repere[]): void {
    const limVide = Math.max(0, long / 2 - 0.4), limite = (c: Repere): number => (pris(c) ? Math.max(0, Math.floor(bord(mur, dim(c).w) * 100 + 1e-6) / 100) : limVide);
    R.sort((p, q) => p.a - q.a);
    const tableaux = R.filter(pris), vides = R.filter((c) => !pris(c));
    const tropCourt = (L: readonly Repere[]): boolean => {
      const debut = L[0], fin = L.at(-1);
      return L.length > 1 && !!debut && !!fin && L.reduce((t, c, i) => { const p = L[i - 1]; return p ? t + distance(p, c) : t; }, 0) > limite(debut) + limite(fin) + 1e-6;
    };
    const plusLoin = (L: readonly Repere[]): number => L.reduce((k, c, i) => (Math.abs(c.a) >= Math.abs(L[k]?.a ?? 0) ? i : k), 0);
    /* mur trop court : les tableaux en trop vont sur un repère libre d'un autre mur, sinon là où il reste de la place */
    while (tropCourt(tableaux)) {
      const [c] = tableaux.splice(plusLoin(tableaux), 1), o = c && occupants.get(c);
      if (!c || !o) break;
      const libre = libreAilleurs(mur, dim(c));
      if (libre) { repereDe.set(o, libre); occupants.set(libre, o); } else { repereDe.delete(o); ailleurs.push(o); }
      occupants.delete(c);
      retirer(c);
      deplaces++;
    }
    if (tableaux.length === 0) while (tropCourt(vides)) {
      const [c] = vides.splice(plusLoin(vides), 1);
      if (!c) break;
      retirer(c);
      otes++;
    }
    /* les tableaux d'abord (les repères vides seulement s'il n'y a pas de tableau) */
    const L = tableaux.length > 0 ? tableaux : vides, r = placesEnRangee(L.map((c) => c.a), L.map(limite), (i) => { const p = L[i - 1], c = L[i]; return p && c ? distance(p, c) : 0; });
    if (r.serre) serres++;
    L.forEach((c, i) => { poser(c, r.places[i] ?? c.a); });
    if (tableaux.length === 0) return;
    /* puis chaque repère vide dans la place qui reste entre eux ; sans place, il est retiré */
    let avant: Repere | undefined;
    for (const c of vides) {
      const gauche = tableaux.filter((o) => o.a <= c.a).at(-1), droite = tableaux.find((o) => o.a > c.a);
      if (!avant || (gauche && gauche.a > avant.a)) avant = gauche;
      const min = avant ? avant.a + distance(avant, c) : -limVide, max = droite ? Math.min(limVide, droite.a - distance(c, droite)) : limVide;
      if (min > max + 1e-6) { retirer(c); otes++; } else { poser(c, entre(c.a, min, max)); avant = c; }
    }
  }

  const murs = new Map<number, Repere[]>();
  for (const c of reperes) murs.set(c.wall, [...(murs.get(c.wall) ?? []), c]);
  for (const mur of [...murs.keys()].sort((a, b) => a - b)) {
    const long = longueur(mur);
    if (long === undefined) continue;
    const rangees: Repere[][] = [];
    for (const c of (murs.get(mur) ?? []).sort((p, q) => hauteur(p) - hauteur(q))) {
      const r = rangees.find(([premier]) => premier && Math.abs(premier.y - c.y) < 0.4);
      if (r) r.push(c); else rangees.push([c]);
    }
    for (const R of rangees) rangee(mur, long, R);
  }
  return { repereDe, ailleurs, change, deplaces, otes, serres };
}

/** Places d'une rangée régulière sur un mur, tous les « pas » mètres, centrée ; 80 au plus */
export function rangeeReguliere(longueur: number, pas: number): number[] {
  let n = Math.max(1, Math.min(80, Math.floor(longueur / pas)));
  while (n > 1 && ((n - 1) * pas) / 2 + 0.5 > longueur / 2) n--;
  return Array.from({ length: n }, (_, k) => arrondi((k - (n - 1) / 2) * pas));
}
