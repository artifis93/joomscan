import { expect, it } from 'vitest';
import type { Codec } from './encodage.ts';
import type { Montage } from './montage.ts';
import { completerReglages, descriptionVideo, phraseCodec, phraseFin } from './reglages.ts';

it('un projet sans vidéo reçoit les réglages de départ, au titre de l’exposition', () => {
  const r = completerReglages(undefined, 'Été');
  expect([r.dest, r.duree, r.gen[0]?.titre, r.fin.length, r.leg.cadre]).toEqual(['youtube', 6, 'Été', 2, 'boite']);
  expect(completerReglages(null, '').gen[0]?.titre).toBe('Galerie 3D');
});
it('l’objet du projet est complété sur place, sans toucher à ce qui est bon', () => {
  const lus = { dest: 'carre', volume: 0, gen: [], leg: { taille: 150, couleur: 3 } }, r = completerReglages(lus, 'x');
  expect(r).toBe(lus);
  expect([r.dest, r.volume, r.gen, r.leg.taille, r.leg.couleur]).toEqual(['carre', 0, [], 150, '#ffffff']);
});
it('un fichier abîmé ou modifié à la main redevient utilisable', () => {
  const r = completerReglages({ dest: 'toString', vitesse: 'constructor', duree: 9999, leg: null, exclus: ['a', 3], polices: [{ id: 'p', nom: 'P', data: 'https://ailleurs' }, { id: 'q', nom: 'Q', data: 'data:x' }, null],
    gen: [null, 'x', { titre: 'A', logo: 'https://ailleurs/x.png' }, { logo: 'data:image/png;base64,AA' }], fin: 'non' }, 'x');
  expect([r.dest, r.vitesse, r.duree, r.exclus, r.leg.taille]).toEqual(['youtube', 'normale', 600, ['a'], 100]);
  expect(r.polices.map((p) => p.id)).toEqual(['q']);
  expect(r.gen).toEqual([{ titre: 'A' }, { logo: 'data:image/png;base64,AA' }]);
  expect(r.fin).toHaveLength(2);
  expect([NaN, 0, -3].map((duree) => completerReglages({ duree }, '').duree)).toEqual([6, 6, 1]);
});
it('description : lien, chapitres espacés d’au moins 10 secondes, seulement s’il y en a deux', () => {
  const pose = { x: 0, z: 0, y: 0, ry: 0, pitch: 0, fov: 1 }, arret = (t0: number, titre: string, artiste = ''): Montage['plans'][number] => ({ type: 'arret', pose, id: titre, nom: { titre, artiste }, t0, d: 5 });
  const m: Montage = { duree: 90, plans: [arret(6, 'trop tôt'), arret(12, 'Opus', 'Une artiste'), arret(18, 'trop près'), arret(75, 'Deux')] };
  expect(descriptionVideo(m, '', 'https://x.fr')).toBe('Galerie 3D — visite de l’exposition\n\nVisiter la galerie en 3D : https://x.fr\n\n0:00 Générique\n0:12 Opus — Une artiste\n1:15 Deux\n');
  expect(descriptionVideo({ duree: 20, plans: [arret(12, 'Seul')] }, 'Expo', '')).toBe('Expo — visite de l’exposition\n');
});
it('phrases : format de l’appareil et vidéo finie', () => {
  const codec = (id: string, nom: string): Codec => ({ id, nom, mux: '', codec: '', codec4k: '', plus: {} }), h264 = codec('h264', 'H.264'), h265 = codec('h265', 'H.265');
  expect(phraseCodec([], 'auto')).toMatch(/ne sait pas créer/);
  expect(phraseCodec([h265, h264], 'auto')).toMatch(/^La vidéo sera en H\.265/);
  expect(phraseCodec([h265, h264], 'h264')).toBe('La vidéo sera en H.264. YouTube et les réseaux sociaux l’acceptent.');
  expect(phraseCodec([h264], 'h265')).toMatch(/^Cet appareil ne sait pas fabriquer du H\.265 : la vidéo sera en H\.264 \(le H\.265/);
  expect(phraseFin(65, 2.34e6, 'H.264', 'mis')).toBe('Vidéo prête : 1 min 05 s, 2.3 Mo, H.264, avec le son.');
  expect(phraseFin(5, 1e6, 'VP9', null)).toMatch(/, sans son\.$/);
});
