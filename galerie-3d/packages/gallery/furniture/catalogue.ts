/* Catalogue du mobilier : ce que propose l'onglet « Mobilier », et ce que chaque article pose dans la salle. Ajouter un meuble au catalogue : une ligne ici. */
import { TABLE_NEUVE } from '../../projects/index.ts';

export interface Famille { readonly cle: string; readonly nom: string; /** tracé du pictogramme (SVG) */ readonly dessin: string }
interface Base { readonly cle: string; /** nom du bouton dans la page */ readonly id?: string; readonly famille: string; readonly nom: string; readonly dessin: string; /** précision montrée au survol, trouvée par la recherche */ readonly aide?: string; /** autres mots trouvés par la recherche */ readonly mots?: string }
export type Article = Base & (
  | { readonly sorte: 'cube' | 'texte' | 'affiche' }
  | { readonly sorte: 'meuble';
    /** réglages de départ du meuble, tels qu'ils sont enregistrés */ readonly modele: Readonly<Record<string, unknown>>;
    /** distance au mur regardé, en mètres */ readonly recul: number;
    /** place libre demandée autour, en mètres ; absent : posé devant le mur sans chercher */ readonly libre?: number;
    /** tourné au hasard */ readonly tourne?: boolean;
    /** phrase affichée une fois posé */ readonly message?: string });

