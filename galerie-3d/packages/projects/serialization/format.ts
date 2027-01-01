/* ===== Format des projets : tout ce qu'il faut savoir pour lire et écrire un fichier de projet, à un seul endroit =====
   Rien ici ne touche à la page ni à la 3D : des données entrent, des données sortent.
   Lire un fichier : migrer (ancienne version → actuelle), verifierFormat (refuser ce qui n'est pas un projet), lireFormat (réparer).
   Ajouter un réglage : rien à faire ici s'il a une valeur par défaut. Changer le sens d'un champ existant : FORMAT + une étape dans MIGRATIONS. */
import type { Champs, Cube, Exposition, FichierProjet, FormePlan, Meuble, Oeuvre, Porte, Salle, Surfaces, Teinte, Texte } from '../../core/types/projet.ts';

type Bornes = Readonly<Record<string, readonly [min: number, max: number]>>;

/* ---------- petits contrôles ---------- */
export const objet = (o: unknown): o is Champs => !!o && typeof o === 'object' && !Array.isArray(o);
const nb = (v: unknown): v is number => Number.isFinite(v);
const teinte = (c: unknown): c is Teinte => typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c);
const liste = (a: unknown): a is readonly unknown[] => Array.isArray(a);
const points = (P: unknown, minimum: number): boolean => liste(P) && P.length >= minimum && P.every((q) => liste(q) && nb(q[0]) && nb(q[1]));
const numeroMur = (e: unknown): boolean => Number.isInteger(e) && (e as number) >= 0;
/** copie sans les champs que « mauvais » désigne ; l'ordre des autres ne change pas */
const sans = (o: Champs, mauvais: (champ: string, valeur: unknown) => boolean): Champs => Object.fromEntries(Object.entries(o).filter(([k, v]) => !mauvais(k, v)));

/* ---------- versions ---------- */
/** Numéro du format de fichier. Le changer seulement si un ancien fichier doit être transformé, avec l'étape correspondante dans MIGRATIONS ;
    un réglage nouveau n'en a pas besoin (il prend sa valeur par défaut) */
export const FORMAT = 2;
export const MIGRATIONS: Readonly<Record<number, (j: Champs) => Champs>> = {
  /* 1 → 2 : les tirants de la halle portaient le même nom que l'image du plafond (ti) */
  1: (j) => {
    const toit = objet(j['S']) ? j['S']['roof'] : undefined;
    if (!objet(j['S']) || !objet(toit) || typeof toit['ti'] !== 'boolean') return j;
    return { ...j, S: { ...j['S'], roof: { ...sans(toit, (k) => k === 'ti'), tir: toit['ti'] } } };
  },
};
export const versionDe = (j: Champs): number => (Number.isInteger(j['v']) && (j['v'] as number) > 0 ? (j['v'] as number) : 1);

/** Fichier d'une version précédente (sans numéro : 1) amené au format actuel, étape par étape ; le fichier reçu n'est pas modifié */
export function migrer(j: unknown): unknown {
  if (!objet(j)) return j;
  let r = j;
  for (let v = versionDe(j); v < FORMAT; v++) r = MIGRATIONS[v]?.(r) ?? r;
  return r;
}

/* ---------- objets de l'exposition ----------
   Une valeur illisible (texte à la place d'un nombre, couleur manquante) reprend sa valeur par défaut, au lieu d'empêcher l'ouverture de tout le projet ou de
   rendre l'objet introuvable ; une valeur correcte n'est jamais modifiée. Les limites sont plus larges que celles des fiches. */
const LIMITES_OBJET: Bornes = { x: [-1e3, 1e3], z: [-1e3, 1e3], ry: [-1e4, 1e4], tw: [.05, 20], td: [.05, 20], th: [.05, 10], sz: [.1, 10], L: [.1, 20], ph: [.05, 5], mh: [.05, 10], s: [.05, 100], us: [.05, 100], ws: [.05, 100], trs: [.05, 100], brs: [.05, 100] };
/* cm : w, h, f (cadre), m (passe-partout), t (épaisseur), size ; m : a, y */
const LIMITES_MUR: Bornes = { a: [-1e3, 1e3], y: [-100, 100], w: [1, 5e3], h: [1, 5e3], f: [0, 500], m: [0, 500], t: [0, 500], sc: [.01, 100], tr: [0, 100], size: [.1, 1e3] };
const LIMITES_CUBE: Bornes = { ...LIMITES_OBJET, w: [1, 5e3], h: [1, 5e3], d: [1, 5e3] };
const TEINTES = ['c', 'tc', 'bc', 'uc', 'wc'];
const OEUVRE_NEUVE = { w: 60, h: 60, a: 0, y: 1.5, f: 0, m: 0 };
const TEXTE_NEUF = { font: 'Georgia', size: 8, color: '#222222', bg: '#f3efe4', w: 120, h: 80, a: 0, y: 1.6 };
export const CUBE_NEUF = { x: 0, z: 0, w: 80, h: 80, d: 80, ry: 0, c: '#d9d9d6' };
const MEUBLE_NEUF = { x: 0, z: 0, ry: 0 };
export const TABLE_NEUVE = { sh: 'round', tw: 1.2, td: 1.2, th: .75, bs: 'ped', tc: '#ffffff', tt: 'none', bc: '#ffffff', bt: 'none' };

