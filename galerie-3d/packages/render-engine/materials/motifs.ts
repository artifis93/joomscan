/* Matières des sols et des murs, fabriquées par calcul : pour chacune, l'image de sa couleur et celle de ses hauteurs (d'où vient son relief). */
import { borner, bruit, gris, hasard, peindre, pinceau, toile, type Couleur } from './bruit.ts';

/** [couleur, hauteurs] */
export type Motif = readonly [HTMLCanvasElement, HTMLCanvasElement];

const lire = (t: ArrayLike<number>, i: number): number => t[i] ?? 0;
const gris3 = (v: number): Couleur => [v, v, v];
const TOUR = 6.283;
/** les neuf copies d'une image voisine : un dessin qui déborde d'un bord revient par l'autre */
const voisines = (cote: number, dessiner: (ox: number, oy: number) => void): void => { for (const ox of [-cote, 0, cote]) for (const oy of [-cote, 0, cote]) dessiner(ox, oy); };

/* -- Matières simples (512 points) -- */
const S = 512;
function murBlanc(): Motif {
  const A = bruit(S, 5, 5), B = bruit(S, 3, 70);
  return [peindre(S, (i) => { const v = 243 + (lire(A, i) - 0.5) * 5; return [v, v, v - 0.6]; }), gris(S, B, 0, 255)];
}
function platre(): Motif {
  const A = bruit(S, 5, 4), B = bruit(S, 4, 26);
  return [peindre(S, (i) => { const v = 238 + (lire(A, i) - 0.5) * 12; return [v, v, v - 1]; }), gris(S, B, 0, 255)];
}
function beton(): Motif {
  const A = bruit(S, 5, 3), B = bruit(S, 6, 14), pores = new Float32Array(S * S);
  for (let k = 0; k < 1100; k++) {
    const i = (Math.random() * S * S) | 0;
    pores[i] = 1;
    pores[(i + 1) % (S * S)] = 0.6;
    pores[(i + S) % (S * S)] = 0.6;
  }
  return [peindre(S, (i) => { const v = 214 + (lire(A, i) - 0.5) * 44 - lire(pores, i) * 38; return [v, v, v + 1]; }), gris(S, B.map((x, i) => x - lire(pores, i) * 0.35), 0, 255)];
}
function brique(): Motif {
  const N = bruit(S, 5, 16), teintes = Array.from({ length: 40 }, (): Couleur => [150 + Math.random() * 50, 62 + Math.random() * 24, 44 + Math.random() * 18]);
  const point = (i: number): { joint: boolean; n: number } => {
    const x = i % S, y = (i / S) | 0, rang = (y / 64) | 0, bx = (x + (rang % 2) * 64) % S;
    return { joint: bx % 128 < 4 || y % 64 < 4, n: rang * 4 + ((bx / 128) | 0) };
  };
  return [peindre(S, (i) => {
    const q = point(i), f = 0.82 + 0.36 * lire(N, i);
    if (q.joint) return [186 * f * 0.9, 180 * f * 0.9, 168 * f * 0.9];
    const [r, v, b] = teintes[q.n % 40] ?? [0, 0, 0];
    return [r * f, v * f, b * f];
  }), peindre(S, (i) => gris3(point(i).joint ? 20 : 150 + lire(N, i) * 90))];
}
function bois(): Motif {
  const G = bruit(S, 4, 2, 24, 1), teintes = Array.from({ length: 8 }, () => 0.85 + Math.random() * 0.3);
  return [peindre(S, (i) => {
    const x = i % S, f = lire(teintes, (x / 64) | 0) * (0.78 + 0.44 * lire(G, i));
    return x % 64 < 1.5 ? [40, 28, 18] : [176 * f, 122 * f, 78 * f];
  }), peindre(S, (i) => gris3((i % S) % 64 < 1.5 ? 0 : 110 + lire(G, i) * 120))];
}
function metal(): Motif {
  const G = bruit(S, 4, 2, 1, 60), F = bruit(S, 3, 8);
  return [peindre(S, (i) => { const v = 192 + (lire(G, i) - 0.5) * 40 + (lire(F, i) - 0.5) * 14; return [v, v, v + 2]; }), gris(S, G, 40, 220)];
}
function marbre(): Motif {
  const F = bruit(S, 5, 3), T = bruit(S, 4, 2);
  return [peindre(S, (i) => {
    const x = i % S, y = (i / S) | 0, s = Math.abs(Math.sin(2 * Math.PI * ((2 * x) / S + (3 * y) / S) + 7 * lire(F, i))), veine = Math.pow(1 - s, 10), v = 246 - (lire(T, i) - 0.5) * 16;
    return [v - veine * 120, v - veine * 118, v - veine * 108];
  }), gris(S, F, 120, 140)];
}

