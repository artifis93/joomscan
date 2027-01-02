import { describe, expect, it } from 'vitest';
import { adresseDossier, codeACopier, modeEmploi, nomDossier } from './integration.ts';

describe('intégration dans un site', () => {
  it('nom du dossier : toujours utilisable dans une adresse', () => {
    expect(['', '  ', 'Mon expo été !', '--', '../x'].map(nomDossier)).toEqual(['expo3d', 'expo3d', 'Mon-expo-t', 'expo3d', 'x']);
  });
  it('adresse : https ajouté, barres et guillemets en trop retirés', () => {
    expect(adresseDossier('monsite.fr//', 'a b')).toBe('https://monsite.fr/a-b/');
    expect(adresseDossier('http://m.fr"><script>', '')).toBe('http://m.frscript/expo3d/');
    expect(adresseDossier('', 'x')).toBe('https://VOTRE-SITE/x/');
  });
  it('code : l’adresse, la hauteur et un titre qui ne casse pas la balise', () => {
    for (const site of ['wp', 'jo'] as const) {
      const code = codeACopier(site, 'https://m.fr/x/index.html', 75, 'L’expo "été"');
      expect(code).toContain('src="https://m.fr/x/index.html"');
      expect(code).toContain('75vh');
      expect(code).toContain('title="L’expo &quot;été&quot;"');
    }
  });
  it('mode d’emploi : le dossier et son adresse', () => { expect(modeEmploi('expo3d', 'https://m.fr/expo3d/')).toMatch(/« expo3d »[\s\S]*https:\/\/m\.fr\/expo3d\//); });
});
