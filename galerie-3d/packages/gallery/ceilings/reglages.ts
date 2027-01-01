/* Réglages du toit : valeurs d'origine, et ce qui a un sens pour chaque forme. Le panneau n'affiche que ces réglages-là. */

/** S.roof tel qu'il est enregistré. Les noms courts sont ceux des projets existants : ne pas les changer. */
export interface Toit {
  /** forme */ readonly t?: string;
  /** hauteur de pente (m) */ readonly r?: number | string; /** couleur du plafond */ readonly c?: string;
  /** structure : none, steel, wood, white */ readonly st?: string; /** sa couleur */ readonly sc?: string; /** sa texture, son image */ readonly sx?: string; readonly si?: string;
  /** lucarnes */ readonly sk?: number | boolean; /** luminaires encastrés */ readonly lu?: number | boolean;
  /** bandeau vitré (m) */ readonly bd?: number | string; /** texture du plafond, son image */ readonly tx?: string; readonly ti?: string;
  /** éclairage, couleur de la lumière, des luminaires */ readonly lt?: string; readonly lc?: string; readonly rc?: string;
  /** entraxe (m), section (cm) */ readonly by?: number | string; readonly bw?: number | string;
  /** couverture : solid, glass */ readonly pm?: string; /** verrière faîtière (m) */ readonly rg?: number | string;
  /** épaisseur (m) */ readonly ep?: number | string; /** pièces métalliques */ readonly fc?: string;
  /** lumière des verrières, de 0 à 1 */ readonly lj?: number | string; /** raccord mur / toit, sa couleur */ readonly jt?: string; readonly jc?: string;
  /** halle : profilés, portiques, pannes, bandeau, pente, couleur, jambes de force, tirants */
  readonly hw?: string; readonly bs?: number; readonly np?: number; readonly cl?: number; readonly hr?: number; readonly hc?: string; readonly hj?: boolean; readonly tir?: boolean;
  /** puits : taille (%), profondeur (m), nombre */ readonly pl?: number; readonly pp?: number; readonly pn?: number | string;
  /** poutres : hauteur (cm), écartement (m), couleur */ readonly ph?: number; readonly pe?: number; readonly pc?: string;
}
export type CleToit = keyof Toit;

const DESCRIPTIONS: Readonly<Record<string, string>> = {
  none: 'Pas de toit : la salle est à ciel ouvert.', flat: 'Plafond plat en plâtre, avec poutres et lucarnes en option.', light: 'Plafond plat avec luminaires encastrés.',
  glass: 'Plafond entièrement vitré, à petits carreaux dépolis sur une grille d’acier.', gable: 'Toit à deux pentes en bac acier sur fermes métalliques, avec tirants.',
  shed: 'Toit à une seule pente sur poutres métalliques.', truss: 'Fermes en bois peint en blanc, assemblées par des platines boulonnées.', gablegl: 'Deux pentes entièrement vitrées sur fermes légères.',
  vault: 'Voûte en berceau vitrée, arcs et tirants.', coffer: 'Caissons en béton, chaque caisson est un puits de lumière.', lantern: 'Lanterneau central vitré au-dessus d’un plafond plat.',
  cat: 'Plafond de galerie à puits de lumière (modèle détaillé).', catoct: 'Plafond à lanterneau octogonal (modèle détaillé).',
  catpuits: 'Grande verrière au fond d’un puits de lumière, comme dans les musées (modèle détaillé).', catbeton: 'Plafond blanc traversé de poutres en béton coffré, avec une gorge de lumière chaude (modèle détaillé).',
  cattreillis: 'Fermes blanches à treillis sous une dalle en béton (modèle détaillé).', cathall: 'Halle à charpente métallique (modèle détaillé, réglages ci-dessous).',
};
export const descriptionToit = (t: string): string => DESCRIPTIONS[t] ?? '';

/** couleur de la structure tant qu'on ne l'a pas choisie */
export const couleurStructure = (R: Pick<Toit, 'st' | 'c'>): string => (R.st === 'wood' ? '#8a6a49' : R.st === 'white' ? (R.c ?? '#e8e8e6') : '#1b1d20');
const detaille = (t: string): boolean => t.startsWith('cat');
/** Le toit avec toutes ses valeurs communes, celles qu'il a vraiment : un modèle détaillé est éclairé par des rails blanc chaud tant qu'on n'a rien choisi */
export function toitComplet(R: Toit): Toit & Required<Pick<Toit, 't' | 'r' | 'c' | 'st' | 'sc' | 'sk' | 'lu' | 'bd' | 'tx' | 'sx' | 'lt' | 'lc' | 'by' | 'bw' | 'pm' | 'rg' | 'ep'>> {
  const d = detaille(R.t ?? 'none'), q = { t: 'none', r: 1.5, c: '#e8e8e6', st: 'none', sk: 0, lu: 0, bd: 0, tx: 'plaster', sx: 'none', lt: d ? 'rail' : 'none', lc: d ? '#fff0d6' : '#f4f8ff', by: 2.6, bw: 11, pm: 'solid', rg: 0, ep: 0.3, ...R };
  return { ...q, sc: R.sc ? R.sc : couleurStructure(q) };
}

