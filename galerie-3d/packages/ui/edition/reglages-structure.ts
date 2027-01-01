/* Réglages, onglet « Structure » : forme de la salle, ouverture, fenêtres, départ de la visite et numérotation des tableaux. */
import type { Champ } from '../react/champs.tsx';
import type { Volet } from './volet.tsx';

/** fenêtre du projet : mur e, décalage a, largeur w, hauteur hh, allège y, cadre c et f (cm), lumière li et transparence tr (%) ; « o » : ouverture ajoutée dans le plan 2D */
export interface FenetreReglable { readonly e: number; readonly a: number; readonly w: number; readonly hh: number; readonly y: number; readonly c?: string; readonly f?: number; readonly li?: number; readonly tr?: number; readonly o?: unknown }
type ReglageFenetre = Partial<Omit<FenetreReglable, 'o'>>;

export interface EtatStructure {
  /** choix gardés pour le prochain plan importé */ readonly droits: boolean; readonly pleins: boolean;
  readonly forme: string; readonly largeur: number; readonly hauteur: number;
  readonly porte: { readonly e: number; readonly a: number; readonly w: number };
  readonly fenetres: readonly FenetreReglable[]; readonly fenetre: number;
  /** numéro du tableau à mettre en premier */ readonly numero: number;
  readonly onDroits: (v: boolean) => void; readonly onPleins: (v: boolean) => void;
  readonly onPlan: (fichier: File) => void; readonly onForme: (forme: string) => void; readonly onLargeur: (m: number) => void; readonly onHauteur: (m: number) => void; readonly onRectangle: () => void;
  readonly onPorte: (valeurs: { readonly e?: number; readonly a?: number; readonly w?: number }) => void;
  readonly onChoisirFenetre: (numero: number) => void; readonly onAjouterFenetre: () => void; readonly onRetirerFenetre: () => void; readonly onFenetre: (valeurs: ReglageFenetre) => void;
  readonly onDepart: () => void; readonly onSansDepart: () => void;
  readonly onNumero: (n: number) => void; readonly onPremier: () => void; readonly onNumeroter: () => void;
}

const nombre = (v: string): number => (v.trim() === '' ? NaN : Number(v.replace(',', '.')));
const FORMES = [['rect', 'Rectangle'], ['sq', 'Carrée'], ['round', 'Ronde'], ['half', 'Demi-ronde'], ['pil', 'Rectangle à renforcements']] as const;

