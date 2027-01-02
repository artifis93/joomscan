/* ===== Exporter en vidéo, 3/4 : fabriquer le fichier =====
   Les images sont calculées une par une (30 par seconde), pas filmées en direct : un appareil lent met plus de temps mais la vidéo reste fluide.
   Encodage par le navigateur (WebCodecs), fichier .mp4 écrit par vendor/mp4-muxer. Limites : les œuvres vidéo ne sont pas synchronisées ;
   la vidéo est construite en mémoire (compter environ 120 Mo par minute en 1080p). */
import { FREQUENCE } from './son.ts';

/** images par seconde */
export const IPS = 30;
const DEBIT_SON = 160e3;
/** largeur et hauteur en points, débit en bits par seconde */
export interface Destination { readonly nom: string; w: number; h: number; debit: number; readonly pourquoi: string }
/** « Pour où ? » : le choix adapte la forme de l'image, la définition et le débit */
export const DESTINATIONS: Readonly<Record<string, Destination>> = {
  youtube: { nom: 'YouTube, Vimeo, site web — paysage 16:9, 1080p', w: 1920, h: 1080, debit: 16e6, pourquoi: 'Image en largeur, comme un écran d’ordinateur ou de télévision : le format normal de YouTube et de Vimeo, en haute définition.' },
  uhd: { nom: 'YouTube 4K — paysage 16:9, 2160p', w: 3840, h: 2160, debit: 45e6, pourquoi: 'Quatre fois plus de points que la haute définition : le plus beau rendu, mais un calcul très long et un fichier très lourd (environ 340 Mo par minute). Pour un ordinateur puissant.' },
  leger: { nom: 'Envoi léger — paysage 16:9, 720p', w: 1280, h: 720, debit: 8e6, pourquoi: 'Même forme, moins de points : le fichier pèse deux fois moins et se calcule plus vite. Pour un courriel ou un essai.' },
  vertical: { nom: 'Instagram, TikTok, Shorts — vertical 9:16', w: 1080, h: 1920, debit: 16e6, pourquoi: 'Image en hauteur, comme un téléphone tenu droit. La caméra recule ou élargit sa vue pour que chaque tableau tienne en entier.' },
  carre: { nom: 'Facebook, Instagram — carré 1:1', w: 1080, h: 1080, debit: 12e6, pourquoi: 'Image carrée, bien affichée dans les fils d’actualité.' },
};
/** Poids prévu du fichier, en Mo */
export const poidsVideo = (duree: number, d: Destination): number => Math.max(1, Math.round((duree * (d.debit + DEBIT_SON)) / 8e6));

export interface Codec { readonly id: string; readonly nom: string; readonly mux: string; readonly codec: string; readonly codec4k: string; readonly plus: object }
/** du meilleur au plus courant */
const CODECS: readonly Codec[] = [
  { id: 'h265', nom: 'H.265', mux: 'hevc', codec: 'hvc1.1.6.L123.B0', codec4k: 'hvc1.1.6.L153.B0', plus: { hevc: { format: 'hevc' } } },
  { id: 'h264', nom: 'H.264', mux: 'avc', codec: 'avc1.640028', codec4k: 'avc1.640033', plus: { avc: { format: 'avc' } } },
  { id: 'vp9', nom: 'VP9', mux: 'vp9', codec: 'vp09.00.40.08', codec4k: 'vp09.00.50.08', plus: {} },
];
const SONS = [{ mux: 'aac', codec: 'mp4a.40.2' }, { mux: 'opus', codec: 'opus' }] as const;
export const reglageVideo = (c: Codec, d: Destination): VideoEncoderConfig =>
  ({ codec: Math.max(d.w, d.h) > 1920 ? c.codec4k : c.codec, width: d.w, height: d.h, bitrate: d.debit, framerate: IPS, ...c.plus });
const reglageSon = (codec: string): AudioEncoderConfig => ({ codec, sampleRate: FREQUENCE, numberOfChannels: 2, bitrate: DEBIT_SON });

/** ce qui est utilisé de mp4-muxer */
interface Ecriture { addVideoChunk: (c: EncodedVideoChunk, m?: EncodedVideoChunkMetadata) => void; addAudioChunk: (c: EncodedAudioChunk, m?: EncodedAudioChunkMetadata) => void; finalize: () => void; readonly target: { readonly buffer: ArrayBuffer } }
interface BibliothequeMp4 { readonly Muxer: new (o: object) => Ecriture; readonly ArrayBufferTarget: new () => object }
const mp4 = (): BibliothequeMp4 | undefined => (globalThis as { Mp4Muxer?: BibliothequeMp4 }).Mp4Muxer;
export const videoPossible = (): boolean => 'VideoEncoder' in globalThis && 'VideoFrame' in globalThis && mp4() !== undefined;

