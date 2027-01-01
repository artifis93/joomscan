import { describe, expect, it } from 'vitest';
import { CATALOGUE, chercher, FAMILLES } from './catalogue.ts';

describe('catalogue du mobilier', () => {
  it('chaque article a une clé à lui et une famille qui existe', () => {
    expect(new Set(CATALOGUE.map((a) => a.cle)).size).toBe(CATALOGUE.length);
    const familles = FAMILLES.map((f) => f.cle);
    for (const a of CATALOGUE) expect(familles).toContain(a.famille);
  });
  it('sans recherche, tout est proposé', () => { expect(chercher('').flatMap((x) => x.articles)).toHaveLength(CATALOGUE.length); });
  it('la recherche ignore accents et majuscules', () => { expect(chercher('CANAPE').flatMap((x) => x.articles)).toHaveLength(6); });
  it('le nom savant d’une plante est trouvé', () => { expect(chercher('lyrata').flatMap((x) => x.articles.map((a) => a.nom))).toEqual(['Figuier lyre']); });
  it('un mot inconnu ne donne rien', () => { expect(chercher('zzz')).toEqual([]); });
});