export const FAMILLES: readonly Famille[] = [
  { cle: 'assises', nom: 'Chaises, fauteuils & bancs', dessin: '<path d="M7 11V6a2 2 0 012-2h6a2 2 0 012 2v5M5 11h14v5H5zM7 16v4M17 16v4"/>' },
  { cle: 'canapes', nom: 'Canapés', dessin: '<path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11h3v4h12v-4h3v6H3zM5 17v2M19 17v2"/>' },
  { cle: 'tables', nom: 'Tables, accueil & vitrines', dessin: '<ellipse cx="12" cy="8" rx="9" ry="3.5"/><path d="M12 11.5V19M7 20h10"/>' },
  { cle: 'expo', nom: 'Sculptures & balisage', dessin: '<path d="M8 21V11h8v10M7 21h10"/><circle cx="12" cy="7" r="3"/>' },
  { cle: 'textes', nom: 'Textes & affiches', dessin: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/>' },
  { cle: 'plantes', nom: 'Plantes', dessin: '<path d="M8 21h8l1-6H7zM12 15V5M12 9q-4-1-5-5M12 7q4-1 5-4"/>' },
];

const canape = (st: string, nom: string, v: string, f: string, L: number, recul: number, dessin: string): Article => ({
  cle: `sf-${st}`, famille: 'canapes', nom: nom.replace(/ — .*/, ''), aide: `canapé ${nom} (couleur, revêtement, pieds et longueur réglables)`, mots: 'canapé sofa', sorte: 'meuble', modele: { k: 'sf', st, v, f, L }, recul, dessin,
});
const FEUILLES = '<path d="M8 21h8l1-6H7zM12 15V5M12 9q-4-1-5-5M12 7q4-1 5-4M12 11q3 0 5-3"/>';
/** « savant » : nom botanique, trouvé par la recherche */
const plante = (v: string, nom: string, savant: string, sz: number, pot: string): Article => ({
  cle: `tr-${v}`, famille: 'plantes', nom, aide: `${nom} — hauteur et pot réglables`, mots: `plante ${savant}`, sorte: 'meuble', modele: { k: 'tr', v, sz, pot }, recul: 1.1, libre: 0.7, tourne: true, dessin: FEUILLES,
  message: `${nom} ajouté : réglez sa hauteur et son pot dans la barre de l'objet.`,
});

export const CATALOGUE: readonly Article[] = [
  { cle: 'chaise', id: 'ac', famille: 'assises', nom: 'Chaise', sorte: 'meuble', modele: {}, recul: 0.4, dessin: '<path d="M7 11V6a2 2 0 012-2h6a2 2 0 012 2v5M5 11h14v5H5zM7 16v4M17 16v4"/>' },
  { cle: 'fauteuil', id: 'af', famille: 'assises', nom: 'Fauteuil', sorte: 'meuble', modele: { k: 'f' }, recul: 0.5, dessin: '<path d="M5 11a2 2 0 012-2h10a2 2 0 012 2v6H5zM3 12v5h2M19 17h2v-5M7 17v3M17 17v3M8 9V6a2 2 0 012-2h4a2 2 0 012 2v3"/>' },
  { cle: 'bn', id: 'rzab', famille: 'assises', nom: 'Banc capitonné', sorte: 'meuble', modele: { k: 'bn', v: 'noir', f: 'chrome' }, recul: 2.2, dessin: '<rect x="3" y="9" width="18" height="5" rx="2"/><path d="M5 14v5M19 14v5M8 11.5h.01M12 11.5h.01M16 11.5h.01"/>' },
  { cle: 'bm', famille: 'assises', nom: 'Banc design', sorte: 'meuble', modele: { k: 'bm', v: 'blanc' }, recul: 2.2, dessin: '<path d="M3 9h18v4H3zM5 13v6M19 13v6"/>' },
  { cle: 'bk', id: 'bkab', famille: 'assises', nom: 'Banc cuir', aide: 'Banc cuir contemporain', sorte: 'meuble', modele: { k: 'bk', v: 'noir', f: 'noir', t: 'grain', w: 1, L: 1.6, D: 0.4, H: 0.47, T: 0.09 }, recul: 2.2, dessin: '<rect x="2.5" y="8" width="19" height="4" rx="1.6"/><path d="M3 12h18M3.5 13v7M20.5 13v7M3.5 19h0M3.5 13h0"/>' },
  { cle: 'lf', id: 'nf_lf', famille: 'assises', nom: 'Fauteuil lounge', aide: 'Fauteuil cadre bois, assise et dossier en bouclette (couleurs et bois réglables)', sorte: 'meuble', modele: { k: 'lf', v: 'creme', f: 'chene' }, recul: 1.4, libre: 0.6, dessin: '<path d="M4 20V8h16v12M4 14h16M7 14l2-6h7l1 6M4 20h16"/>' },
  { cle: 'ct', id: 'nf_ct', famille: 'assises', nom: 'Chaise coque', aide: 'Chaise coque tissu ou laquée, pieds coniques (55,5 × 53 cm, assise à 44 cm)', sorte: 'meuble', modele: { k: 'ct', v: 'moutarde', f: 'hetre' }, recul: 1.1, libre: 0.6, dessin: '<path d="M8 4h8l-1 7H9zM7 11h10M8 11l-2 9M16 11l2 9M10 11l-1 9M14 11l1 9"/>' },
  canape('box', 'Box — accoudoirs carrés', 'noir', 'chrome', 2.2, 2.4, '<path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11h3v4h12v-4h3v6H3zM5 17v2M19 17v2"/>'),
  canape('lounge', 'Lounge bas', 'beige', 'noir', 2.2, 2.4, '<path d="M3 15h18v3H3zM5 15v-4h14v4M3 18v-5h2M21 18v-5h-2M7 13l2-1"/>'),
  canape('scandi', 'Scandinave', 'gris', 'chene', 2.2, 2.4, '<path d="M4 9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6H4zM6 12h12M6 15l-1 4M18 15l1 4"/>'),
  canape('modu', 'Modulaire', 'beige', 'noir', 2.8, 2.4, '<path d="M3 12h6v6H3zM9 12h6v6H9zM15 12h6v6h-6zM4 12V8h4v4M10 12V8h4v4M16 12V8h4v4"/>'),
  canape('angle', 'Angle + méridienne', 'gris', 'noir', 2.6, 2.8, '<path d="M3 7h18v5H3zM3 12h12v4H3zM15 12h6v8h-6zM3 16v2"/>'),
  canape('cube', 'Cube & tube chromé', 'noir', 'chrome', 2.2, 2.4, '<path d="M5 10h14v6H5zM3 9h2v7H3zM19 9h2v7h-2zM3 18h18M4 18v2M20 18v2"/>'),
  { cle: 'cube', id: 'ab', famille: 'tables', nom: 'Cube', sorte: 'cube', dessin: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/>' },
  { cle: 'table', id: 'atb', famille: 'tables', nom: 'Table', sorte: 'meuble', modele: { k: 't', ...TABLE_NEUVE }, recul: 1.2, dessin: '<ellipse cx="12" cy="8" rx="9" ry="3.5"/><path d="M12 11.5V19M7 20h10"/>' },
  { cle: 'dk', famille: 'tables', nom: 'Banque d\'accueil', sorte: 'meuble', modele: { k: 'dk', v: 'blanc' }, recul: 1.4, dessin: '<path d="M3 9h18v11H3zM3 12h18M15 4h4v5"/>' },
  { cle: 'vt', famille: 'tables', nom: 'Vitrine', sorte: 'meuble', modele: { k: 'vt', v: 'blanc' }, recul: 1.4, dessin: '<path d="M6 11h12v10H6zM7 3h10v8H7z"/>' },
  { cle: 'tv', id: 'nf_tv', famille: 'tables', nom: 'Table réfectoire', aide: 'Table de réfectoire, plateau blanc et pieds carrés (longueur réglable)', sorte: 'meuble', modele: { k: 'tv', v: 'blanc', f: 'blanc', L: 1.8 }, recul: 1.6, libre: 0.6, dessin: '<path d="M2 9h20M4 9v11M20 9v11M4 12h16"/>' },
  { cle: 'tb', id: 'nf_tb', famille: 'tables', nom: 'Table bois', aide: 'Table plateau bois, pieds acier fuselés (longueur réglable)', sorte: 'meuble', modele: { k: 'tb', v: 'chene', f: 'anthra', L: 1.8 }, recul: 1.6, libre: 0.6, dessin: '<path d="M2 9h20M5 9l-2 11M19 9l2 11M7 9l1 3h8l1-3"/>' },
  { cle: 'pl', famille: 'expo', nom: 'Socle + sculpture', sorte: 'meuble', modele: { k: 'pl', v: 'torsade' }, recul: 1.4, dessin: '<path d="M8 21V11h8v10M7 21h10"/><circle cx="12" cy="7" r="3"/>' },
  { cle: 'po', famille: 'expo', nom: 'Potelets à cordon', sorte: 'meuble', modele: { k: 'po', v: 'rouge', f: 'laiton' }, recul: 1.2, dessin: '<path d="M5 21V7M19 21V7M3 21h4M17 21h4M5 8q7 6 14 0"/>' },
  { cle: 'texte', id: 'at', famille: 'textes', nom: 'Texte', sorte: 'texte', dessin: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>' },
  { cle: 'affiche', id: 'ap', famille: 'textes', nom: 'Affiche', sorte: 'affiche', dessin: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/>' },
  { cle: 'tr', famille: 'plantes', nom: 'Plante en pot', sorte: 'meuble', modele: { k: 'tr', v: 'strelitzia' }, recul: 0.8, dessin: '<path d="M8 21h8l1-6H7zM12 15V9"/><circle cx="12" cy="6" r="4"/>' },
  plante('strelitzia', 'Oiseau de paradis', 'Strelitzia nicolai', 2.6, 'cyl'),
  plante('lyrata', 'Figuier lyre', 'Ficus lyrata', 1.9, 'cannele'),
  plante('sansevieria', 'Sansevière', 'Sansevieria cylindrica', 1.1, 'cube'),
  plante('elastica', 'Caoutchouc', 'Ficus elastica Burgundy', 1.6, 'bol'),
  plante('kentia', 'Palmier', 'Kentia Howea forsteriana', 2.2, 'rotin'),
  plante('euphorbia', 'Cactus', 'Euphorbia ingens', 2, 'colonne'),
];

const simple = (t: string): string => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Articles de chaque famille qui répondent à la recherche, accents et majuscules ignorés ; une famille sans réponse disparaît */
export function chercher(mot: string): readonly { readonly famille: Famille; readonly articles: readonly Article[] }[] {
  const cle = simple(mot.trim());
  return FAMILLES.map((famille) => ({ famille, articles: CATALOGUE.filter((a) => a.famille === famille.cle && simple([a.nom, a.aide, a.mots, famille.nom].join(' ')).includes(cle)) })).filter((x) => x.articles.length);
}