/** nombre ramené dans ses bornes ; undefined s'il est illisible. Un nombre écrit en texte est accepté */
function nombre(v: unknown, [min, max]: readonly [number, number]): number | undefined {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return nb(n) ? Math.max(min, Math.min(max, n)) : undefined;
}
function sain(o: Champs, defaut: Champs, bornes: Bornes): Champs {
  const champs: [string, unknown][] = [];
  for (const [k, v] of Object.entries(o)) {
    const b = Object.hasOwn(bornes, k) ? bornes[k] : undefined;
    if (b) {
      const n = nombre(v, b);
      if (n !== undefined) champs.push([k, n]);
    } else if (TEINTES.includes(k) && !teinte(v)) continue;
    /* mo : matière de chaque partie d'un meuble */
    else if (k === 'mo' && v) champs.push([k, typeof v === 'object' ? Object.fromEntries(Object.entries(v).flatMap(([p, m]: [string, unknown]) => (m && typeof m === 'object' ? [[p, sain(m as Champs, {}, bornes)]] : []))) : undefined]);
    else champs.push([k, v]);
  }
  const lus = new Set(champs.map(([k]) => k));
  /* valeurs par défaut à la fin : l'ordre des champs ne change pas, un projet intact reste identique au caractère près */
  return Object.fromEntries([...champs, ...Object.entries(defaut).filter(([k]) => !lus.has(k))]);
}
/** œuvre ou texte sans mur valable : non accroché */
const surMur = (k: Champs): Champs => {
  const w = k['wall'];
  return { ...k, wall: w != null && w !== '' && Number.isInteger(Number(w)) ? Number(w) : -1 };
};

const TEXTES_OEUVRE = ['img', 'titleEn', 'mediumEn', 'descEn', 'priceEn'];
/* un son du projet ou du dossier publié, jamais une adresse */
const SON = /^(data:audio\/|img\/[\w-]+\.mp3$)/;
function champOeuvreIllisible(n: string, v: unknown): boolean {
  if (n === 'tps') return !(nb(v) && v > 0);
  if (n === 'audio') return !(typeof v === 'string' && SON.test(v));
  if (TEXTES_OEUVRE.includes(n)) return typeof v !== 'string';
  if (n === 'trad' || n === 'cd') return !objet(v);
  return (n === 'fc' || n === 'mc') && !!v && !teinte(v);
}
function champTexteIllisible(n: string, v: unknown): boolean {
  if (n === 'text') return v != null && typeof v !== 'string';
  if (n === 'lines' || n === 'linesEn') return !liste(v);
  if (n === 'trad') return typeof v !== 'string';
  return (n === 'color' || n === 'bg') && !teinte(v);
}
/** réglages du cadre, en % ; un modèle ou une finition inconnus sont gardés : la galerie montre alors un cadre simple */
const LIMITES_CADRE: Bornes = { re: [0, 200], pa: [0, 100], rf: [0, 200], br: [0, 100] };
const avecCadre = (k: Champs): Champs => (objet(k['cd']) ? { ...k, cd: sain(k['cd'], {}, LIMITES_CADRE) } : k);
/* « as » : chaque champ obligatoire du type vient d'être lu ou remplacé par sa valeur par défaut ; l'identifiant est donné juste après par identifier() */
/* sans f ni m, les projecteurs du tableau n'avaient pas de position : tableau invisible et mur sans matière */
const lireOeuvre = (k: Champs): Champs => surMur(avecCadre(sain(sans(k, champOeuvreIllisible), OEUVRE_NEUVE, LIMITES_MUR)));
const lireTexte = (t: Champs): Champs => surMur(sain(sans(typeof t['text'] === 'number' ? { ...t, text: String(t['text']) } : t, champTexteIllisible), TEXTE_NEUF, LIMITES_MUR));
const lireCube = (b: Champs): Champs => sain(b, CUBE_NEUF, LIMITES_CUBE);
const lireMeuble = (c: Champs): Champs => sain(c, c['k'] === 't' ? { ...MEUBLE_NEUF, ...TABLE_NEUVE } : MEUBLE_NEUF, LIMITES_OBJET);

