/* Réglages, onglet « Toit » : les champs, leurs limites et ce que chacun change. Ce qui a un effet sur la forme choisie vient de la galerie (reglages.ts). */
import { descriptionToit, lignesPossibles, nomReglage, poutresDorigine, reglagesUtiles, toitComplet, type CleToit, type Toit } from '../../gallery/index.ts';
import type { Champ } from '../react/champs.tsx';
import type { Volet } from './volet.tsx';

type Choix = readonly (readonly [valeur: string, nom: string, inactif?: boolean])[];
const FORMES: Choix = [['none', 'Aucun (ciel ouvert)'], ['flat', 'Plafond plat'], ['light', 'Plafond à luminaires'], ['coffer', 'Caissons béton'], ['cat', 'Plafond de galerie à puits de lumière (détaillé)'],
  ['catoct', 'Plafond à lanterneau octogonal (détaillé)'], ['catpuits', 'Verrière encaissée dans un puits de lumière (détaillé)'], ['catbeton', 'Poutres béton et bois, gorge chaude (détaillé)'],
  ['cattreillis', 'Charpente blanche à treillis (détaillé)'], ['lantern', 'Lanterneau zénithal'], ['glass', 'Verrière'], ['gablegl', 'Verrière à deux pentes'], ['vault', 'Voûte vitrée (berceau)'], ['truss', 'Ferme bois blanche (galerie)'],
  ['gable', 'Charpente industrielle (deux pentes)'], ['shed', 'Monopente'], ['cathall', 'Halle à charpente métallique (détaillée)']];
const STRUCTURES: Choix = [['none', 'Aucune'], ['steel', 'Acier noir'], ['wood', 'Bois'], ['white', 'Poutres blanches']];
const RACCORDS: Choix = [['ombre', 'Joint d’ombre'], ['corniere', 'Cornière'], ['fin', 'Trait fin'], ['aucun', 'Aucun']];
const UNIE = ['none', 'Unie'] as const, BAC = ['bac', 'Bac acier nervuré'] as const;
const TEXTURES: Choix = [['plaster', 'Plâtre fin'], ['murblanc', 'Texture-Mur-Blanc'], ['whitewall', 'Mur blanc'], ['concrete', 'Béton'], ['wood', 'Bois / lambris'], ['metal', 'Métal brossé'], ['marble', 'Marbre'], ['brick', 'Brique'], ['img', 'Image perso']];
const ECLAIRAGES: Choix = [['none', 'Aucun'], ['neon', 'Néons'], ['spot', 'Spots encastrés'], ['rail', 'Rails de spots (le long des murs)'], ['galerie', 'Galerie : rails le long des murs + spots encastrés'], ['gorge', 'Gorge lumineuse en haut des murs'], ['lignes', 'Lignes de lumière et rail blanc au plafond']];

export interface EtatToit {
  readonly toit: Toit;
  /** le toit laisse entrer la lumière du jour */ readonly jour: boolean;
  /** raccord mur / toit, valeurs d'origine comprises */ readonly raccord: { readonly jt: string; readonly jc: string };
  /** couleurs d'origine */ readonly pieces: string; readonly luminaires: string; readonly halle: string;
  /** raison pour laquelle une forme ne convient pas au plan ; '' si elle convient */ readonly refus: (forme: string) => string;
  readonly onForme: (forme: string) => void;
  /** change ces valeurs ; « enDirect » : pendant une saisie ou un glissement */
  readonly onReglage: (valeurs: Toit, enDirect?: boolean) => void;
  readonly onLumiere: (part: number) => void;
  readonly onLumiereFin: () => void;
  readonly onImage: (ou: 'plafond' | 'structure', image: File) => void;
}

const nombre = (v: string): number => (v.trim() === '' ? NaN : Number(v.replace(',', '.')));
const ou = (v: number, defaut: number): number => (Number.isNaN(v) ? defaut : v);
const ouvrirImage = (id: string): void => { document.getElementById(id)?.click(); };