export function voletStructure(e: EtatStructure): Volet {
  const f = e.fenetres[e.fenetre], reglable = !!f && !f.o; // une ouverture ajoutée se règle dans le plan 2D
  /* un champ vidé ou illisible reprend sa valeur */
  const mesure = (id: string, nom: string, valeur: number | '', lire: (v: number) => ReglageFenetre, limites: { readonly min?: number; readonly max?: number; readonly pas: number }, aide?: string): Champ => ({
    id, nom, type: 'nombre', valeur, inactif: !reglable, ...limites, ...(aide && { aide }), onValide: (v) => { const n = nombre(v); e.onFenetre(Number.isNaN(n) ? {} : lire(n)); },
  });
  const borne = (min: number, v: number, max: number): number => Math.max(min, Math.min(max, v));
  return { aide: 'Forme de la salle, ouverture et point de départ de la visite.', cartes: [
    { titre: 'Forme de la salle', dessin: 'plan', contenu: [
      { id: 'ortho', nom: 'Angles droits', type: 'case', valeur: e.droits, onValide: e.onDroits },
      { id: 'solid', nom: 'SVG = volumes pleins 3 m', type: 'case', valeur: e.pleins, onValide: e.onPleins },
      { id: 'svb', nom: 'Importer un plan SVG…', type: 'image', dessin: 'plan', principal: true, fichier: 'svf', formats: '.svg,image/svg+xml', onImage: e.onPlan },
      { id: 'shp', nom: 'Forme de la pièce', type: 'choix', valeur: e.forme, options: FORMES, onValide: e.onForme },
      { id: 'pw', nom: 'Largeur du plan (m)', type: 'nombre', valeur: e.largeur, min: 4, max: 100, pas: 0.5, onValide: (v) => { e.onLargeur(nombre(v) || 12); } },
      { id: 'pwh', nom: 'Hauteur des murs (m)', aide: 'Entre 2,4 et 12 m', type: 'nombre', virgule: true, valeur: e.hauteur, onValide: (v) => { e.onHauteur(nombre(v)); } },
      { id: 'rc', nom: 'Revenir au rectangle', type: 'bouton', dessin: 'reset', onClic: e.onRectangle },
    ] },
    { titre: 'Ouverture', dessin: 'door', contenu: [
      { id: 'dw', nom: 'Largeur ouverture (m)', type: 'nombre', valeur: e.porte.w, min: 1, pas: 0.5, onValide: (v) => { e.onPorte({ w: nombre(v) || 0 }); } },
      { id: 'dwe', nom: 'Mur n°', type: 'nombre', valeur: e.porte.e + 1, min: 1, pas: 1, onValide: (v) => { e.onPorte({ e: (nombre(v) || 0) - 1 }); } },
      { id: 'dwa', nom: 'Position (m)', type: 'nombre', valeur: e.porte.a, pas: 0.5, onValide: (v) => { e.onPorte({ a: nombre(v) || 0 }); } },
    ] },
    { titre: 'Fenêtres', dessin: 'fenetre', contenu: [
      { id: 'fwi', nom: 'Fenêtre', type: 'choix', valeur: String(f ? e.fenetre : -1), onValide: (v) => { e.onChoisirFenetre(Number(v)); },
        options: f ? e.fenetres.map((x, i) => [String(i), `${x.o ? 'Ouverture' : 'Fenêtre'} ${String(i + 1)} (mur ${String(x.e + 1)})`]) : [['-1', 'Aucune']] },
      { id: 'fwbt', type: 'rangee', champs: [
        { id: 'fwadd', nom: '＋ Ajouter une fenêtre', type: 'bouton', onClic: e.onAjouterFenetre },
        { id: 'fwdel', nom: 'Supprimer', type: 'bouton', inactif: !f, onClic: e.onRetirerFenetre },
      ] },
      mesure('fwe', 'Mur n°', f ? f.e + 1 : '', (n) => ({ e: Math.max(0, Math.round(n) - 1) }), { min: 1, pas: 1 }),
      mesure('fwa', 'Position (m)', f?.a ?? '', (a) => ({ a }), { pas: 0.1 }, 'Décalage du centre de la fenêtre par rapport au centre du mur'),
      mesure('fww', 'Largeur (m)', f?.w ?? '', (n) => ({ w: Math.max(0.3, n) }), { min: 0.3, pas: 0.1 }),
      mesure('fwh', 'Hauteur (m)', f?.hh ?? '', (n) => ({ hh: Math.max(0.3, n) }), { min: 0.3, pas: 0.1 }),
      mesure('fwy', 'Allège (m)', f?.y ?? '', (n) => ({ y: Math.max(0.1, n) }), { min: 0.1, pas: 0.1 }, 'Hauteur du bas de la fenêtre depuis le sol'),
      { id: 'fwc', nom: 'Couleur du cadre', type: 'couleur', inactif: !reglable, valeur: f?.c || '#2a2c30', onValide: (c) => { e.onFenetre({ c }); } },
      mesure('fwf', 'Épaisseur du cadre (cm)', f ? f.f || 5 : '', (n) => ({ f: borne(1, n, 30) }), { min: 1, max: 30, pas: 1 }),
      mesure('fwl', 'Luminosité (%)', f ? f.li ?? 60 : '', (n) => ({ li: borne(0, n, 100) }), { min: 0, max: 100, pas: 5 }, 'Quantité de lumière du jour qui entre par la fenêtre : 0 = nuit, 30 = ciel couvert, 60 = jour normal, 100 = plein soleil'),
      mesure('fwt', 'Transparence (%)', f ? f.tr ?? 0 : '', (n) => ({ tr: borne(0, n, 100) }), { min: 0, max: 100, pas: 5 }, '0 = vitre laiteuse ; 100 = vitre claire, où ne restent que les reflets de la salle'),
      { id: 'fwn', type: 'note', texte: 'En mode édition, glissez une fenêtre dans la 3D pour la déplacer (y compris sur un autre mur).' },
    ] },
    { titre: 'Départ et croix', dessin: 'pin', contenu: [
      { id: 'stb', nom: 'Définir le départ de la visite ici', type: 'bouton', dessin: 'pin', principal: true, onClic: e.onDepart },
      { id: 'str', nom: 'Effacer le départ', type: 'bouton', dessin: 'x', onClic: e.onSansDepart },
      { id: 'sfx', nom: 'Tableau n°', type: 'nombre', valeur: e.numero, min: 1, onValide: (v) => { e.onNumero(Math.max(1, Math.round(nombre(v)) || 1)); } },
      { id: 'sfxb', nom: 'Faire de ce tableau le n° 1', type: 'bouton', dessin: 'target', principal: true, onClic: e.onPremier },
      { id: 'sfxr', nom: 'Remettre la numérotation (gauche → droite)', type: 'bouton', dessin: 'reset', onClic: e.onNumeroter },
    ] },
  ] };
}