/** Chaque objet a son identifiant : absent ou en double (fichier modifié à la main, deux projets réunis), deux tableaux montraient la même image et l'un des deux
    ne pouvait plus être choisi. Un nombre devient un texte, forme attendue par le catalogue */
function identifier(L: readonly Champs[]): readonly (Champs & { readonly id: string })[] {
  const vus = new Set<string>();
  return L.map((o, i) => {
    const lu = typeof o['id'] === 'number' ? String(o['id']) : o['id'];
    const id = typeof lu === 'string' && lu && !vus.has(lu) ? lu : `r${i}${Math.random().toString(36).slice(2)}`;
    vus.add(id);
    return { ...o, id };
  });
}

/* ---------- salle ----------
   Même règle, élément par élément : on ne garde que ce qui est utilisable, sans rien ajouter à un élément intact. */
/** rend sa valeur de départ à un nombre illisible, seulement si le champ était là */
function reparer(o: Champs, defaut: Champs, bornes: Bornes): Champs {
  const r = sain(o, {}, bornes);
  return { ...r, ...sans(defaut, (k) => !(k in o) || k in r) };
}
const FORMES = ['rect', 'circle', 'L', 'T', 'Lr', 'poly'];
const LIMITES_PLAN: Bornes = { x: [-1e4, 1e4], z: [-1e4, 1e4], w: [.01, 1e4], d: [.01, 1e4], th: [.01, 1e3] };
/** ouverture percée au travers d'une forme */
const percageValable = (t: unknown): boolean => objet(t) && (t['ax'] === 'x' || t['ax'] === 'z') && [t['d'], t['y'], t['w'], t['h']].every(nb) && (t['w'] as number) > 0 && (t['h'] as number) > 0;
function formeSaine(q: Champs): Champs {
  const o = sans(sain(q, { x: 0, z: 0, w: 1, d: 1 }, LIMITES_PLAN), (k, v) => {
    if (k === 't') return !FORMES.includes(v as string);
    if (k === 'fill') return v != null && !teinte(v);
    if (k === 'r') return !nb(v);
    return (k === 'cr' || k === 'ck') && !liste(v);
  });
  return 'tr' in o ? { ...o, tr: liste(o['tr']) ? o['tr'].filter(percageValable) : [] } : o;
}
const formeLisible = (q: unknown): q is Champs => objet(q) && (q['t'] !== 'poly' || points(q['P'], 3));
const formesSaines = (L: readonly unknown[]): readonly Champs[] => L.filter(formeLisible).map(formeSaine);
const reperesSains = (L: readonly unknown[]): readonly unknown[] => L.filter((g) => objet(g) && (g['o'] === 'v' || g['o'] === 'h') && nb(g['v']));
const emplacementsSains = (L: readonly unknown[]): readonly unknown[] => L.filter((c) => objet(c) && numeroMur(c['wall']) && nb(c['a']) && (c['y'] == null || nb(c['y'])));
const FENETRE_NEUVE = { a: 0, w: 1.2, hh: 1.4, y: .9, f: 5, li: 60, tr: 0 };
const LIMITES_FENETRE: Bornes = { a: [-1e3, 1e3], w: [.05, 500], hh: [.05, 100], y: [0, 100], f: [0, 100], li: [0, 100], tr: [0, 100] };
const fenetresSaines = (L: readonly unknown[]): readonly Champs[] => L.filter((w): w is Champs => objet(w) && numeroMur(w['e'])).map((w) => reparer(w, { ...FENETRE_NEUVE, c: '#2a2c30' }, LIMITES_FENETRE));
const calqueSain = (l: Champs): Champs => reparer(l, { op: .45, w: 20, x: 0, z: 0, rot: 0 }, { op: [0, 1], w: [.01, 1e4], x: [-1e4, 1e4], z: [-1e4, 1e4], rot: [-1e4, 1e4] });
const porteValable = (d: unknown): d is Porte => objet(d) && numeroMur(d['e']) && nb(d['a']) && Number(d['w']) > 0 && Number(d['w']) <= 1e4;
/** lignes de la liste des tableaux en attente d'image */
const lignesSaines = (L: readonly unknown[]): readonly Champs[] => L
  .filter((l): l is Champs => objet(l) && typeof l['id'] === 'string' && l['id'] !== '')
  .map((l) => sans({ ...l, rang: nb(l['rang']) ? l['rang'] : 1, title: enTexte(l['title']) }, (_, v) => objet(v) || liste(v)));
