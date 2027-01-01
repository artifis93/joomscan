/* Étapes ajoutées après une fonction centrale (salle construite, meubles posés, titre changé…). Un fichier complète une fonction en ajoutant une étape
   à sa suite, au lieu de la remplacer ou d'être appelé par elle : la fonction centrale ne connaît pas ceux qui la suivent.
   Les étapes s'exécutent dans l'ordre d'ajout ; une étape en erreur n'arrête pas les autres. Rien ici ne touche à la page ni à la 3D. */

export type NomEtape = 'etat' | 'surface' | 'salle' | 'meubles' | 'cubes' | 'oeuvres' | 'titre' | 'panneau' | 'visite' | 'espace' | 'plan' | 'ajout' | 'exposition' | 'annule' | 'reprise' | 'reperes' | 'mur' | 'choix' | 'langue' | 'regard' | 'fiche' | 'son' | 'place' | 'matieres' | 'texte' | 'enregistre' | 'reglages' | 'surfaces';
/* chaque suite a ses propres arguments ; l'ancien code, qui n'a pas de types, les choisit */
export type Etape = (...valeurs: readonly unknown[]) => void;

export interface Etapes {
  /** une suite d'étapes par fonction centrale : suites.salle.push(…) */
  readonly suites: Readonly<Record<NomEtape, Etape[]>>;
  /** Exécute les étapes d'une suite, puis annonce que l'état a changé */
  jouer(nom: NomEtape, ...valeurs: readonly unknown[]): void;
  /** Signal « état modifié » (suite « etat ») : plusieurs changements d'une même action ne donnent qu'un signal, une fois l'action finie.
      Un abonné ne fait qu'afficher : s'il modifiait l'état, il se rappellerait lui-même */
  modifie(): void;
}

/** signaler : où écrire l'erreur d'une étape ; plusTard : attend la fin de l'action en cours */
export function creerEtapes(signaler: (ou: string, erreur: unknown) => void, plusTard: (suite: () => void) => void = (f) => { setTimeout(f, 0); }): Etapes {
  const suites: Record<NomEtape, Etape[]> = { etat: [], surface: [], salle: [], meubles: [], cubes: [], oeuvres: [], titre: [], panneau: [], visite: [], espace: [], plan: [], ajout: [], exposition: [], annule: [], reprise: [], reperes: [], mur: [], choix: [], langue: [], regard: [], fiche: [], son: [], place: [], matieres: [], texte: [], enregistre: [], reglages: [], surfaces: [] };
  let annonce = false;
  const jouer = (nom: NomEtape, ...valeurs: readonly unknown[]): void => {
    suites[nom].forEach((etape) => {
      try { etape(...valeurs); } catch (e) { signaler(`étape « ${nom} »`, e); }
    });
    if (nom !== 'etat') modifie();
  };
  const modifie = (): void => {
    if (annonce) return;
    annonce = true;
    plusTard(() => {
      annonce = false;
      jouer('etat');
    });
  };
  return { suites, jouer, modifie };
}