export function voletToit(e: EtatToit): Volet {
  const R = toitComplet(e.toit), utiles = reglagesUtiles(e.toit, e.jour, e.raccord.jt), origine = poutresDorigine(R.t), refus = e.refus(R.t);
  const vu = (cle: CleToit): { readonly cache: boolean } => ({ cache: !utiles.has(cle) });
  /* les réglages communs sont enregistrés ensemble : ce qui est montré est ce qui est gardé */
  const commun = (v: Toit, enDirect?: boolean): void => { e.onReglage({ ...R, ...v }, enDirect); };
  const metres = (id: string, cle: 'r' | 'bd' | 'by' | 'bw' | 'rg', nom: string, min: number, max: number, pas: number, sinon: number): Champ =>
    ({ id, nom, type: 'nombre', valeur: R[cle], min, max, pas, tenir: true, ...vu(cle), onFrappe: (v) => { commun({ [cle]: nombre(v) || sinon }, true); } });
  const couleur = (id: string, cle: CleToit, nom: string, valeur: string, poser: (v: string) => void, aide?: string): Champ => ({ id, nom, type: 'couleur', valeur, ...vu(cle), ...(aide && { aide }), onFrappe: poser });
  /* réglages propres aux modèles détaillés : gardés un par un, ramenés entre leurs limites ; un champ vidé reprend sa valeur */
  const propre = (id: string, cle: 'pl' | 'pp' | 'ph' | 'pe' | 'bs' | 'np' | 'cl' | 'hr', nom: string, valeur: number, min: number, max: number, pas: number, aide: string, part = 1): Champ => ({
    id, nom, aide, type: 'nombre', valeur: Math.round(valeur * part * 100) / 100, min, max, pas, ...vu(cle),
    onValide: (v) => { const n = nombre(v); e.onReglage(Number.isNaN(n) ? {} : { [cle]: Math.max(min, Math.min(max, pas === 1 ? Math.round(n) : n)) / part }); },
  });
  const texture = (id: string, fichier: string, cle: 'tx' | 'sx', nom: string, liste: Choix, image: string | undefined, choisir: (v: string) => void): Champ => ({
    id, nom, type: 'choix', valeur: R[cle], options: liste, ...vu(cle),
    onValide: (v) => {
      if (v !== 'img' || image) { choisir(v); return; }
      e.onReglage({}); // le menu reprend la texture en place tant qu'aucune image n'est choisie
      ouvrirImage(fichier);
    },
  });
  const eclairer = (lt: string, plus: Toit = {}): void => { e.onReglage({ lt, lc: lt === 'neon' ? '#f4f8ff' : '#fff0d6', ...plus }); };

  return { aide: 'Toit facultatif : structure légère, verrières et éclairage.', cartes: [
    { titre: 'Forme du toit', dessin: 'toit', contenu: [
      { id: 'rft', nom: 'Type', type: 'choix', valeur: R.t, options: FORMES.map(([v, n]) => [v, n, v !== R.t && !!e.refus(v)]), onValide: e.onForme },
      { id: 'rfdesc', type: 'note', texte: descriptionToit(R.t) },
      { id: 'rflim', type: 'note', attention: true, texte: refus && `Ce toit convient mal : ${refus}. Un plafond plat, une verrière ou un puits de lumière suivra mieux les murs.` },
      { id: 'pfop', type: 'groupe', titre: 'Réglages du plafond', champs: [
        propre('pfl', 'pl', 'Taille de la verrière (%)', e.toit.pl ?? 56, 30, 75, 1, 'Part de la salle occupée par la verrière'),
        propre('pfp', 'pp', 'Profondeur du puits (m)', e.toit.pp ?? 1.1, 0.5, 2.2, 0.1, 'Épaisseur du plafond autour de la verrière'),
        { id: 'pfn', nom: 'Nombre de puits', type: 'choix', valeur: String(e.toit.pn ?? 0), ...vu('pn'), options: [['0', 'Automatique'], ['1', '1'], ['2', '2'], ['3', '3']], onValide: (v) => { e.onReglage({ pn: Number(v) }); } },
        propre('pfh', 'ph', 'Hauteur des poutres (cm)', e.toit.ph ?? origine.ph, 15, 70, 1, 'Hauteur des poutres ou des fermes'),
        propre('pfe', 'pe', 'Écartement (m)', e.toit.pe ?? origine.pe, 1.2, 6, 0.1, 'Distance entre deux poutres ou deux fermes'),
        couleur('pfc', 'pc', 'Couleur des poutres', e.toit.pc || origine.pc, (pc) => { e.onReglage({ pc }, true); }),
      ] },
      { id: 'hlop', type: 'groupe', titre: 'Structure de la halle', champs: [
        { id: 'hlw', nom: 'Profilés', aide: 'Section des poteaux, poutres et pannes', type: 'choix', valeur: e.toit.hw || 'f', ...vu('hw'), options: [['tf', 'Très fins'], ['f', 'Fins'], ['m', 'Moyens'], ['l', 'Lourds']], onValide: (hw) => { e.onReglage({ hw }); } },
        propre('hlbs', 'bs', 'Espacement des portiques (m)', e.toit.bs || 4.5, 2, 12, 0.5, 'Distance entre deux portiques'),
        propre('hlnp', 'np', 'Pannes par versant', e.toit.np ?? 2, 0, 8, 1, 'Nombre de pannes par versant (0 = aucune)'),
        propre('hlcl', 'cl', 'Bandeau vitré (m)', e.toit.cl ?? 1.2, 0, 3, 0.1, 'Hauteur de la bande vitrée au-dessus des murs (0 = aucune)'),
        propre('hlhr', 'hr', 'Pente du toit (%)', e.toit.hr ?? 0.12, 0, 40, 1, 'Pente du toit en % de la portée', 100),
        couleur('hlcc', 'hc', 'Couleur', e.toit.hc || e.halle, (hc) => { e.onReglage({ hc }, true); }),
        { id: 'hlhj', nom: 'Jambes de force', aide: 'Petites jambes de force entre poteaux et arbalétriers', type: 'case', valeur: !!e.toit.hj, ...vu('hj'), onValide: (hj) => { e.onReglage({ hj }); } },
        { id: 'hlti', nom: 'Tirants', aide: 'Tirant fin qui relie les pieds de la ferme', type: 'case', valeur: !!e.toit.tir, ...vu('tir'), onValide: (tir) => { e.onReglage({ tir }); } },
      ] },
      { id: 'rfg1', type: 'groupe', titre: 'Dimensions', champs: [
        metres('rfr', 'r', nomReglage('r', R.t), 0.2, 8, 0.1, 1.5),
        { id: 'rep', nom: 'Épaisseur du toit (m)', aide: 'Épaisseur de la dalle du toit, posée sur les murs (0 = pas d\'épaisseur)', type: 'nombre', valeur: R.ep, min: 0, max: 1.5, pas: 0.05, tenir: true, ...vu('ep'), onValide: (v) => { commun({ ep: ou(nombre(v), 0.3) }); } },
        metres('rfb', 'bd', 'Bandeau vitré (m)', 0, 3, 0.1, 0),
      ] },
      { id: 'rfg2', type: 'groupe', titre: 'Structure', champs: [
        { id: 'rfs', nom: 'Structure', type: 'choix', valeur: R.st, options: STRUCTURES, ...vu('st'), onValide: (st) => { e.onReglage({ st, sc: '', sx: st === 'steel' ? 'metal' : st === 'wood' ? 'wood' : 'none' }); } },
        couleur('rfsc', 'sc', 'Couleur structure', R.sc, (sc) => { commun({ sc }, true); }),
        couleur('rfm', 'fc', 'Couleur des pièces métalliques', e.toit.fc || e.pieces, (fc) => { e.onReglage({ fc }, true); }, 'Platines, tirants, boulons et menuiseries'),
        metres('rby', 'by', nomReglage('by', R.t), 0.6, 8, 0.1, 2.6),
        metres('rbw', 'bw', nomReglage('bw', R.t), 3, 40, 1, 11),
      ] },
      { id: 'rfg3', type: 'groupe', titre: 'Lumière du jour', champs: [
        { id: 'rfk', nom: 'Lucarnes', type: 'case', valeur: !!R.sk, ...vu('sk'), onValide: (v) => { commun({ sk: v ? 1 : 0 }); } },
        metres('rrg', 'rg', 'Verrière faîtière (m)', 0, 5, 0.1, 0),
        { id: 'rpm', nom: 'Couverture', type: 'choix', valeur: R.pm, options: [['solid', 'Opaque'], ['glass', 'Vitrée']], ...vu('pm'), onValide: (pm) => { commun({ pm }); } },
        { id: 'rlj', nom: 'Lumière des verrières', aide: 'La lumière descend des verrières : plus de relief sur les meubles et les socles (à gauche : éteinte)', type: 'curseur', sansNombre: true, valeur: Math.round(100 * (Number(R.lj) || 0)), min: 0, max: 100, pas: 5, ...vu('lj'),
          onFrappe: (v) => { e.onLumiere(Number(v) / 100); }, onValide: e.onLumiereFin },
      ] },
      { id: 'rfg4', type: 'groupe', titre: 'Plafond', champs: [
        couleur('rfc', 'c', nomReglage('c', R.t), R.c, (c) => { commun({ c }, true); }),
        { id: 'rfl', nom: 'Luminaires', type: 'case', valeur: !!R.lu, ...vu('lu'), onValide: (v) => { commun({ lu: v ? 1 : 0 }); } },
      ] },
      /* raccord gardé à part des autres champs, pour qu'il suive la forme du toit tant qu'on ne l'a pas réglé */
      { id: 'rfg5', type: 'groupe', titre: 'Raccord des murs', champs: [
        { id: 'rjt', nom: 'Raccord mur / toit', type: 'choix', valeur: e.raccord.jt, options: RACCORDS, ...vu('jt'), onValide: (jt) => { e.onReglage({ jt }); } },
        couleur('rjc', 'jc', 'Couleur du raccord', e.raccord.jc, (jc) => { e.onReglage({ jc }, true); }),
      ] },
    ] },
    { titre: 'Textures du toit', dessin: 'murs', cache: !utiles.has('bd'), contenu: [
      texture('rtx', 'rtf', 'tx', 'Texture du plafond', [UNIE, BAC, ...TEXTURES], e.toit.ti, (tx) => { commun({ tx }); }),
      { id: 'rtxi', nom: 'Image perso (panneaux)…', type: 'image', fichier: 'rtf', ...vu('ti'), onImage: (f) => { e.onImage('plafond', f); } },
      texture('rsx', 'rsf', 'sx', 'Texture de la structure', [UNIE, ...TEXTURES], e.toit.si, (sx) => { e.onReglage({ sx, sc: sx === 'none' ? '' : e.toit.sc || '#ffffff' }); }),
      { id: 'rsxi', nom: 'Image perso (structure)…', type: 'image', fichier: 'rsf', ...vu('si'), onImage: (f) => { e.onImage('structure', f); } },
    ] },
    { titre: 'Éclairage du toit', dessin: 'light', cache: !utiles.has('lt'), contenu: [
      { id: 'rlt', nom: 'Type', type: 'choix', valeur: R.lt, options: ECLAIRAGES.map(([v, n]) => [v, n, v === 'lignes' && R.lt !== 'lignes' && !lignesPossibles(R.t)]), onValide: (lt) => { eclairer(lt); } },
      couleur('rlc', 'lc', 'Couleur de la lumière', R.lc, (lc) => { commun({ lc }, true); }),
      couleur('rrc', 'rc', 'Couleur des luminaires', R.rc || e.luminaires, (rc) => { e.onReglage({ rc, lt: R.lt }, true); }, 'Couleur des rails, des projecteurs, des néons et de leurs fixations'),
      { id: 'rlx', nom: '✕ Retirer l\'éclairage', titre: 'Enlever tous les luminaires du plafond (néons, spots, rails, bandeaux lumineux)', type: 'bouton', ...vu('lc'), onClic: () => { eclairer('none', R.lu ? { lu: 0 } : {}); } },
    ] },
  ] };
}
