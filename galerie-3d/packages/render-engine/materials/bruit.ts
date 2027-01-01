/* Images fabriquées par calcul, qui servent de matière aux surfaces : bruit qui se répète sans raccord, couleurs, relief. */

/** valeurs de 0 à 1, ligne par ligne, pour une image carrée */
export type Champ = Float32Array;
export type Couleur = readonly [number, number, number];

/** valeur d'un tableau, 0 hors limites */
const lire = (t: ArrayLike<number>, i: number): number => t[i] ?? 0;
export const borner = (v: number): number => (v < 0 ? 0 : v > 255 ? 255 : v);

export function toile(largeur: number, hauteur: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = largeur;
  c.height = hauteur;
  return c;
}
export function pinceau(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const x = c.getContext('2d');
  if (!x) throw new Error('dessin indisponible dans ce navigateur');
  return x;
}

/** Suite de nombres de 0 à 1 toujours la même pour une graine donnée */
export function hasard(graine: number): () => number {
  let s = graine >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

/** Une nappe de bruit : nx × ny valeurs au hasard, étirées en douceur sur l'image ; les bords se raccordent */
function nappe(cote: number, nx: number, ny: number): Uint8ClampedArray {
  const t = toile(nx + 2, ny + 2), tx = pinceau(t), id = tx.createImageData(nx + 2, ny + 2), v: number[] = [];
  for (let i = 0; i < nx * ny; i++) v.push(Math.random() * 255);
  for (let j = 0; j < ny + 2; j++) for (let i = 0; i < nx + 2; i++) {
    const k = ((j - 1 + ny) % ny) * nx + ((i - 1 + nx) % nx), p = (j * (nx + 2) + i) * 4;
    id.data[p] = id.data[p + 1] = id.data[p + 2] = lire(v, k);
    id.data[p + 3] = 255;
  }
  tx.putImageData(id, 0, 0);
  const x = pinceau(toile(cote, cote)), sx = cote / nx, sy = cote / ny;
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = 'high';
  x.drawImage(t, -sx, -sy, (nx + 2) * sx, (ny + 2) * sy);
  return x.getImageData(0, 0, cote, cote).data;
}

/** Bruit fractal : des nappes de plus en plus fines et de plus en plus faibles. ax, ay : étirement (fibres du bois, stries du métal) */
export function bruit(cote: number, octaves: number, base: number, ax = 1, ay = 1): Champ {
  const H = new Float32Array(cote * cote);
  let force = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    const d = nappe(cote, Math.max(2, Math.round(base * ax * (1 << o))), Math.max(2, Math.round(base * ay * (1 << o))));
    for (let i = 0; i < H.length; i++) H[i] = lire(H, i) + (lire(d, i * 4) / 255) * force;
    total += force;
    force *= 0.55;
  }
  for (let i = 0; i < H.length; i++) H[i] = lire(H, i) / total;
  return H;
}

/** Image carrée dont chaque point i (ligne par ligne) est donné par couleur(i) */
export function peindre(cote: number, couleur: (i: number) => Couleur): HTMLCanvasElement {
  const c = toile(cote, cote), x = pinceau(c), id = x.createImageData(cote, cote);
  for (let i = 0; i < cote * cote; i++) {
    const [r, v, b] = couleur(i);
    id.data[i * 4] = r;
    id.data[i * 4 + 1] = v;
    id.data[i * 4 + 2] = b;
    id.data[i * 4 + 3] = 255;
  }
  x.putImageData(id, 0, 0);
  return c;
}
/** Champ de valeurs → image grise, de bas (0) à haut (1) */
export const gris = (cote: number, H: Champ, bas: number, haut: number): HTMLCanvasElement => peindre(cote, (i) => {
  const v = Math.max(0, Math.min(255, bas + (haut - bas) * lire(H, i)));
  return [v, v, v];
});

/** Remplace une image de hauteurs (gris) par la carte de relief correspondante, celle que lit la carte graphique */
export function relief(c: HTMLCanvasElement, force: number): HTMLCanvasElement {
  const w = c.width, h = c.height, x = pinceau(c), d = x.getImageData(0, 0, w, h).data, o = x.createImageData(w, h),
    g = (i: number, j: number): number => lire(d, (((j + h) % h) * w + ((i + w) % w)) * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = ((g(i + 1, j) - g(i - 1, j)) * force) / 255, dy = ((g(i, j + 1) - g(i, j - 1)) * force) / 255, l = Math.hypot(dx, dy, 1), k = (j * w + i) * 4;
    o.data[k] = (0.5 - (dx / l) * 0.5) * 255;
    o.data[k + 1] = (0.5 + (dy / l) * 0.5) * 255;
    o.data[k + 2] = (0.5 + 0.5 / l) * 255;
    o.data[k + 3] = 255;
  }
  x.putImageData(o, 0, 0);
  return c;
}

/** Fond uni semé de n petites taches claires ou sombres */
export function mouchete(fond: string, n: number, force: number, taille: number): HTMLCanvasElement {
  const c = toile(256, 256), x = pinceau(c), cote = (): number => taille * (1 + Math.random() * 3);
  x.fillStyle = fond;
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) {
    const v = Math.random() < 0.5 ? 0 : 255;
    x.fillStyle = `rgba(${v},${v},${v},${Math.random() * force})`;
    x.fillRect(Math.random() * 256, Math.random() * 256, cote(), cote());
  }
  return c;
}
