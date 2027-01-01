import { describe, expect, it } from 'vitest';
import { analyser, boucles, listeDAssemblage, montants } from './portee.mts';

describe('listeDAssemblage', () => {
  it('lit les quatre listes dans l’ordre', () => {
    expect(listeDAssemblage("A='''\na/un a/deux\nb/trois\n'''.split()\nB='''\nc/quatre\n'''.split()\nC='''\nd/cinq\n'''.split()\nD='''\ne/six\ne/sept\n'''.split()\n"))
      .toEqual(['a/un', 'a/deux', 'b/trois', 'c/quatre', 'd/cinq', 'e/six', 'e/sept']);
  });
  it('refuse un script dont une liste manque', () => { expect(() => listeDAssemblage("A='''\nx\n'''")).toThrow('liste B'); });
});

describe('analyser', () => {
  const un = { nom: 'un', texte: 'let x=1;\nconst lire=()=>x;' };
  it('situe un nom inconnu dans son fichier et à sa ligne', () => {
    expect(analyser([un, { nom: 'deux', texte: '\ninconnu()' }], []).erreurs).toEqual([{ fichier: 'deux', ligne: 2, message: "'inconnu' is not defined." }]);
  });
  it('relève la variable modifiée depuis un autre fichier, pas celle qui est seulement lue', () => {
    const a = analyser([un, { nom: 'deux', texte: 'x=2' }, { nom: 'trois', texte: 'const z=x+lire()' }], []);
    expect([...a.modifiees]).toEqual([['x', { chez: 'un', par: ['deux'] }]]);
    expect([...a.dependances].map(([f, d]) => [f, [...d]])).toEqual([['un', []], ['deux', ['un']], ['trois', ['un']]]);
  });
  it('ne confond pas avec une variable du même nom à l’intérieur d’une fonction', () => {
    expect(analyser([un, { nom: 'deux', texte: 'function f(){let x=0;x=5;return x}' }], []).modifiees.size).toBe(0);
  });
  it('accepte un nom posé sur window, et le compte', () => {
    const a = analyser([{ nom: 'a', texte: 'window.pont=1;if(window.autre==2);' }, { nom: 'b', texte: 'const y=pont' }], ['window']);
    expect(a.erreurs).toEqual([]);
    expect(a.passerelles).toEqual(['pont']);
  });
});

describe('boucles', () => {
  const g = (o: Record<string, string[]>): Map<string, Set<string>> => new Map(Object.entries(o).map(([k, v]) => [k, new Set(v)]));
  it('trouve les groupes en rond, le plus grand d’abord', () => {
    expect(boucles(g({ a: ['b'], b: ['a'], c: ['d', 'a'], d: ['e'], e: ['c'], f: ['a'] }))).toEqual([['c', 'd', 'e'], ['a', 'b']]);
  });
  it('aucune boucle dans une simple chaîne', () => { expect(boucles(g({ a: ['b', 'c'], b: ['c'], c: [] }))).toEqual([]); });
});

describe('montants', () => {
  it('relève l’appel d’un domaine de base vers un domaine placé au-dessus, avec les noms', () => {
    const a = analyser([{ nom: 'core/application/x', texte: 'const bas=1,appel=()=>haut();' }, { nom: 'ui/panels/y', texte: 'const haut=()=>bas;' }], []);
    expect(montants(a.noms)).toEqual([{ lien: 'core/application/x → ui/panels/y', noms: ['haut'] }]);
  });
  it('refuse un domaine inconnu', () => { expect(() => montants(new Map([['ailleurs/x → ui/y', new Set(['a'])]]))).toThrow('ailleurs/x'); });
});