/* -- Haute définition (1024 points) -- */
const H = 1024;
/** béton ciré poli : nuages de teinte, traces de lissage, pores et microfissures */
function betonCire(): Motif {
  const A = bruit(H, 6, 2), B = bruit(H, 5, 6), T = bruit(H, 3, 3, 1, 8), R = hasard(7),
    c = peindre(H, (i) => { const v = 196 + (lire(A, i) - 0.5) * 58 + (lire(B, i) - 0.5) * 16 + (lire(T, i) - 0.5) * 8; return [borner(v), borner(v + 0.5), borner(v + 2)]; }), x = pinceau(c);
  for (let k = 0; k < 5200; k++) {
    const px = R() * H, py = R() * H, r = 0.4 + R() * 1.3;
    x.fillStyle = `rgba(90,90,92,${0.08 + R() * 0.14})`;
    x.beginPath();
    x.arc(px, py, r, 0, 7);
    x.fill();
  }
  x.lineCap = 'round';
  for (let k = 0; k < 26; k++) {
    let px = R() * H, py = R() * H, a = R() * 7;
    x.strokeStyle = `rgba(90,90,92,${0.05 + R() * 0.08})`;
    x.lineWidth = 0.6 + R() * 0.6;
    x.beginPath();
    x.moveTo(px, py);
    /* la longueur est tirée de nouveau à chaque pas : c'est ce qui donne des fissures courtes et inégales */
    for (let s = 0; s < 40 + R() * 90; s++) {
      a += (R() - 0.5) * 0.7;
      px += Math.cos(a) * 3;
      py += Math.sin(a) * 3;
      x.lineTo(px, py);
    }
    x.stroke();
  }
  for (let k = 0; k < 70; k++) {
    const px = R() * H, py = R() * H, rr = 60 + R() * 160, a0 = R() * 7;
    x.strokeStyle = `rgba(255,255,255,${0.025 + R() * 0.03})`;
    x.lineWidth = 8 + R() * 18;
    x.beginPath();
    x.arc(px, py, rr, a0, a0 + 0.6 + R() * 0.9);
    x.stroke();
  }
  return [c, gris(H, B, 90, 170)];
}
/** terrazzo : liant clair et éclats de marbre. [rouge, vert, bleu, fréquence] */
const ECLATS = [[70, 70, 72, 2], [40, 40, 42, 1], [150, 150, 148, 4], [200, 196, 188, 5], [176, 160, 140, 3], [120, 108, 98, 1], [245, 243, 238, 6], [188, 120, 96, 1]] as const;
function terrazzo(): Motif {
  const A = bruit(H, 4, 4), R = hasard(11), c = peindre(H, (i) => { const v = 232 + (lire(A, i) - 0.5) * 10; return [v, v - 2, v - 6]; }), h = toile(H, H), x = pinceau(c), hx = pinceau(h),
    total = ECLATS.reduce((a, e) => a + e[3], 0);
  hx.fillStyle = '#808080';
  hx.fillRect(0, 0, H, H);
  for (let k = 0; k < 5200; k++) {
    let q = R() * total, j = 0;
    while (q > (ECLATS[j]?.[3] ?? Infinity)) {
      q -= ECLATS[j]?.[3] ?? 0;
      j++;
    }
    const [r, v, b] = ECLATS[j] ?? ECLATS[0], taille = 1.2 + Math.pow(R(), 2.6) * 11, px = R() * H, py = R() * H, cotes = 5 + ((R() * 4) | 0), a0 = R() * 7, f = 0.9 + R() * 0.2,
      pts = Array.from({ length: cotes }, (_, t) => {
        const a = a0 + (t / cotes) * TOUR, rr = taille * (0.55 + R() * 0.6);
        return [Math.cos(a) * rr, Math.sin(a) * rr] as const;
      });
    voisines(H, (ox, oy) => {
      if (px + ox < -20 || px + ox > H + 20 || py + oy < -20 || py + oy > H + 20) return;
      for (const [g, teinte] of [[x, `rgb(${(r * f) | 0},${(v * f) | 0},${(b * f) | 0})`], [hx, '#9a9a9a']] as const) {
        g.fillStyle = teinte;
        g.beginPath();
        pts.forEach((p, t) => { g[t ? 'lineTo' : 'moveTo'](px + ox + p[0], py + oy + p[1]); });
        g.closePath();
        g.fill();
      }
    });
  }
  return [c, h];
}
/** lames de bois : clarté et décalage du veinage de chaque lame */
const lames = (n: number, R: () => number, clarte: number, ecart: number): readonly Couleur[] => Array.from({ length: n }, () => [clarte + R() * ecart, (R() * S) | 0, (R() * S) | 0]);
/** parquet point de Hongrie en chêne */
function pointDeHongrie(): Motif {
  const CW = 128, TB = 64, G = bruit(S, 4, 2, 20, 1), N = bruit(S, 3, 5), L = lames(256, hasard(5), 0.82, 0.3);
  const point = (i: number): { f: number; k: number; joint: boolean } => {
    const x = i % H, y = (i / H) | 0, col = (x / CW) | 0, xl = x % CW, s = col % 2 ? 1 : -1, vp = (((y + s * xl) % H) + H) % H, bi = (vp / TB) | 0, vl = vp % TB,
      [f, du, dv] = L[(col * 16 + bi) % 256] ?? [1, 0, 0], u = ((xl * 1.414 + du) | 0) % S, v = ((vl * 2 + dv) | 0) % S;
    return { f, k: v * S + u, joint: xl < 1.2 || xl > CW - 1.2 || vl < 1.2 };
  };
  return [peindre(H, (i) => {
    const q = point(i), f = q.f * (0.8 + 0.36 * lire(G, q.k) + 0.1 * lire(N, q.k));
    return q.joint ? [58, 40, 26] : [borner(200 * f), borner(164 * f), borner(124 * f)];
  }), peindre(H, (i) => { const q = point(i); return gris3(q.joint ? 10 : 120 + lire(G, q.k) * 100); })];
}
/** parquet de chêne à lames décalées */
function chene(): Motif {
  const RH = 64, PL = 512, G = bruit(S, 4, 2, 18, 1), N = bruit(S, 3, 6), L = lames(64, hasard(21), 0.86, 0.24);
  const point = (i: number): { f: number; k: number; joint: boolean } => {
    const x = i % H, y = (i / H) | 0, rang = (y / RH) | 0, xo = (x + ((rang % 2) * PL) / 2 + rang * 97) % H, yl = y % RH, xl = xo % PL, [f, du, dv] = L[(rang * 2 + ((xo / PL) | 0)) % 64] ?? [1, 0, 0];
    return { f, k: (((yl * 3 + dv) | 0) % S) * S + ((xl + du) % S), joint: yl < 1.2 || xl < 1.5 };
  };
  return [peindre(H, (i) => {
    const q = point(i), f = q.f * (0.86 + 0.22 * lire(G, q.k) + 0.08 * lire(N, q.k));
    return q.joint ? [92, 72, 52] : [borner(214 * f), borner(186 * f), borner(150 * f)];
  }), peindre(H, (i) => { const q = point(i); return gris3(q.joint ? 14 : 130 + lire(G, q.k) * 90); })];
}
/** grand carrelage de grès cérame gris 60 × 60 */
function carrelage(): Motif {
  const A = bruit(H, 5, 6), B = bruit(H, 4, 40), R = hasard(3), teintes = Array.from({ length: 4 }, () => (R() - 0.5) * 14), joint = (x: number, y: number): boolean => x % 512 < 2.5 || y % 512 < 2.5;
  return [peindre(H, (i) => {
    const x = i % H, y = (i / H) | 0, v = joint(x, y) ? 120 : 172 + lire(teintes, ((x / 512) | 0) + 2 * ((y / 512) | 0)) + (lire(A, i) - 0.5) * 20 + (lire(B, i) - 0.5) * 10;
    return [v, v, v + 2];
  }), peindre(H, (i) => gris3(joint(i % H, (i / H) | 0) ? 20 : 128 + (lire(B, i) - 0.5) * 30))];
}
/** marbre de Carrare poli, dalles jointives */
function marbrePoli(): Motif {
  const F = bruit(H, 4, 2), F2 = bruit(H, 4, 3), T = bruit(H, 5, 3), C = bruit(H, 3, 2);
  return [peindre(H, (i) => {
    const x = i % H, y = (i / H) | 0;
    if (x % 512 < 1.5 || y % 512 < 1.5) return [200, 198, 194];
    const r1 = 1 - Math.abs(Math.sin(TOUR * ((0.9 * x) / H + (1.6 * y) / H) + 5.5 * lire(F, i))), r2 = 1 - Math.abs(Math.sin(TOUR * ((2 * x) / H - (1 * y) / H) + 7 * lire(F2, i))),
      halo = Math.pow(r1, 7) * 0.45 + Math.pow(r2, 9) * 0.25, coeur = Math.pow(r1, 48) * 0.55 + Math.pow(r2, 70) * 0.3, v = 246 - (lire(T, i) - 0.5) * 9 - (lire(C, i) - 0.5) * 8,
      d = halo * 48 + coeur * 80;
    return [borner(v - d), borner(v - d * 0.98), borner(v - d * 0.9 - 4 * halo)];
  }), gris(H, T, 118, 138)];
}
/** travertin clair à bandes et alvéoles */
function travertin(): Motif {
  const A = bruit(H, 5, 2, 1, 6), B = bruit(H, 4, 8), R = hasard(9),
    c = peindre(H, (i) => { const v = (lire(A, i) - 0.5) * 30 + (lire(B, i) - 0.5) * 10; return [borner(222 + v), borner(206 + v), borner(180 + v)]; }), hauteurs = gris(H, B, 100, 160), x = pinceau(c), hx = pinceau(hauteurs);
  for (let k = 0; k < 900; k++) {
    const px = R() * H, py = R() * H, w = 2 + R() * 14, hh = 1 + R() * 2.5;
    x.fillStyle = `rgba(150,128,98,${0.25 + R() * 0.35})`;
    hx.fillStyle = 'rgba(0,0,0,.6)';
    for (const g of [x, hx]) {
      g.beginPath();
      g.ellipse(px, py, w, hh, 0, 0, 7);
      g.fill();
    }
  }
  x.fillStyle = 'rgba(120,100,80,.5)';
  for (let k = 0; k < 2; k++) x.fillRect(0, k * 512, H, 1.5);
  x.fillRect(0, 0, 1.5, H);
  x.fillRect(512, 0, 1.5, H);
  return [c, hauteurs];
}
/** enduit à la chaux : nuances douces de taloche */
function chaux(): Motif {
  const A = bruit(H, 6, 2), B = bruit(H, 5, 10);
  return [peindre(H, (i) => { const v = 236 + (lire(A, i) - 0.5) * 20 + (lire(B, i) - 0.5) * 6; return [borner(v + 1), borner(v), borner(v - 4)]; }), gris(H, B, 60, 200)];
}
/** béton banché : planches de coffrage et trous de banche */
function betonBanche(): Motif {
  const A = bruit(H, 5, 3), B = bruit(H, 5, 12), W = bruit(S, 3, 2, 16, 1), R = hasard(13), planches = Array.from({ length: 8 }, () => (R() - 0.5) * 14),
    c = peindre(H, (i) => {
      const x = i % H, y = (i / H) | 0, v = 188 + (lire(A, i) - 0.5) * 40 + (lire(B, i) - 0.5) * 12 + lire(planches, (y / 128) | 0) + (lire(W, (y % S) * S + (x % S)) - 0.5) * 10 - (y % 128 < 2 ? 24 : 0);
      return [borner(v), borner(v), borner(v + 2)];
    }), h = gris(H, B, 70, 190), x = pinceau(c), hx = pinceau(h);
  const disque = (g: CanvasRenderingContext2D, teinte: string, px: number, py: number, r: number): void => {
    g.fillStyle = teinte;
    g.beginPath();
    g.arc(px, py, r, 0, 7);
    g.fill();
  };
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const px = 256 + i * 512, py = 192 + j * 512;
    disque(x, 'rgba(70,70,72,.75)', px, py, 9);
    disque(x, 'rgba(255,255,255,.12)', px, py, 16);
    disque(hx, '#000', px, py, 9);
  }
  hx.fillStyle = 'rgba(0,0,0,.5)';
  for (let k = 0; k < 8; k++) hx.fillRect(0, k * 128, H, 2);
  return [c, h];
}

