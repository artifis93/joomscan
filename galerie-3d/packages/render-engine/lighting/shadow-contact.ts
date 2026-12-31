/* Ombre d'un objet posé au sol, et ombre d'un cadre sur un mur : images calculées d'après la forme et les lumières, dans le repère de l'objet. */
import { CADRE, SOL } from './shadow-config.ts';
import { flou, lire } from './shadow-utils.ts';

/** une partie de l'objet : sommets, triangles, et matrice 4 × 4 (rangée comme dans le moteur) vers le repère de l'ombre */
export interface Morceau {
  readonly P: ArrayLike<number>;
  readonly I: ArrayLike<number>;
  readonly M: ArrayLike<number>;
}
export interface Lampe {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** demi-largeur de la source */
  readonly r: number;
  /** part de l'éclairage du sol qui vient d'elle */
  readonly f: number;
}
/** x, z : décalage de l'ombre par mètre de hauteur */
export interface Soleil {
  readonly soleil: 1;
  readonly x: number;
  readonly z: number;
  readonly f: number;
}
export type Source = Lampe | Soleil;

export interface ImageOmbre {
  readonly A: Float32Array;
  readonly nx: number;
  readonly nz: number;
  /** taille en mètres */
  readonly l: number;
  readonly p: number;
  /** centre de l'image dans le repère de l'objet */
  readonly cx: number;
  readonly cz: number;
}
type Point = [number, number, number];

const HAUT = SOL.niveaux[SOL.niveaux.length - 1] ?? 2;
const milieu = (l: number): number => ((l ? lire(SOL.niveaux, l - 1) : 0) + lire(SOL.niveaux, l)) / 2;
const distance = (p: Point, q: Point): number => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

/** où tombe l'ombre du point p : [x, z, force], la force faiblit avec la longueur de l'ombre */
function projeter(s: Source, p: Point, o: Point): void {
  let dx: number, dz: number, w: number;
  if ('soleil' in s) {
    dx = s.x * p[1];
    dz = s.z * p[1];
    w = 1 - p[1] / SOL.soleil.hauteur;
  } else {
    const t = s.y - p[1] < 0.15 ? 9 : p[1] / (s.y - p[1]);
    dx = (p[0] - s.x) * t;
    dz = (p[2] - s.z) * t;
    w = Math.max(0, 1 - Math.hypot(dx, dz) / SOL.portee) ** SOL.chute;
  }
  o[0] = p[0] + dx;
  o[1] = p[2] + dz;
  o[2] = w;
}

function sommet({ P, M }: Morceau, i: number, o: Point): void {
  const x = lire(P, i * 3), y = lire(P, i * 3 + 1), z = lire(P, i * 3 + 2);
  o[0] = x * lire(M, 0) + y * lire(M, 4) + z * lire(M, 8) + lire(M, 12);
  o[1] = x * lire(M, 1) + y * lire(M, 5) + z * lire(M, 9) + lire(M, 13);
  o[2] = x * lire(M, 2) + y * lire(M, 6) + z * lire(M, 10) + lire(M, 14);
}

/** force de l'ombre d'une partie d'objet à la hauteur y : renforcée au contact du sol, puis effacée avec la hauteur.
    plein : part de l'objet qui touche le sol, de 0 (chaise sur ses pieds) à 1 (socle) */
export function poidsHauteur(y: number, plein: number): number {
  const { hauteur, hauteurPlein, puissance } = SOL.effacement;
  return (1 + SOL.contact.force * Math.exp(-y / SOL.contact.hauteur)) * Math.exp(-((y / (hauteur + (hauteurPlein - hauteur) * plein)) ** puissance));
}

/** part de la surface de l'objet, vu de dessus, qui repose sur le sol */
function partPosee(empreinte: readonly (Float32Array | undefined)[], n: number): number {
  const couches = empreinte.flatMap((c, l) => (c ? [{ c, posee: milieu(l) < SOL.ras }] : []));
  let tout = 0, bas = 0;
  for (let i = 0; i < n; i++) {
    const ici = couches.filter(({ c }) => c[i]);
    if (ici.length) tout++;
    if (ici.some(({ posee }) => posee)) bas++;
  }
  return tout ? bas / tout : 0;
}

/** largeur du flou d'une source pour une partie d'objet à la hauteur y */
function rayon(s: Source, y: number): number {
  if ('soleil' in s) return SOL.soleil.flou + y * SOL.soleil.parMetre;
  const L = SOL.lumiere;
  return L.flou + Math.min(L.flouMax, L.parMetre * y + (L.parLargeur * s.r * y) / Math.max(0.3, s.y - y));
}