type Signaler = (ou: string, e: unknown) => void;
/** Les formats que cet appareil sait fabriquer, du meilleur au plus courant */
export async function codecsPossibles(d: Destination, signaler: Signaler): Promise<Codec[]> {
  const possibles: Codec[] = [];
  if (videoPossible()) for (const c of CODECS) {
    try { if ((await VideoEncoder.isConfigSupported(reglageVideo(c, d))).supported) possibles.push(c); }
    catch (e) { signaler(`format vidéo ${c.nom}`, e); }
  }
  return possibles;
}
/** « Automatique » : le meilleur disponible ; un choix précis indisponible : le suivant */
export const choisirCodec = (possibles: readonly Codec[], voulu: string): Codec | null => possibles.find((c) => c.id === voulu) ?? possibles[0] ?? null;
async function codecSonPossible(signaler: Signaler): Promise<(typeof SONS)[number] | null> {
  for (const a of SONS) {
    try { if ((await AudioEncoder.isConfigSupported(reglageSon(a.codec))).supported) return a; }
    catch (e) { signaler(`format audio ${a.mux}`, e); }
  }
  return null;
}

/** laisse l'écran se redessiner et le bouton « Arrêter » répondre, sans le ralentissement des minuteries d'un onglet caché */
const pause = (): Promise<void> => new Promise((fini) => {
  const m = new MessageChannel();
  m.port1.onmessage = () => { m.port1.close(); fini(); };
  m.port2.postMessage(0);
});
/** Découpe la bande-son en morceaux d'un dixième de seconde, voie gauche puis voie droite */
export function* morceauxDeSon(son: Pick<AudioBuffer, 'length' | 'numberOfChannels' | 'getChannelData'>, taille = 4800): Generator<AudioDataInit> {
  const gauche = son.getChannelData(0), droite = son.getChannelData(Math.min(1, son.numberOfChannels - 1));
  for (let o = 0; o < son.length; o += taille) {
    const n = Math.min(taille, son.length - o), data = new Float32Array(2 * n);
    data.set(gauche.subarray(o, o + n), 0);
    data.set(droite.subarray(o, o + n), n);
    yield { format: 'f32-planar', sampleRate: FREQUENCE, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round((o * 1e6) / FREQUENCE), data };
  }
}

export interface Fabrication {
  readonly destination: Destination; readonly codec: Codec; readonly duree: number; readonly son: AudioBuffer | null;
  /** canevas à la taille de la vidéo */ readonly toile: HTMLCanvasElement;
  /** dessine sur la toile l'image de l'instant t (en secondes) */ readonly dessiner: (t: number) => void;
  /** part faite, de 0 à 1 */ readonly suivi: (part: number) => void;
  /** vrai pour abandonner */ readonly arret: () => boolean;
  readonly signaler: Signaler;
}
/** son : format de la bande-son, null si la vidéo est muette */
export interface Fichier { readonly blob: Blob; readonly codec: Codec; readonly son: string | null }
/** Fabrique le fichier .mp4 ; null si on a abandonné */
export async function encoder(o: Fabrication): Promise<Fichier | null> {
  const { destination: d, toile, son } = o, bibliotheque = mp4(), codecSon = son ? await codecSonPossible(o.signaler) : null;
  if (!bibliotheque) throw new Error('écriture de fichiers .mp4 indisponible');
  const fichier = new bibliotheque.Muxer({
    target: new bibliotheque.ArrayBufferTarget(), video: { codec: o.codec.mux, width: d.w, height: d.h, frameRate: IPS },
    ...(codecSon ? { audio: { codec: codecSon.mux, numberOfChannels: 2, sampleRate: FREQUENCE } } : {}), fastStart: 'in-memory',
  });
  const erreurs: unknown[] = [], error = (e: unknown): void => { erreurs.push(e); };
  const verifier = (): void => { if (erreurs.length > 0) throw erreurs[0] instanceof Error ? erreurs[0] : new Error(String(erreurs[0])); };
  const video = new VideoEncoder({ output: (c, m) => { fichier.addVideoChunk(c, m); }, error });
  let audio: AudioEncoder | undefined;
  try {
    video.configure(reglageVideo(o.codec, d));
    const images = Math.ceil(o.duree * IPS);
    for (let i = 0; i < images; i++) {
      if (o.arret()) return null;
      verifier();
      o.dessiner(i / IPS);
      const image = new VideoFrame(toile, { timestamp: Math.round((i * 1e6) / IPS), duration: Math.round(1e6 / IPS) });
      video.encode(image, { keyFrame: i % (2 * IPS) === 0 });
      image.close();
      while (video.encodeQueueSize > 4 && erreurs.length === 0) await pause();
      if (i % 3 === 0) { o.suivi(i / images); await pause(); }
    }
    await video.flush();
    if (son && codecSon) {
      audio = new AudioEncoder({ output: (c, m) => { fichier.addAudioChunk(c, m); }, error });
      audio.configure(reglageSon(codecSon.codec));
      for (const m of morceauxDeSon(son)) {
        const a = new AudioData(m);
        audio.encode(a);
        a.close();
        while (audio.encodeQueueSize > 8 && erreurs.length === 0) await pause();
      }
      await audio.flush();
    }
    verifier();
    fichier.finalize();
    o.suivi(1);
    return { blob: new Blob([fichier.target.buffer], { type: 'video/mp4' }), codec: o.codec, son: codecSon?.mux ?? null };
  } finally { for (const e of [video, audio]) if (e && e.state !== 'closed') e.close(); }
}
