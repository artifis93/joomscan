/* Calculs des ombres sur des images d'un seul canal (0 : pas d'ombre, 1 : ombre pleine). Ni moteur 3D, ni page : tout se teste sans navigateur. */

/** valeur d'un tableau, 0 hors limites (l'index est toujours bon ici, mais TypeScript ne peut pas le savoir) */
export const lire = (t: ArrayLike<number>, i: number): number => t[i] ?? 0;

function flouPlein(A: Float32Array, nx: number, nz: number, r: number): Float32Array {
  let a = Float32Array.from(A);
  let b = new Float32Array(a.length);
  const w = 2 * r + 1;
  const passe = (n: number, m: number, pas: number, saut: number): void => {
    for (let j = 0; j < m; j++) {
      const o = j * saut;
      let s = 0;
      for (let i = 0; i <= r && i < n; i++) s += lire(a, o + i * pas);
      for (let i = 0; i < n; i++) {
        b[o + i * pas] = s / w;
        if (i + r + 1 < n) s += lire(a, o + (i + r + 1) * pas);
        if (i - r >= 0) s -= lire(a, o + (i - r) * pas);
      }
    }
    [a, b] = [b, a];
  };
  for (let k = 0; k < 3; k++) {
    passe(nx, nz, 1, nx);
    passe(nz, nx, nx, 1);
  }
  return a;
}

/** flou proche d'une gaussienne : trois moyennes glissantes de demi-largeur r points, sur les lignes puis les colonnes.
    Seule la partie dessinée est calculée, plus ce que le flou déborde */
export function flou(A: Float32Array, nx: number, nz: number, rayon: number): Float32Array {
  const r = Math.max(1, Math.round(rayon));
  let i0 = nx, i1 = -1, j0 = nz, j1 = -1;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (A[j * nx + i]) {
    if (i < i0) i0 = i;
    if (i > i1) i1 = i;
    if (j < j0) j0 = j;
    if (j > j1) j1 = j;
  }
  if (i1 < 0) return new Float32Array(nx * nz);
  const d = 3 * r + 1;
  i0 = Math.max(0, i0 - d); j0 = Math.max(0, j0 - d); i1 = Math.min(nx - 1, i1 + d); j1 = Math.min(nz - 1, j1 + d);
  const m = i1 - i0 + 1, n = j1 - j0 + 1;
  if (m === nx && n === nz) return flouPlein(A, nx, nz, r);
  const p = new Float32Array(m * n), R = new Float32Array(nx * nz);
  for (let j = 0; j < n; j++) p.set(A.subarray((j + j0) * nx + i0, (j + j0) * nx + i1 + 1), j * m);
  const f = flouPlein(p, m, n, r);
  for (let j = 0; j < n; j++) R.set(f.subarray(j * m, j * m + m), (j + j0) * nx + i0);
  return R;
}
