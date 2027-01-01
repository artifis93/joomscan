import { renderToStaticMarkup as rendre } from 'react-dom/server';
import { expect, it } from 'vitest';
import { ListeCatalogue, ListeVignettes, type OeuvreCatalogue } from './catalogue.tsx';

const rien = (): void => undefined;
const O: OeuvreCatalogue = { cle: 'a', image: 'a.jpg', titre: '', taille: '80 x 60 x 2', ordre: null, choisie: false };
it('« Accrocher » seulement pour une œuvre du catalogue ; numéro pour les autres', () => {
  const h = rendre(<ListeCatalogue oeuvres={[O, { ...O, cle: 'b', titre: '<i>', ordre: '3', choisie: true }]} onChoisir={rien} onAccrocher={rien} onSupprimer={rien} />);
  expect(h.match(/Accrocher/g)).toHaveLength(1);
  expect(h).toContain('Sans titre');
  expect(h).toContain('class="ci on"');
  expect(h).toContain('&lt;i&gt;');
  expect(h).toContain('N° d’ordre 3');
});
it('liste d’une pile : actions, bouton inactif en bout de pile ; message quand il n’y a rien', () => {
  const h = rendre(<ListeVignettes oeuvres={[{ cle: 'a', image: 'a.jpg', titre: 'A', choisie: true, detail: 'Centre à 150 cm', actions: [{ signe: '-1', nom: '▲', titre: 'Monter', inactif: true, onClic: rien }, { signe: '1', nom: '▼', onClic: rien }] }]} />);
  expect(h).toContain('data-id="a"');
  expect(h.match(/disabled=""/g)).toHaveLength(1);
  expect(h).toContain('aria-label="Monter"');
  expect(rendre(<ListeVignettes oeuvres={[]} vide="Rien" />)).toBe('<small>Rien</small>');
});
