import { afterEach, expect, it, vi } from 'vitest';
import { creerPolices, POLICES } from './polices.ts';

const importee = { id: 'perso-1', nom: 'À moi', data: 'data:font/woff2;base64,QUJD' };
const faux = (echec = false): { faces: unknown[][]; ajoutees: unknown[] } => {
  const faces: unknown[][] = [], ajoutees: unknown[] = [];
  vi.stubGlobal('FontFace', class { constructor(...p: unknown[]) { faces.push(p); } load(): Promise<void> { return echec ? Promise.reject(new Error('abîmée')) : Promise.resolve(); } });
  vi.stubGlobal('document', { fonts: { add: (f: unknown) => ajoutees.push(f) } });
  return { faces, ajoutees };
};
afterEach(() => { vi.unstubAllGlobals(); });

it('écriture donnée au canevas', () => {
  const { fonte } = creerPolices({ fichiers: () => '{}', importees: () => [importee], signaler: vi.fn() });
  expect(fonte('georgia', true, 20)).toBe('700 20px Georgia, "Times New Roman", serif');
  expect(fonte('montserrat', true, 20)).toBe('800 20px "g3dv-montserrat", system-ui, sans-serif');
  expect(fonte('montserrat', false, 20)).toBe('400 20px "g3dv-montserrat", system-ui, sans-serif');
  expect(fonte('anton', true, 20)).toBe('400 20px "g3dv-anton", system-ui, sans-serif'); // une seule épaisseur
  expect(fonte('perso-1', true, 20)).toBe('700 20px "g3dv-perso-1", system-ui, sans-serif');
  expect(fonte('retirée', false, 20)).toBe('400 20px "g3dv-absente", system-ui, sans-serif');
});
it('une police est chargée une seule fois, avec ses seuls fichiers', async () => {
  const { faces, ajoutees } = faux(), fichiers = vi.fn(() => JSON.stringify({ 'lato.400.latin': 'QQ==', 'lato.700.greek': 'QQ==', 'inter.400.latin': 'QQ==' }));
  const { charger } = creerPolices({ fichiers, importees: () => [importee], signaler: vi.fn() });
  await Promise.all([charger('lato'), charger('lato'), charger('georgia'), charger('perso-1'), charger('inconnue')]);
  expect(faces.map((f) => [f[0], (f[2] as { weight?: string } | undefined)?.weight])).toEqual([['g3dv-lato', '400'], ['g3dv-lato', '700'], ['g3dv-perso-1', undefined]]);
  expect(ajoutees).toHaveLength(3);
  expect(fichiers).toHaveBeenCalledTimes(1);
});
it('une police abîmée est signalée sans arrêter la vidéo', async () => {
  faux(true);
  const signaler = vi.fn();
  await creerPolices({ fichiers: () => '{}', importees: () => [importee], signaler }).charger('perso-1');
  await creerPolices({ fichiers: () => 'abîmé', importees: () => [], signaler }).charger('lato');
  expect(signaler.mock.calls.map((c) => c[0] as string)).toEqual(['police perso-1', 'police lato']);
});
it('22 polices, toutes différentes', () => {
  const ids = POLICES.flatMap(([, f]) => f.map(([id]) => id));
  expect(ids).toHaveLength(22);
  expect(new Set(ids).size).toBe(22);
});
