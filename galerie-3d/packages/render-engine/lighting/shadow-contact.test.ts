import { describe, expect, it } from 'vitest';
import { SOL } from './shadow-config.ts';
import { ombreAuSol, ombreDeCadre, poidsHauteur, type ImageOmbre, type Lampe, type Morceau } from './shadow-contact.ts';
import { flou, lire } from './shadow-utils.ts';

const IDENTITE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
/** boîte de l × h × p mètres, centrée en (x, z), posée à la hauteur y */
function boite(l: number, h: number, p: number, x = 0, y = 0, z = 0): Morceau {
  const P: number[] = [], I: number[] = [];
  for (const a of [-1, 1]) for (const b of [0, 1]) for (const c of [-1, 1]) P.push(x + (a * l) / 2, y + b * h, z + (c * p) / 2);
  for (const [a, b, c, d] of [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]] as const) I.push(a, b, c, a, c, d);
  return { P, I, M: IDENTITE };
}
/** lumière à gauche (x négatif) */
const GAUCHE: Lampe = { x: -3, y: 2, z: 0, r: 0.6, f: 0.6 };
const force = (o: ImageOmbre, x: number, z: number): number => lire(o.A, Math.floor(((z - o.cz + o.p / 2) / o.p) * o.nz) * o.nx + Math.floor(((x - o.cx + o.l / 2) / o.l) * o.nx));
function faire(m: readonly Morceau[], sources: readonly Lampe[] = [GAUCHE], dedans: ((x: number, z: number) => boolean) | null = null): ImageOmbre {
  const o = ombreAuSol(m, sources, false, dedans, 170);
  if (!o) throw new Error('ombre vide');
  return o;
}

describe('ombre au sol', () => {
  const pied = [boite(0.04, 0.5, 0.04)];
  it('part du pied, à l’opposé de la lumière, sans rond autour', () => {
    const o = faire(pied);
    expect(force(o, 0.05, 0)).toBeGreaterThan(0.2);
    expect(force(o, 0.05, 0)).toBeGreaterThan(5 * force(o, -0.06, 0));
    expect(force(o, 0, 0.07)).toBeLessThan(0.05);
  });
  it('est la plus forte au contact, puis fond', () => {
    const o = faire(pied), f = [0.04, 0.1, 0.2, 0.3].map((x) => force(o, x, 0));
    f.slice(1).forEach((v, i) => { expect(v).toBeLessThan(lire(f, i)); });
  });
  it('n’a pas d’ombre distincte pour un dossier', () => {
    const chaise = [...pied, boite(0.05, 0.3, 0.4, 0, 0.6)], sans = faire(pied), avec = faire(chaise);
    /* là où tomberait l'ombre du dossier : presque rien de plus */
    expect(force(avec, 1.2, 0) - force(sans, 1.2, 0)).toBeLessThan(0.05);
  });
  it('reste longue pour un volume posé au sol', () => {
    const socle = faire([boite(0.4, 1, 0.4)]), plateau = faire([boite(0.4, 0.05, 0.4, 0, 0.95)]);
    expect(force(socle, 0.5, 0)).toBeGreaterThan(0.12);
    expect(force(socle, 0.5, 0)).toBeGreaterThan(force(plateau, 0.5, 0));
  });
  it('suit la direction de la lumière', () => {
    const o = faire(pied, [{ ...GAUCHE, x: 0, z: 3 }]);
    expect(force(o, 0, -0.05)).toBeGreaterThan(5 * force(o, 0, 0.06));
  });
  it('s’arrête au mur et au bord de l’image', () => {
    const o = faire([boite(0.4, 1, 0.4)], [GAUCHE], (x) => x < 0.3);
    expect(force(o, 0.25, 0)).toBeGreaterThan(0);
    expect(force(o, 0.4, 0)).toBe(0);
    expect(lire(o.A, 0)).toBe(0);
  });
  it('ignore un objet vide ou entièrement au-dessus de 2 m', () => {
    expect(ombreAuSol([], [GAUCHE], false, null, 170)).toBeNull();
    expect(ombreAuSol([boite(1, 0.1, 1, 0, 2.5)], [GAUCHE], false, null, 170)).toBeNull();
  });
  it('faiblit avec la hauteur, moins vite pour un volume plein', () => {
    expect(poidsHauteur(0, 0)).toBeCloseTo(1 + SOL.contact.force);
    expect(poidsHauteur(0.9, 0)).toBeLessThan(0.1);
    expect(poidsHauteur(0.9, 1)).toBeGreaterThan(0.5);
  });
});

describe('outils', () => {
  it('le flou garde la quantité d’ombre et sa symétrie', () => {
    const A = new Float32Array(61 * 61);
    A[30 * 61 + 30] = 1;
    const f = flou(A, 61, 61, 4);
    expect(f.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 4);
    expect(lire(f, 30 * 61 + 25)).toBeCloseTo(lire(f, 30 * 61 + 35), 6);
  });
  it('l’ombre d’un cadre est symétrique et plus forte dessous', () => {
    const o = ombreDeCadre(1, 0.8, 0.025);
    expect(force(o, -0.55, 0)).toBeCloseTo(force(o, 0.55, 0), 1);
    expect(force(o, 0, -0.45)).toBeGreaterThan(force(o, 0, 0.45));
  });
});
