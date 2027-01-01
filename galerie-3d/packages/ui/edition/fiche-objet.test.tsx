import { renderToStaticMarkup as rendre } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ongletMontre, PanneauFicheObjet, type Onglet } from './fiche-objet.tsx';

const onglet = (nom: string, cache = false): Onglet => ({ nom, dessin: 'dim', cache, champs: [{ type: 'nombre', id: `n${nom}`, nom: 'Largeur', valeur: 3, min: 5, max: 9 }] });

describe('fiche d’un objet', () => {
  it('l’onglet choisi reste ; absent pour cet objet, le premier disponible', () => {
    const o = [onglet('a', true), onglet('b'), onglet('c')];
    expect([0, 1, 2, 7].map((i) => ongletMontre(o, i))).toEqual([1, 1, 2, 1]);
    expect(ongletMontre([onglet('a'), { nom: 'sans indication', dessin: 'dim', champs: [] }], 1)).toBe(1);
  });
  it('un seul volet visible, champs nommés et bornés', () => {
    const h = rendre(<PanneauFicheObjet titre="Cube" dessin="cube" onglets={[onglet('a'), onglet('b')]} />);
    expect(h.match(/class="ppn" hidden=""/g)).toHaveLength(1);
    expect(h).toContain('<label id="nal">Largeur<input id="na" type="number" min="5" max="9"/></label>');
  });
  it('bouton dangereux, image et place réservée', () => {
    const h = rendre(<PanneauFicheObjet titre="T" dessin="table" onglets={[{ nom: 'x', dessin: 'copy', champs: [
      { type: 'bouton', id: 'd', nom: 'Supprimer', danger: true, onClic: () => undefined },
      { type: 'image', id: 'i', fichier: 'if', nom: 'Image', onImage: () => undefined }, { type: 'place', id: 'p', nom: '' }] }]} />);
    expect(h).toContain('id="d" class="dg"');
    expect(h).toContain('id="if" type="file" accept="image/*" hidden=""');
    expect(h).toContain('<div id="p"></div>');
  });
});
