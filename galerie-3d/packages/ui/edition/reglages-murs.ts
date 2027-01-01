/* Réglages, onglet « Murs » : ambiance et rendu photo, matière et couleur du sol et des murs, plinthes. Ce que chaque matière change vient de la galerie (surfaces.ts). */
import { IMAGE_PERSO, MATIERES_PLINTHES, MATIERES_SALLE, type CleSurface, type Surface } from '../../gallery/index.ts';
import type { Champ } from '../react/champs.tsx';
import type { Volet } from './volet.tsx';

export interface EtatMurs {
  /** rendu photo : reflets et exposition en %, intensité des gorges en % */
  readonly rendu: { readonly actif: boolean; readonly renforce: boolean; readonly qualite: string; readonly reflets: number; readonly exposition: number; readonly gorges: { readonly on: boolean; readonly c: string; readonly i: number } };
  /** ambiances par famille, et celle que montre la salle ('' : aucune) */
  readonly ambiances: readonly { readonly nom: string; readonly options: readonly (readonly [cle: string, nom: string])[] }[];
  readonly ambiance: string;
  readonly murs: readonly string[];
  readonly choisie: CleSurface;
  /** les réglages vont sur tous les murs à la fois */ readonly tous: boolean;
  readonly surface: Readonly<Surface>;
  readonly tranche: string;
  /** hauteur en cm */ readonly plinthes: { readonly h: number; readonly c: string; readonly t: string };
  readonly onAmbiance: (cle: string) => void;
  readonly onRendu: (valeurs: { readonly rz?: 0 | 1; readonly rr?: 0 | 1; readonly q?: string | undefined }) => void;
  readonly onReflets: (part: number) => void;
  readonly onExposition: (valeur: number) => void;
  /** « enDirect » : curseur encore tenu */
  readonly onGorges: (valeurs: { readonly on?: 0 | 1; readonly c?: string; readonly i?: number }, enDirect?: boolean) => void;
  readonly onReinitialiser: () => void;
  readonly onChoisir: (surface: CleSurface) => void;
  readonly onTous: (tous: boolean) => void;
  readonly onNom: (nom: string) => void;
  readonly onSurface: (valeurs: Partial<Surface>) => void;
  readonly onMatiere: (matiere: string) => void;
  readonly onImage: (image: File) => void;
  /** null : la tranche reprend l'aspect du mur */ readonly onTranche: (couleur: string | null) => void;
  readonly onPlinthes: (valeurs: { readonly c?: string; readonly t?: string }) => void;
  readonly onHauteurPlinthes: (cm: number) => void;
  readonly onImagePlinthes: (image: File) => void;
  readonly onPlinthesOrigine: () => void;
  /** remet dans le panneau les valeurs en place */ readonly onRefus: () => void;
}

const nombre = (v: string): number => (v.trim() === '' ? NaN : Number(v.replace(',', '.')));
/** choisir « Image perso » ouvre le choix du fichier ; la liste garde la matière en place tant qu'aucune image n'est choisie */
const matiere = (id: string, fichier: string, valeur: string, options: typeof MATIERES_SALLE, choisir: (v: string) => void, refus: () => void): Champ => ({
  id, nom: 'Texture', type: 'choix', valeur, options,
  onValide: (v) => {
    if (v !== IMAGE_PERSO) { choisir(v); return; }
    refus();
    document.getElementById(fichier)?.click();
  },
});