/** nom enregistré dans un projet → matière, fabriquée à la demande */
export const MOTIFS: Record<string, () => Motif> = {
  whitewall: murBlanc, plaster: platre, concrete: beton, brick: brique, wood: bois, metal, marble: marbre,
  polished: betonCire, terrazzo, chevron: pointDeHongrie, oak: chene, tiles: carrelage, marblep: marbrePoli, travertin, chaux, banche: betonBanche,
};
/** dimension conseillée du motif, en mètres */
export const DIMENSIONS_MOTIFS: Readonly<Record<string, number>> = { polished: 5, terrazzo: 1.6, chevron: 1.8, tiles: 1.2, marblep: 2.4, travertin: 2.4, chaux: 3, banche: 2.4, marble: 2, wood: 2, concrete: 3, oak: 3.2 };
/** brillance du sol, de 0 (mat) à 1 (miroir) */
export const BRILLANCES: Readonly<Record<string, number>> = { polished: 0.55, terrazzo: 0.45, marblep: 0.6, marble: 0.5, tiles: 0.4, travertin: 0.22, chevron: 0.25, oak: 0.22, wood: 0.22, concrete: 0.2, none: 0.12,
  whitewall: 0.1, plaster: 0.1, murblanc: 0.1, metal: 0.3, brick: 0.05, chaux: 0.1, banche: 0.12 };
