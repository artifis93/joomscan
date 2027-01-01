/* Analyse de l'ancien code. Les fichiers de packages/ (.js) sont collés dans une seule portée : un fichier peut lire et modifier les variables d'un autre
   sans que rien ne le dise. Cet outil le mesure : noms inconnus, variables modifiées depuis un autre fichier, fichiers qui dépendent en boucle.
   Il ne modifie rien. */
import { Linter, type Rule, type Scope } from 'eslint';

export interface Fichier { readonly nom: string; readonly texte: string }
export interface Erreur { readonly fichier: string; readonly ligne: number; readonly message: string }
export interface Analyse {
  readonly erreurs: readonly Erreur[];
  /** « variable » → fichiers, autres que celui où elle est définie, qui lui donnent une nouvelle valeur */
  readonly modifiees: ReadonlyMap<string, { readonly chez: string; readonly par: readonly string[] }>;
  /** fichier → fichiers dont il utilise au moins un nom */
  readonly dependances: ReadonlyMap<string, ReadonlySet<string>>;
  /** « fichier → fichier utilisé » → noms utilisés */
  readonly noms: ReadonlyMap<string, ReadonlySet<string>>;
  /** noms rendus visibles partout par « window.nom = … » : des liens qu'aucun outil ne vérifie */
  readonly passerelles: readonly string[];
}

/** Liste des fichiers dans leur ordre d'exécution, telle qu'elle est écrite dans scripts/assembler.sh */
export function listeDAssemblage(script: string): string[] {
  const bloc = (nom: string): string[] => {
    const liste = new RegExp(`^${nom}='''([\\s\\S]*?)'''`, 'm').exec(script)?.[1];
    if (liste === undefined) throw new Error(`liste ${nom} introuvable dans scripts/assembler.sh`);
    return liste.split(/\s+/).filter(Boolean);
  };
  return ['A', 'B', 'C', 'D'].flatMap(bloc);
}

/** Règles qui signalent une erreur certaine, pas une question de style */
const REGLES: Linter.RulesRecord = {
  'no-undef': ['error', { typeof: false }], 'no-const-assign': 'error', 'no-func-assign': 'error', 'no-class-assign': 'error',
  'no-dupe-keys': 'error', 'no-dupe-args': 'error', 'no-duplicate-case': 'error', 'no-dupe-else-if': 'error', 'no-unreachable': 'error',
  'no-self-assign': 'error', 'no-self-compare': 'error', 'use-isnan': 'error', 'valid-typeof': 'error', 'no-unsafe-negation': 'error',
  'no-invalid-regexp': 'error', 'no-obj-calls': 'error', 'no-new-native-nonconstructor': 'error', 'no-this-before-super': 'error',
  'no-unsafe-optional-chaining': 'error', 'no-import-assign': 'error', 'no-setter-return': 'error', 'no-loss-of-precision': 'error',
};