const PLATS = ['flat', 'light'], PENTES = ['gable', 'shed', 'truss', 'gablegl'];
const SIMPLES = [...PLATS, ...PENTES, 'glass', 'vault', 'coffer', 'lantern'];
/** Les lignes de lumière ont besoin d'un plafond plat */
export const lignesPossibles = (t: string): boolean => [...PLATS, 'lantern', 'cat', 'catoct', 'catpuits'].includes(t);

/** Réglages qui ont un effet sur ce toit ; « jour » : il laisse entrer la lumière ; « raccord » : sorte de raccord avec les murs */
export function reglagesUtiles(R: Toit, jour: boolean, raccord: string): ReadonlySet<CleToit> {
  const { t, st, sk, bd, pm, lt, tx, sx } = toitComplet(R), parmi = (...L: readonly string[]): boolean => L.includes(t);
  const toit = t !== 'none', simple = SIMPLES.includes(t), charpente = parmi(...PENTES, 'vault', 'coffer');
  const aStructure = parmi(...PLATS, 'gable', 'shed', 'gablegl', 'vault'), structureVue = parmi('glass', 'truss', 'lantern') || (aStructure && st !== 'none') || (simple && Number(bd) > 0);
  const aCouverture = parmi(...PLATS, ...PENTES, 'vault'), plafond = simple && !(aCouverture && pm === 'glass'), texture = plafond && t !== 'glass';
  const poutres = parmi('catbeton', 'cattreillis'), puits = t === 'catpuits', halle = t === 'cathall', eclaire = toit && lt !== 'none';
  const regles: Readonly<Partial<Record<CleToit, boolean>>> = {
    t: true, r: charpente || t === 'lantern', ep: parmi(...PLATS, 'glass', 'coffer', 'lantern'), bd: simple,
    st: aStructure, sc: structureVue, by: charpente || (parmi(...PLATS) && (st !== 'none' || !!sk)), bw: charpente,
    fc: parmi('truss', 'cat', 'catoct') || (parmi('gable', 'gablegl', 'shed', 'vault') && st !== 'none'),
    sk: parmi(...PLATS, ...PENTES), rg: parmi('gable', 'truss', 'gablegl'), pm: aCouverture, lj: jour,
    c: plafond, lu: parmi(...PLATS), jt: toit, jc: toit && raccord !== 'aucun',
    tx: texture, ti: texture && tx === 'img', sx: structureVue, si: structureVue && sx === 'img',
    lt: toit, lc: eclaire, rc: eclaire && ['rail', 'galerie', 'spot', 'neon'].includes(lt),
    hw: halle, bs: halle, np: halle, cl: halle, hr: halle, hc: halle, hj: halle, tir: halle,
    pl: puits, pp: puits, pn: puits, ph: poutres, pe: poutres, pc: poutres,
  };
  return new Set((Object.keys(regles) as CleToit[]).filter((k) => regles[k]));
}

/** Nom d'un réglage dont le sens change avec la forme */
export function nomReglage(cle: 'r' | 'by' | 'bw' | 'c', t: string): string {
  switch (cle) {
    case 'r': return t === 'lantern' ? 'Hauteur du lanterneau (m)' : t === 'coffer' ? 'Profondeur des caissons (m)' : t === 'vault' ? 'Hauteur de la voûte (m)' : 'Hauteur de pente (m)';
    case 'by': return t === 'coffer' ? 'Taille des caissons (m)' : PLATS.includes(t) ? 'Entraxe des poutres (m)' : 'Entraxe des fermes (m)';
    case 'bw': return t === 'coffer' ? 'Section des nervures (cm)' : 'Section des poutres (cm)';
    case 'c': return t === 'glass' ? 'Couleur de la grille' : 'Couleur du plafond';
  }
}
/** hauteur (cm), écartement (m) et couleur des poutres tant qu'on ne les a pas choisis */
export const poutresDorigine = (t: string): Required<Pick<Toit, 'ph' | 'pe' | 'pc'>> => (t === 'catbeton' ? { ph: 34, pe: 3.2, pc: '#b7a582' } : { ph: 42, pe: 2.3, pc: '#f0efec' });
