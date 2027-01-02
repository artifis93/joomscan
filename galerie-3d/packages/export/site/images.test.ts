import { describe, expect, it } from 'vitest';
import { allegerImages, empreinte, separerImages } from './images.ts';

const image = (c: string, n = 6000, type = 'image/png'): string => `data:${type};base64,${c.repeat(n)}`;
const jamais = (e: unknown): void => { throw e; };
describe('images du dossier publié', () => {
  it('empreinte : stable, et différente pour un seul signe changé', () => {
    expect(empreinte('galerie')).toBe(empreinte('galerie'));
    expect(empreinte('galerie')).toHaveLength(11);
    expect(empreinte('galerie')).not.toBe(empreinte('galeriE'));
  });
  it('une image présente deux fois ne donne qu’un fichier, à l’octet près', async () => {
    const r = await separerImages(JSON.stringify({ works: [{ img: image('AAAA') }, { img: image('AAAA') }, { img: image('////', 2000, 'audio/mpeg') }], S: { title: 'A' } }), jamais);
    const j = JSON.parse(r.json) as { works: { img: string }[] };
    expect(r.fichiers.map((f) => [f.name.slice(-3), f.data.length, f.data[0]])).toEqual([['png', 18000, 0], ['mp3', 6000, 255]]);
    expect(j.works[0]?.img).toBe(r.fichiers[0]?.name);
    expect(j.works[1]?.img).toBe(j.works[0]?.img);
  });
  it('petite image : laissée dans l’exposition', async () => {
    const t = JSON.stringify({ a: image('AAAA', 10) });
    expect((await separerImages(t, jamais)).json).toBe(t);
  });
  it('image abîmée : signalée et gardée, le reste est publié', async () => {
    const signalees: unknown[] = [], r = await separerImages(JSON.stringify({ a: image('!!!!'), b: image('AAAA') }), (e) => signalees.push(e));
    expect(signalees).toHaveLength(1);
    expect(r.fichiers).toHaveLength(1);
    expect((JSON.parse(r.json) as { a: string }).a).toBe(image('!!!!'));
  });
  it('allègement : une fois par image, jamais plus lourde, panne sans perte', async () => {
    let appels = 0;
    const lourde = image('AAAA', 20000), autre = image('BBBB', 20000), panne = image('CCCC', 20000), signalees: unknown[] = [];
    const r = JSON.parse(await allegerImages(JSON.stringify({ S: { layer: 1, t: 2 }, a: lourde, b: lourde, c: autre, d: panne }), (v) => {
      appels++;
      if (v === panne) return Promise.reject(new Error('illisible'));
      return Promise.resolve(v === lourde ? 'petite' : `${v}plus lourde`);
    }, (e) => signalees.push(e))) as Record<string, unknown>;
    expect(r).toEqual({ S: { t: 2 }, a: 'petite', b: 'petite', c: autre, d: panne });
    expect([appels, signalees.length]).toEqual([3, 1]);
  });
});