/** Ombre d'un objet au sol. Trois parts : une silhouette par lumière, projetée à l'opposé d'elle, plus floue avec la hauteur ;
    le soleil, pour ce qui est près du sol ; la lumière diffuse du plafond, sous les plateaux et les assises, jamais en rond autour d'un pied.
    centre : image centrée sur l'objet ; dedans(x, z) : ce point est dans la salle ; points : côté maximal de l'image ; null si l'objet est vide */
export function ombreAuSol(morceaux: readonly Morceau[], sources: readonly Source[], centre: boolean, dedans: ((x: number, z: number) => boolean) | null, points: number): ImageOmbre | null {
  const n = morceaux.reduce((s, m) => s + m.I.length / 3, 0);
  if (!n) return null;
  const a: Point = [0, 0, 0], b: Point = [0, 0, 0], c: Point = [0, 0, 0], o: Point = [0, 0, 0], p: Point = [0, 0, 0];
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  const etend = (x: number, z: number): void => {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (z < z0) z0 = z;
    if (z > z1) z1 = z;
  };
  for (const m of morceaux) for (let i = 0; i < m.P.length / 3; i++) {
    sommet(m, i, a);
    if (a[1] > HAUT) continue;
    etend(a[0], a[2]);
    for (const s of sources) {
      projeter(s, a, o);
      if (o[2] > 0) etend(o[0], o[1]);
    }
  }
  if (x0 > x1) return null;
  x0 -= SOL.marge; x1 += SOL.marge; z0 -= SOL.marge; z1 += SOL.marge;
  if (centre) { x1 = Math.max(x1, -x0); x0 = -x1; z1 = Math.max(z1, -z0); z0 = -z1; }
  const pas = Math.max(SOL.pas, Math.max(x1 - x0, z1 - z0) / points), nx = Math.ceil((x1 - x0) / pas), nz = Math.ceil((z1 - z0) / pas);

  /* une couche par source et par hauteur ; la première, sans direction, est l'empreinte de l'objet vu de dessus */
  const empreinte: (Float32Array | undefined)[] = [], projetees = sources.map((): (Float32Array | undefined)[] => []);
  const marquer = (couches: (Float32Array | undefined)[], l: number, x: number, z: number, w: number): void => {
    const T = (couches[l] ??= new Float32Array(nx * nz)), i = Math.min(nz - 1, Math.max(0, Math.trunc((z - z0) / pas))) * nx + Math.min(nx - 1, Math.max(0, Math.trunc((x - x0) / pas)));
    if (lire(T, i) < w) T[i] = w;
  };
  /* objets très détaillés (feuillages) : un triangle sur k, dessiné plus large d'autant */
  const k = Math.max(1, Math.ceil(n / SOL.triangles));
  for (const m of morceaux) for (let t = 0; t < m.I.length; t += 3 * k) {
    sommet(m, lire(m.I, t), a);
    sommet(m, lire(m.I, t + 1), b);
    sommet(m, lire(m.I, t + 2), c);
    /* parcours du triangle en éventail depuis le sommet opposé au plus petit côté */
    const ab = distance(a, b), bc = distance(b, c), ca = distance(c, a);
    let A = a, B = b, C = c, court = bc, long = Math.max(ab, ca);
    if (ab <= bc && ab <= ca) { A = c; B = a; C = b; court = ab; long = Math.max(ca, bc); }
    else if (ca <= bc && ca <= ab) { A = b; B = c; C = a; court = ca; long = Math.max(ab, bc); }
    /* une ombre projetée s'étire : points plus serrés pour ne pas y laisser de trous */
    const ym = Math.min(HAUT, Math.max(a[1], b[1], c[1]));
    const etire = sources.reduce((e, s) => Math.max(e, 'soleil' in s ? 1.3 : Math.min(3, 1 + ym / Math.max(0.15, s.y - ym))), 1);
    const nu = Math.min(500, Math.ceil((long * etire) / pas / 0.8) + 1), nv0 = Math.min(500, (court * etire) / pas / 0.8);
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, nv = Math.ceil(nv0 * u) + 1;
      for (let j = 0; j <= nv; j++) {
        const s = j / nv;
        p[1] = A[1] + u * (B[1] - A[1] + s * (C[1] - B[1]));
        if (p[1] > HAUT) continue;
        p[0] = A[0] + u * (B[0] - A[0] + s * (C[0] - B[0]));
        p[2] = A[2] + u * (B[2] - A[2] + s * (C[2] - B[2]));
        if (p[1] < 0) p[1] = 0;
        let l = 0;
        while (p[1] > lire(SOL.niveaux, l)) l++;
        marquer(empreinte, l, p[0], p[2], 1);
        for (let q = 0; q < sources.length; q++) {
          const src = sources[q], couches = projetees[q];
          if (!src || !couches) continue;
          projeter(src, p, o);
          if (o[2] > 0) marquer(couches, l, o[0], o[1], o[2]);
        }
      }
    }
  }

  /* O : part de lumière qui reste */
  const O = new Float32Array(nx * nz).fill(1);
  empreinte.forEach((couche, l) => {
    if (!couche) return;
    const y = milieu(l);
    if (y < SOL.ras) {
      const f = flou(couche, nx, nz, SOL.sousObjet.flou / pas);
      for (let i = 0; i < O.length; i++) O[i] = lire(O, i) * (1 - SOL.sousObjet.force * lire(f, i));
      return;
    }
    const { serre, large } = SOL.diffuse;
    const f = flou(couche, nx, nz, (serre.flou + y * serre.parMetre) / pas), g = flou(couche, nx, nz, (large.flou + y * large.parMetre) / pas);
    for (let i = 0; i < O.length; i++) O[i] = lire(O, i) * (1 - Math.min(1, serre.force * lire(f, i) + large.force * lire(g, i)));
  });
  const plein = partPosee(empreinte, nx * nz);
  sources.forEach((s, q) => {
    const T = new Float32Array(nx * nz);
    projetees[q]?.forEach((couche, l) => {
      if (!couche) return;
      const y = milieu(l), w = poidsHauteur(y, plein), f = flou(couche, nx, nz, rayon(s, y) / pas);
      for (let i = 0; i < T.length; i++) T[i] = lire(T, i) + w * lire(f, i);
    });
    for (let i = 0; i < O.length; i++) O[i] = lire(O, i) * (1 - Math.min(0.95, s.f * Math.min(1 + SOL.contact.force, lire(T, i))));
  });
  /* rien au bord de l'image, sinon son contour se verrait ; rien de l'autre côté d'un mur */
  const bord = (i: number, m: number): number => {
    const t = Math.min(1, (Math.min(i, m - 1 - i) * pas) / (SOL.marge * 0.6));
    return t * t * (3 - 2 * t);
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const m = j * nx + i, v = (1 - lire(O, m)) * bord(i, nx) * bord(j, nz);
    O[m] = dedans && v > 0.004 && !dedans(x0 + (i + 0.5) * pas, z0 + (j + 0.5) * pas) ? 0 : v;
  }
  return { A: O, nx, nz, l: nx * pas, p: nz * pas, cx: x0 + (nx * pas) / 2, cz: z0 + (nz * pas) / 2 };
}