export function analyser(fichiers: readonly Fichier[], globales: readonly string[]): Analyse {
  let texte = '';
  const debuts: { nom: string; ligne: number }[] = [];
  let ligne = 1;
  for (const f of fichiers) {
    debuts.push({ nom: f.nom, ligne });
    const t = f.texte.endsWith('\n') ? f.texte : `${f.texte}\n`;
    texte += t;
    ligne += t.split('\n').length - 1;
  }
  const ou = (l: number): { nom: string; ligne: number } => {
    const d = debuts.findLast((x) => x.ligne <= l);
    if (!d) throw new Error(`ligne ${l} hors des fichiers`);
    return { nom: d.nom, ligne: l - d.ligne + 1 };
  };

  const modifiees = new Map<string, { chez: string; par: string[] }>();
  const dependances = new Map<string, Set<string>>(fichiers.map((f) => [f.nom, new Set<string>()]));
  const noms = new Map<string, Set<string>>();
  const relever = (variable: Scope.Variable): void => {
    const def = variable.defs[0]?.name as { loc?: { start: { line: number } } | null } | undefined;
    if (!def?.loc) return;
    const chez = ou(def.loc.start.line).nom;
    const par = new Set<string>();
    for (const r of variable.references) {
      const la = r.identifier.loc;
      if (!la) continue;
      const nom = ou(la.start.line).nom;
      if (nom === chez) continue;
      dependances.get(nom)?.add(chez);
      const lien = `${nom} → ${chez}`;
      noms.set(lien, (noms.get(lien) ?? new Set<string>()).add(variable.name));
      if (r.isWrite()) par.add(nom);
    }
    if (par.size) modifiees.set(variable.name, { chez, par: [...par].sort() });
  };
  const releve: Rule.RuleModule = {
    create: (ctx) => ({
      'Program:exit'(): void {
        for (const s of ctx.sourceCode.scopeManager.scopes) if (s.type === 'global') s.variables.forEach(relever);
      },
    }),
  };

  const passerelles = [...new Set([...texte.matchAll(/\bwindow\.([\w$]+) ?=(?![=>])/g)].map((m) => m[1] ?? ''))].filter((n) => !globales.includes(n)).sort();
  const messages = new Linter().verify(texte, [{
    plugins: { galerie: { rules: { releve } } },
    languageOptions: { ecmaVersion: 2024, sourceType: 'script', globals: Object.fromEntries([...globales, ...passerelles].map((g) => [g, 'writable'])) },
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    rules: { ...REGLES, 'galerie/releve': 'error' },
  }], { allowInlineConfig: false });
  const erreurs = messages.map((m) => {
    const p = ou(m.line);
    return { fichier: p.nom, ligne: p.ligne, message: m.message };
  });
  return { erreurs, modifiees, dependances, noms, passerelles };
}

/** Groupes de fichiers qui dépendent les uns des autres en rond (deux fichiers ou plus), du plus grand au plus petit (Tarjan) */
export function boucles(dependances: ReadonlyMap<string, ReadonlySet<string>>): string[][] {
  const rang = new Map<string, number>(), bas = new Map<string, number>(), pile: string[] = [], groupes: string[][] = [];
  const visiter = (n: string): number => {
    const r = rang.size;
    let b = r;
    rang.set(n, r);
    pile.push(n);
    for (const d of dependances.get(n) ?? []) {
      const deja = rang.get(d);
      if (deja === undefined) b = Math.min(b, visiter(d));
      else if (pile.includes(d)) b = Math.min(b, bas.get(d) ?? deja, deja);
    }
    bas.set(n, b);
    if (b === r) {
      const g = pile.splice(pile.indexOf(n));
      if (g.length > 1) groupes.push(g.sort());
    }
    return b;
  };
  for (const n of dependances.keys()) if (!rang.has(n)) visiter(n);
  return groupes.sort((a, b) => b.length - a.length);
}

/** Étage de chaque domaine : un fichier ne devrait utiliser que des fichiers de son étage ou d'un étage plus bas. core/lifecycle démarre la page : tout en haut */
const ETAGES: Readonly<Record<string, number>> = { vendor: 0, core: 0, platform: 1, assets: 2, 'render-engine': 2, projects: 2, gallery: 3, interaction: 4, ui: 5, export: 5, 'core/lifecycle': 6 };
export const etage = (nom: string): number => {
  const [domaine = '', dossier = ''] = nom.split('/');
  const e = ETAGES[`${domaine}/${dossier}`] ?? ETAGES[domaine];
  if (e === undefined) throw new Error(`domaine sans étage : ${nom}`);
  return e;
};

/** Liens qui vont vers un étage plus haut, avec les noms en cause */
export function montants(noms: Analyse['noms']): { readonly lien: string; readonly noms: readonly string[] }[] {
  return [...noms].filter(([lien]) => {
    const [de = '', vers = ''] = lien.split(' → ');
    return etage(vers) > etage(de);
  }).map(([lien, n]) => ({ lien, noms: [...n].sort() })).sort((a, b) => a.lien.localeCompare(b.lien));
}
