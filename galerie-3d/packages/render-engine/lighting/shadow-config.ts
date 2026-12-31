/* Tous les réglages des ombres, au même endroit. Distances en mètres, forces de 0 à 1. */

/** réglages d'une carte d'ombre du moteur ; contact : taille de la source pour l'ombre qui s'adoucit en s'éloignant */
export interface CarteOmbre {
  readonly taille: number;
  readonly biais: number;
  readonly biaisNormal: number;
  /** part de lumière gardée dans l'ombre */
  readonly clarte: number;
  readonly contact: number;
}

/** soleil, sans « Réalisme renforcé » */
export const SOLEIL: CarteOmbre = { taille: 2048, biais: 0.0006, biaisNormal: 0.02, clarte: 0.65, contact: 0.2 };

/** premier projecteur d'un tableau, et nombre de tableaux concernés */
export const TABLEAU: CarteOmbre & { readonly nombre: number } = { taille: 1024, biais: 0.0004, biaisNormal: 0.01, clarte: 0.6, contact: 0.1, nombre: 3 };

/** soleil, avec « Réalisme renforcé ». Le flou variable du moteur semait des points noirs sous une verrière : flou fixe */
export const SOLEIL_RENFORCE = {
  taille: 1024,
  /** le toit laisse entrer le jour */
  jour: { intensite: 1.7, clarte: 0.55 },
  /** plafond fermé : ce « soleil » tient lieu de lumière générale. Il fait l'ombre des objets les uns sur les autres et sur les murs, pas au sol
      (le sol a l'ombre calculée d'après les fenêtres et les projecteurs) */
  ferme: { intensite: 1.3, clarte: 0.3 },
  /** précision de profondeur, en mètres */
  biais: 0.012,
  /** flou par mètre entre l'objet et son ombre */
  flou: 0.13,
} as const;

/** ombre d'un meuble au sol, calculée d'après sa forme */
export const SOL = {
  /** hauteurs qui séparent les couches : chacune a son flou */
  niveaux: [0.02, 0.05, 0.1, 0.18, 0.3, 0.46, 0.68, 0.95, 1.3, 2],
  /** au-delà de cette longueur, plus d'ombre */
  portee: 1.7,
  /** plus grand : l'ombre s'efface plus tôt sur sa longueur */
  chute: 1.4,
  /** une partie haute portée par des pieds (dossier, plateau) n'a plus d'ombre distincte : force divisée par e à cette hauteur.
      hauteurPlein : la même, pour un volume entièrement posé au sol (socle, sculpture), qui arrête vraiment la lumière */
  effacement: { hauteur: 0.5, hauteurPlein: 1.5, puissance: 1.5 },
  /** au ras du sol, l'ombre est renforcée : c'est elle qui pose l'objet */
  contact: { force: 0.9, hauteur: 0.07 },
  /** la lumière dominante compte toujours pour au moins cette part : loin des fenêtres, un pied touche encore le sol */
  dominante: 0.45,
  marge: 0.45,
  pas: 0.012,
  points: 170,
  force: 0.8,
  triangles: 60_000,
  /** sous cette hauteur, la lumière diffuse ne laisse d'ombre que juste sous l'objet */
  ras: 0.14,
  sousObjet: { flou: 0.008, force: 0.3 },
  diffuse: { serre: { flou: 0.02, parMetre: 0.6, force: 0.3 }, large: { flou: 0.05, parMetre: 1.2, force: 0.5 } },
  /** soleil : seulement la partie basse des objets, le reste vient de sa carte */
  soleil: { hauteur: 0.4, flou: 0.006, parMetre: 0.12 },
  lumiere: { flou: 0.006, flouMax: 0.3, parMetre: 0.16, parLargeur: 0.32 },
} as const;

/** ombre d'un cadre sur le mur */
export const CADRE = { marge: 0.42, pas: 0.008, points: 256, force: 0.55 } as const;
