import { afterEach, expect, it, vi } from 'vitest';
import { choisirCodec, codecsPossibles, DESTINATIONS, encoder, IPS, morceauxDeSon, poidsVideo } from './encodage.ts';
import { placerCommentaires } from './son.ts';
import { noirVideo, type Montage } from './montage.ts';

const destination = { nom: 'essai', w: 160, h: 90, debit: 4e5, pourquoi: '' };
/** navigateur imité : formats acceptés, et panne à une image donnée */
function navigateur(acceptes: readonly string[], panne = -1): { images: { t: number; cle: boolean }[]; fermes: number; finis: number } {
  const vu = { images: [] as { t: number; cle: boolean }[], fermes: 0, finis: 0 };
  vi.stubGlobal('VideoFrame', class { timestamp: number; constructor(_: unknown, o: { timestamp: number }) { this.timestamp = o.timestamp; } close(): void { /* rien */ } });
  vi.stubGlobal('VideoEncoder', class {
    static isConfigSupported(c: { codec: string }): Promise<object> { return c.codec.startsWith('vp09') ? Promise.reject(new Error('inconnu')) : Promise.resolve({ supported: acceptes.some((a) => c.codec.startsWith(a)) }); }
    state = 'configured'; encodeQueueSize = 0;
    readonly o: { error: (e: Error) => void };
    constructor(o: { error: (e: Error) => void }) { this.o = o; }
    configure(): void { /* rien */ }
    encode(f: { timestamp: number }, { keyFrame }: { keyFrame: boolean }): void { if (vu.images.length === panne) this.o.error(new Error('panne')); vu.images.push({ t: f.timestamp, cle: keyFrame }); }
    flush(): Promise<void> { return Promise.resolve(); }
    close(): void { vu.fermes++; this.state = 'closed'; }
  });
  vi.stubGlobal('Mp4Muxer', { ArrayBufferTarget: class { buffer = new ArrayBuffer(3); }, Muxer: class { target: unknown; constructor(o: { target: unknown }) { this.target = o.target; } finalize(): void { vu.finis++; } } });
  return vu;
}
afterEach(() => { vi.unstubAllGlobals(); });
const fabriquer = async (arret = (): boolean => false): Promise<unknown> => {
  const codec = choisirCodec(await codecsPossibles(destination, vi.fn()), 'auto');
  if (!codec) throw new Error('aucun format');
  return encoder({ destination, codec, duree: 3, son: null, toile: {} as HTMLCanvasElement, dessiner: vi.fn(), suivi: vi.fn(), arret, signaler: vi.fn() });
};

it('formats : seulement ceux de l’appareil, le choix de la personne sinon le meilleur', async () => {
  navigateur(['hvc1', 'avc1']);
  const signaler = vi.fn(), L = await codecsPossibles(destination, signaler);
  expect(L.map((c) => c.id)).toEqual(['h265', 'h264']);
  expect(signaler).toHaveBeenCalledWith('format vidéo VP9', expect.any(Error));
  expect([choisirCodec(L, 'auto')?.id, choisirCodec(L, 'h264')?.id, choisirCodec(L, 'vp9')?.id, choisirCodec([], 'auto')]).toEqual(['h265', 'h264', 'h265', null]);
  vi.unstubAllGlobals();
  expect(await codecsPossibles(destination, signaler)).toEqual([]);
});
it('toutes les images, une image complète toutes les 2 secondes, et l’encodeur est fermé', async () => {
  const vu = navigateur(['avc1']);
  expect(await fabriquer()).toMatchObject({ codec: { id: 'h264' }, son: null });
  expect(vu.images).toHaveLength(3 * IPS);
  expect(vu.images.flatMap((im, i) => (im.cle ? [i] : []))).toEqual([0, 2 * IPS]);
  expect(vu.images[30]?.t).toBe(1e6);
  expect([vu.fermes, vu.finis]).toEqual([1, 1]);
});
it('abandon ou panne en route : pas de fichier, encodeur fermé', async () => {
  let vu = navigateur(['avc1']), n = 0;
  expect(await fabriquer(() => ++n > 5)).toBeNull();
  expect([vu.images.length, vu.fermes, vu.finis]).toEqual([5, 1, 0]);
  vu = navigateur(['avc1'], 4);
  await expect(fabriquer()).rejects.toThrow('panne');
  expect([vu.fermes, vu.finis]).toEqual([1, 0]);
});
it('le son est découpé sans rien perdre ; un son sur une voie va des deux côtés', () => {
  const voie = Float32Array.from({ length: 10 }, (_, i) => i), L = [...morceauxDeSon({ length: 10, numberOfChannels: 1, getChannelData: () => voie }, 4)];
  expect(L.map((m) => m.numberOfFrames)).toEqual([4, 4, 2]);
  expect([...(L[2]?.data as Float32Array)]).toEqual([8, 9, 8, 9]);
  expect(L[1]?.timestamp).toBe(83);
});
it('poids prévu et formes des destinations', () => {
  const { youtube, vertical, carre } = DESTINATIONS;
  if (!youtube || !vertical || !carre) throw new Error('destination absente');
  expect([poidsVideo(60, youtube), poidsVideo(0.1, destination)]).toEqual([121, 1]);
  expect([youtube.w / youtube.h, vertical.h / vertical.w, carre.w / carre.h].map((v) => +v.toFixed(3))).toEqual([1.778, 1.778, 1]);
});

const pose = { x: 0, z: 0, y: 1.6, ry: 0, pitch: 0, fov: 0.8 };
const montage: Montage = { duree: 20, plans: [
  { type: 'carton', ou: 'debut', carton: {}, t0: 0, d: 4 }, { type: 'attente', pose, t0: 4, d: 1 }, { type: 'arret', pose, id: 'a', nom: null, t0: 5, d: 6 }, { type: 'arret', pose, id: 'b', nom: null, t0: 11, d: 6 }, { type: 'carton', ou: 'fin', carton: {}, t0: 17, d: 3 }] };
it('un commentaire commence après l’arrivée ; la musique remonte quand il finit, au plus tard au départ', () => {
  expect(placerCommentaires(montage, new Map([['a', { duration: 2 }], ['b', { duration: 60 }], ['absent', { duration: 1 }]]))).toEqual([
    { id: 'a', debut: 5.3, duree: 5.7, reprise: 7.3 }, { id: 'b', debut: 11.3, duree: 5.7, reprise: 17 }]);
});
it('fondu au noir : au début, à la fin et entre un carton et la visite, pas entre deux tableaux', () => {
  const noir = (t: number): number => +noirVideo(montage, t).toFixed(2);
  expect([0, 0.25, 2, 4, 4.5, 8, 11, 17, 20].map(noir)).toEqual([1, 0.5, 0, 1, 0, 0, 0, 1, 1]);
});
