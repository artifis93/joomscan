/* Doigts posés sur la vue 3D : pincement à deux doigts, double toucher, action retardée qu'un second toucher annule. Ne touche ni à la page ni à la 3D. */
export interface Doigts {
  /** deux doigts pincent en ce moment */
  readonly pince: boolean;
  /** instant du dernier pincement, en millisecondes : un toucher qui le suit de près n'est pas un clic */
  readonly dernierPincement: number;
  pincer(actif: boolean, maintenant: number): void;
  /** un toucher bref en (x, y), en pixels : vrai si c'est le second d'un double toucher */
  toucher(x: number, y: number, maintenant: number): boolean;
  /** un doigt se pose : juste après un toucher, l'action retardée est annulée */
  poser(maintenant: number): void;
  /** l'action attend de savoir si un second toucher arrive */
  plusTard(action: () => void, delai: number): void;
  annuler(): void;
}
/** temps et distance les plus grands entre les deux touchers d'un double toucher */
const DELAI = 450, ECART = 50;
const JAMAIS = -1e9;

export function creerDoigts(): Doigts {
  let pince = false, dernierPincement = 0, avant = { t: JAMAIS, x: 0, y: 0 }, attente: ReturnType<typeof setTimeout> | undefined;
  const annuler = (): void => { clearTimeout(attente); };
  return {
    get pince() { return pince; },
    get dernierPincement() { return dernierPincement; },
    pincer: (actif, maintenant) => {
      pince = actif;
      dernierPincement = maintenant;
    },
    toucher: (x, y, maintenant) => {
      const double = maintenant - avant.t < DELAI && Math.hypot(x - avant.x, y - avant.y) < ECART;
      avant = double ? { t: JAMAIS, x: 0, y: 0 } : { t: maintenant, x, y };
      if (double) annuler();
      return double;
    },
    poser: (maintenant) => { if (maintenant - avant.t < DELAI) annuler(); },
    plusTard: (action, delai) => {
      annuler();
      attente = setTimeout(action, delai);
    },
    annuler,
  };
}
/** Les doigts posés sur la vue de cette page */
export const doigts = creerDoigts();

/** champ de vision permis par le zoom, en radians */
export const bornerChamp = (f: number): number => Math.max(0.3, Math.min(1.25, f));