/** comme String(v ?? '') : un titre écrit en nombre reste lisible */
const enTexte = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : `${v as number}`);

/** listes de la salle, et comment garder leurs éléments lisibles */
const LISTES: Readonly<Record<string, (L: readonly unknown[]) => readonly unknown[]>> = {
  win: fenetresSaines, rects: formesSaines, guides: reperesSains, crosses: emplacementsSains, holes: (L) => L.filter((P) => points(P, 3)), lignes: lignesSaines,
};
/** nombres de la salle : illisible ou hors de ces bornes, le réglage de départ */
const NOMBRES: Bornes = { planW: [.1, 1e4], wh: [.5, 100], slotGap: [0, 1e3], off: [0, 1e6] };
const nombreValable = (k: string, v: unknown): v is number => {
  const b = NOMBRES[k];
  return !!b && nb(v) && v >= b[0] && v <= b[1];
};
const GROUPES = ['roof', 'layer', 'orig', 'wn', 'weW', 'trad', 'video'];
const MOTS = ['title', 'artist', 'year', 'titleEn', 'about', 'aboutH', 'aboutEnH', 'contact', 'intro', 'introEn', 'introCadre'];
function champSalleIllisible(k: string, v: unknown): boolean {
  if (k === 'fc' || k === 'chW' || k === 'chM') return !teinte(v);
  if (k === 'door') return !porteValable(v);
  if (v == null) return false;
  if (Object.hasOwn(NOMBRES, k)) return !nombreValable(k, v);
  if (k === 'we') return !teinte(v);
  if (k === 'start') return !(objet(v) && nb(v['x']) && nb(v['z']));
  if (k === 'orig') return !(objet(v) && (v['plan'] == null || points(v['plan'], 3)));
  if (k === 'layer') return !(objet(v) && typeof v['src'] === 'string');
  if (Object.hasOwn(LISTES, k)) return !liste(v);
  if (GROUPES.includes(k)) return !objet(v);
  return MOTS.includes(k) && typeof v === 'object';
}
const salleSaine = (S: Champs): Champs => Object.fromEntries(Object.entries(sans(S, champSalleIllisible)).map(([k, v]) => {
  if (Object.hasOwn(LISTES, k) && liste(v)) return [k, LISTES[k]?.(v)];
  if (k === 'layer' && objet(v)) return [k, calqueSain(v)];
  if (k === 'weW' && objet(v)) return [k, sans(v, (_, c) => !teinte(c))];
  return [k, v];
}));
const surfacesSaines = (SF: Champs): Surfaces => Object.fromEntries(Object.entries(SF).flatMap(([k, v]) => (objet(v) ? [[k, { ...v, c: teinte(v['c']) ? v['c'] : '#ffffff' }]] : [])));

/* ---------- plan 2D enregistré à part ---------- */
export interface PlanLu {
  readonly rects: readonly FormePlan[];
  readonly layer?: Champs; readonly guides?: readonly unknown[]; readonly door?: Porte;
  readonly slotGap?: number; readonly off?: number; readonly crosses?: readonly unknown[] | null;
}
/** Fichier de plan 2D (« Enregistrer le plan ») : entièrement lu et vérifié avant de toucher au plan ouvert. Ce qui est absent du fichier, ou illisible,
    n'est pas rendu : le réglage en place reste */
export function lirePlan(j: unknown): PlanLu {
  const R = liste(j) ? j : objet(j) ? j['rects'] : undefined;
  if (!liste(R) || !R.every(formeLisible)) throw new Error('ce n’est pas un plan de la galerie');
  const rects = formesSaines(R) as readonly FormePlan[];
  if (!objet(j)) return { rects };
  const calque = j['layer'];
  return {
    rects,
    ...(objet(calque) && typeof calque['src'] === 'string' && calque['src'] ? { layer: { op: .45, w: 20, x: 0, z: 0, rot: 0, vis: true, ...calqueSain(calque) } } : {}),
    ...(liste(j['guides']) ? { guides: reperesSains(j['guides']) } : {}),
    ...(porteValable(j['door']) ? { door: j['door'] } : {}),
    slotGap: nombreValable('slotGap', j['slotGap']) ? j['slotGap'] : 0,
    off: nombreValable('off', j['off']) ? j['off'] : 0,
    crosses: liste(j['crosses']) ? emplacementsSains(j['crosses']) : null,
  };
}

