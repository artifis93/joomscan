import { expect, it } from 'vitest';
import { partieDessinee, tailleSvg } from './logos.ts';

it('retire les marges transparentes', () => {
  const points = new Uint8ClampedArray(6 * 5 * 4), opaque = (x: number, y: number, a = 255): void => { points[(y * 6 + x) * 4 + 3] = a; };
  expect(partieDessinee(points, 6, 5)).toBeNull();
  opaque(0, 0, 8); // trace invisible : ne compte pas
  opaque(4, 1); opaque(2, 3);
  expect(partieDessinee(points, 6, 5)).toEqual({ x: 2, y: 1, l: 3, h: 3 });
});
it('taille d’un SVG : son cadre, sinon ses dimensions, sinon un carré', () => {
  expect(tailleSvg('0 0 200 100', '10', '10')).toEqual({ l: 1000, h: 500, cadre: null });
  expect(tailleSvg('0,0,50,100', null, null)).toEqual({ l: 500, h: 1000, cadre: null });
  expect(tailleSvg(null, '80px', '40px')).toEqual({ l: 1000, h: 500, cadre: '0 0 80 40' });
  expect(tailleSvg('', null, null)).toEqual({ l: 1000, h: 1000, cadre: '0 0 300 300' });
});
