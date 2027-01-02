/* ===== Exporter en vidéo : la bande-son ===== */
import type { Montage } from './montage.ts';

export const FREQUENCE = 48000;
/** un son « data: » est lu sans requête : une page peut avoir l'interdiction d'en faire, même vers elle-même */
async function octetsDe(source: Blob | string): Promise<ArrayBuffer> {
  if (typeof source !== 'string') return source.arrayBuffer();
  if (source.startsWith('data:')) return Uint8Array.from(atob(source.slice(source.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer;
  return (await fetch(source)).arrayBuffer();
}
/** Un fichier, ou l'adresse d'un son du projet → échantillons à 48 kHz */
export async function decoderSon(source: Blob | string): Promise<AudioBuffer> {
  return new OfflineAudioContext(2, 1, FREQUENCE).decodeAudioData(await octetsDe(source));
}

/** secondes entre l'arrivée devant le tableau et le début de son commentaire */
const SILENCE = 0.3;
export interface Commentaire { readonly id: string; /** début et durée du commentaire dans la vidéo */ readonly debut: number; readonly duree: number; /** la musique remonte */ readonly reprise: number }
/** Place des commentaires dans la vidéo ; durees : secondes de chaque commentaire, par tableau */
export const placerCommentaires = (m: Montage, durees: ReadonlyMap<string, { readonly duration: number }>): readonly Commentaire[] => m.plans.flatMap((p) => {
  const voix = p.type === 'arret' ? durees.get(p.id) : undefined;
  return p.type === 'arret' && voix ? [{ id: p.id, debut: p.t0 + SILENCE, duree: Math.max(0.1, p.d - SILENCE), reprise: Math.min(p.t0 + p.d, p.t0 + SILENCE + voix.duration) }] : [];
});

/** La musique en boucle, baissée pendant le commentaire d'un tableau, fondue au début et à la fin ; null s'il n'y a rien à entendre */
export async function bandeSon(m: Montage, musique: AudioBuffer | null, volume: number, voix: ReadonlyMap<string, AudioBuffer>): Promise<AudioBuffer | null> {
  const paroles = placerCommentaires(m, voix);
  if (!musique && paroles.length === 0) return null;
  const ctx = new OfflineAudioContext(2, Math.ceil(m.duree * FREQUENCE), FREQUENCE);
  const source = (son: AudioBuffer): AudioBufferSourceNode => { const s = ctx.createBufferSource(); s.buffer = son; return s; };
  if (musique) {
    const s = source(musique), baisse = ctx.createGain(), fondu = ctx.createGain(), monte = Math.min(1.5, m.duree / 3);
    s.loop = true;
    baisse.gain.value = volume;
    for (const p of paroles) { baisse.gain.setTargetAtTime(volume * 0.2, p.debut - SILENCE, 0.15); baisse.gain.setTargetAtTime(volume, p.reprise, 0.3); }
    fondu.gain.setValueAtTime(0, 0);
    fondu.gain.linearRampToValueAtTime(1, monte);
    fondu.gain.setValueAtTime(1, Math.max(monte, m.duree - 2.5));
    fondu.gain.linearRampToValueAtTime(0, m.duree);
    s.connect(baisse).connect(fondu).connect(ctx.destination);
    s.start();
  }
  for (const p of paroles) {
    const son = voix.get(p.id);
    if (!son) continue;
    const s = source(son);
    s.connect(ctx.destination);
    s.start(p.debut, 0, p.duree);
  }
  return ctx.startRendering();
}