/* ---------- lire et écrire un projet ---------- */
/** Projet accepté par verifierFormat : un fichier, ou une simple liste d'œuvres (tout premier format) */
export type ProjetVerifie = readonly Champs[] | (Champs & { readonly works: readonly Champs[] });

/** Fichier qui n'est pas une exposition (liste de nombres, de textes…), ou plan dont une coordonnée est illisible (la salle s'ouvrait avec un mur sans position) :
    refusé (exception) avant de toucher à l'exposition ouverte */
export function verifierFormat(j: unknown): asserts j is ProjetVerifie {
  const objets = (a: unknown): boolean => liste(a) && a.every(objet);
  const projet = objet(j) ? j : {};
  if (!objets(liste(j) ? j : projet['works']) || ['chairs', 'blocks', 'texts'].some((k) => projet[k] != null && !objets(projet[k]))) throw new Error('ce n’est pas un projet de la galerie');
  const S = projet['S'] ? projet['S'] : {};
  if (typeof S !== 'object') throw new Error('réglages illisibles');
  const { plan, holes } = S as { readonly plan?: unknown; readonly holes?: unknown };
  if ((plan && !points(plan, 0)) || (holes && !(liste(holes) && holes.every((P) => points(P, 0))))) throw new Error('plan illisible');
}

/** réglages propres à la forme de la salle : effacés à l'ouverture, puis salle rectangulaire de départ si le fichier n'en dit rien */
const REGLAGES_PLAN = ['rects', 'guides', 'crosses', 'crossN', 'off', 'slotGap', 'layer', 'orig', 'rm', 'solid', 'holes', 'plan', 'ordAuto', 'we', 'weW'];
const salleNeuve = (): Salle => ({ plan: null, planW: 12, door: { e: 1, a: 0, c: '#d2d5da', w: 3.5 } });

const objetsDe = (v: unknown): readonly Champs[] => (liste(v) ? (v as readonly Champs[]) : []);
/** Un projet déjà migré et vérifié → les données de l'exposition, complètes et utilisables. Un projet intact ressort identique.
    depart : les réglages d'une exposition neuve, pour tout ce que le fichier ne précise pas ou dont la valeur est illisible (jamais ceux du projet précédent).
    Une simple liste d'œuvres est acceptée : elle s'accroche dans la salle ouverte, passée comme depart */
export function lireFormat(j: ProjetVerifie, depart: Pick<Exposition, 'S' | 'SF' | 'chairs'>): Exposition {
  const fichier: Champs = objet(j) ? j : { works: j };
  const lue = objet(fichier['S']) ? salleSaine(fichier['S']) : {};
  const neuve: Champs = { ...sans(depart.S, (k) => REGLAGES_PLAN.includes(k)), ...salleNeuve() };
  return {
    S: { ...lue, ...sans(neuve, (k) => k in lue) } as Salle,
    SF: objet(fichier['SF']) ? surfacesSaines(fichier['SF']) : depart.SF,
    works: identifier(objetsDe(fichier['works']).map(lireOeuvre)) as readonly Oeuvre[],
    texts: identifier(objetsDe(fichier['texts']).map(lireTexte)) as readonly Texte[],
    blocks: identifier(objetsDe(fichier['blocks']).map(lireCube)) as readonly Cube[],
    chairs: objet(j) ? identifier(objetsDe(fichier['chairs']).map(lireMeuble)) as readonly Meuble[] : depart.chairs,
  };
}

/** L'exposition → le contenu du fichier, sans les objets 3D ni l'adresse temporaire des vidéos */
export function ecrireFormat({ S, SF, chairs, blocks, texts, works }: Exposition): FichierProjet {
  /* _n, _s, _r : les objets 3D que l'ancien code accroche aux données */
  const nettoyer = <T extends Champs>(L: readonly T[], ...noms: readonly string[]): readonly T[] => L.map((o) => sans(o, (k) => noms.includes(k)) as T);
  return {
    v: FORMAT, S, SF,
    chairs: nettoyer(chairs, '_n'), blocks: nettoyer(blocks, '_n', '_s'), texts: nettoyer(texts, '_r'),
    works: nettoyer(works, '_r').map((k) => (k.video ? { ...k, vsrc: '' } : k)),
  };
}