/** Cadre de l × t m, épais de e, posé sur le mur : ombre des deux projecteurs (placés comme dans oeuvres.js) et de la lumière de la salle.
    Un bord flou est une courbe en S (tanh) : pas de flou à calculer */
export function ombreDeCadre(l: number, t: number, e: number): ImageOmbre {
  const L = l + 2 * CADRE.marge, T = t + 2 * CADRE.marge, nx = Math.min(CADRE.points, Math.ceil(L / CADRE.pas)), nz = Math.min(CADRE.points, Math.ceil(T / CADRE.pas)), A = new Float32Array(nx * nz);
  const cote = (u: number, d: number, f: number): number => 0.5 * (Math.tanh((d + u) / f) + Math.tanh((d - u) / f));
  const rect = (x: number, y: number, cx: number, cy: number, f: number): number => cote(x - cx, l / 2, f) * cote(y - cy, t / 2, f);
  const dx = e * Math.max(0.35, l / 2 + 0.25) * 1.1;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = ((i + 0.5) / nx) * L - L / 2, y = ((j + 0.5) / nz) * T - T / 2;
    A[j * nx + i] = Math.min(1, 0.22 * rect(x, y, dx, -e * 1.6, 0.035) + 0.22 * rect(x, y, -dx, -e * 1.6, 0.035) + 0.42 * rect(x, y, 0, -0.03 - e * 0.6, 0.06) + 0.36 * rect(x, y, 0, -0.06, 0.15))
      * Math.min(1, Math.min(i, nx - 1 - i) / 8, Math.min(j, nz - 1 - j) / 8);
  }
  return { A, nx, nz, l: L, p: T, cx: 0, cz: 0 };
}
