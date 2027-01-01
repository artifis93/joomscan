import { describe, expect, it } from 'vitest';
import { cheminDe, ecarts, fonctionsDoubles, lireOrdre, placer, recoller } from './page.mts';

describe('assemblage de la page', () => {
  it('ordre des fichiers : commentaires et lignes vides ignorés', () => {
    expect(lireOrdre('# titre\n\na/un\n b/deux \r\nvendor/x\n').map(cheminDe)).toEqual(['packages/a/un.js', 'packages/b/deux.js', 'vendor/x.js']);
  });
  it('fichier oublié, absent ou écrit deux fois', () => {
    expect(ecarts(['a', 'b'], ['b', 'a'])).toEqual([]);
    expect(ecarts(['a', 'b', 'b', 'd'], ['a', 'b', 'c'])).toEqual(['b', 'c', 'd']);
  });
  it('deux fonctions du même nom, dans deux fichiers ou dans le même', () => {
    expect(fonctionsDoubles([{ nom: 'x', texte: 'function un(){}\nasync function deux(){}' }, { nom: 'y', texte: 'function deux(){}\n function un(){}' }])).toEqual(['deux (x, y)']);
  });
  it('les noms coupés par le compacteur sont recollés, le reste n’est pas touché', () => {
    expect(recoller('a="{\\\n{images/m\\\nur.jpg}\\\n}";b="x\\\ny"')).toBe('a="{{images/mur.jpg}}";b="x\\\ny"');
    expect(recoller('"\\\nsha512-ab\\\ncd=="')).toBe('"sha512-abcd=="');
  });
  it('une marque est remplacée une fois, sans interpréter le texte mis à sa place', () => {
    expect(placer('a{{x}}b', '{{x}}', "$&$1{{x}}")).toBe('a$&$1{{x}}b');
    expect(() => placer('a', '{{x}}', '')).toThrow('une fois');
    expect(() => placer('{{x}}{{x}}', '{{x}}', '')).toThrow('une fois');
  });
});