export function voletMurs(e: EtatMurs): Volet {
  const R = e.rendu, mur = e.choisie !== 'f';
  return { aide: 'Choisissez un mur (ou tous), puis sa couleur et sa texture.', cartes: [
    { titre: 'Ambiance & rendu photo', dessin: 'soleil', contenu: [
      { id: 'rzam', nom: 'Ambiance', aide: 'Sol, murs, plafond, éclairage, plinthes et mobilier assorti, d\'un seul coup', type: 'choix', valeur: e.ambiance, options: [['', 'Choisir…', true]], familles: e.ambiances, onValide: e.onAmbiance },
      { id: 'rzon', nom: 'Rendu photo', aide: 'Reflets du sol, ombres de contact dans les angles, tonalité filmique, halo des lumières, grain d\'objectif', type: 'case', valeur: R.actif, onValide: (v) => { e.onRendu({ rz: v ? 1 : 0 }); } },
      { id: 'rzrr', nom: 'Réalisme renforcé', aide: 'Lumière plus contrastée, ombres dans les angles et reflets du sol plus marqués. Demande « Rendu photo »', type: 'case', valeur: R.renforce, inactif: !R.actif, onValide: (v) => { e.onRendu({ rr: v ? 1 : 0 }); } },
      { id: 'rzq', nom: 'Qualité', aide: 'Ombres, reflets et effets : automatique selon l\'appareil et sa carte graphique. En mode Économique, la visite est plus fluide', type: 'choix', valeur: R.qualite,
        options: [['auto', 'Automatique'], ['high', 'Ultra'], ['mid', 'Élevée'], ['low', 'Économique']], onValide: (v) => { e.onRendu({ q: v === 'auto' ? undefined : v }); } },
      { id: 'rzrf', nom: 'Reflets du sol', aide: 'Intensité des reflets dans un sol poli (béton ciré, marbre, terrazzo…)', type: 'curseur', sansNombre: true, valeur: R.reflets, min: 0, max: 200, pas: 5, onFrappe: (v) => { e.onReflets(Number(v) / 100); } },
      { id: 'rzex', nom: 'Exposition', aide: 'Luminosité générale de l\'image', type: 'curseur', sansNombre: true, valeur: R.exposition, min: 70, max: 200, pas: 1, onFrappe: (v) => { e.onExposition(Number(v) / 100); } },
      { id: 'rzcv', nom: 'Gorges lumineuses', aide: 'Bandeau LED caché au plafond qui éclaire le haut des murs', type: 'case', valeur: R.gorges.on, onValide: (v) => { e.onGorges({ on: v ? 1 : 0 }); } },
      { id: 'rzcc', nom: 'Teinte des gorges', type: 'couleur', valeur: R.gorges.c, onFrappe: (c) => { e.onGorges({ c }); } },
      { id: 'rzci', nom: 'Intensité des gorges', type: 'curseur', sansNombre: true, valeur: R.gorges.i, min: 20, max: 150, pas: 5, onFrappe: (v) => { e.onGorges({ i: Number(v) / 100 }, true); }, onValide: () => { e.onGorges({}); } },
      { id: 'rzreset', nom: 'Réinitialiser', titre: 'Revenir à la version enregistrée : rendu, reflets, exposition, gorges, et ce qu\'une ambiance a changé', type: 'bouton', onClic: e.onReinitialiser },
    ] },
    { titre: 'Murs et surfaces', dessin: 'murs', contenu: [
      { id: 'sfs', nom: 'Surface', type: 'choix', valeur: String(e.choisie), options: [['f', 'Sol'], ...e.murs.map((n, i) => [String(i), n] as const)], onValide: (v) => { e.onChoisir(v === 'f' ? v : Number(v)); } },
      { id: 'wnm', nom: 'Nom du mur', type: 'texte', tenir: true, inactif: !mur, valeur: e.choisie === 'f' ? '' : e.murs[e.choisie] ?? '', onFrappe: e.onNom },
      { id: 'sfall', nom: 'Tous les murs', type: 'case', valeur: e.tous, onValide: e.onTous },
      { id: 'sfc', nom: 'Couleur', type: 'couleur', valeur: e.surface.c, onFrappe: (c) => { e.onSurface({ c }); } },
      matiere('sft', 'sff', e.surface.img ? IMAGE_PERSO : e.surface.t, MATIERES_SALLE, e.onMatiere, e.onRefus),
      { id: 'sfz', nom: 'Motif (m, 0 = étirer)', type: 'nombre', valeur: e.surface.z, min: 0, max: 50, pas: 0.1, onValide: (v) => { e.onSurface({ z: Math.max(0, nombre(v) || 0) }); } },
      { id: 'wec', nom: 'Couleur de la tranche (mur choisi)', type: 'couleur', valeur: e.tranche, onFrappe: e.onTranche },
      { id: 'wer', nom: 'Tranche de ce mur : comme le mur', titre: 'La tranche du mur choisi reprend la couleur et la texture du mur', type: 'bouton', onClic: () => { e.onTranche(null); } },
      { id: 'sfi', nom: 'Charger une image…', type: 'image', fichier: 'sff', onImage: e.onImage },
    ] },
    { titre: 'Plinthes', dessin: 'floor', contenu: [
      { id: 'pbh', nom: 'Hauteur (cm)', aide: 'Entre 0 et 30 cm (0 : sans plinthe)', type: 'nombre', valeur: e.plinthes.h, min: 0, max: 30, pas: 1, onValide: (v) => { e.onHauteurPlinthes(nombre(v)); } },
      { id: 'pbc', nom: 'Couleur', type: 'couleur', valeur: e.plinthes.c, onFrappe: (c) => { e.onPlinthes({ c }); } },
      matiere('pbt', 'pbf', e.plinthes.t, MATIERES_PLINTHES, (t) => { e.onPlinthes({ t }); }, e.onRefus),
      { id: 'pbi', nom: 'Charger une image…', type: 'image', fichier: 'pbf', onImage: e.onImagePlinthes },
      { id: 'pbr', nom: 'Réinitialiser les plinthes', dessin: 'reset', type: 'bouton', onClic: e.onPlinthesOrigine },
    ] },
  ] };
}
