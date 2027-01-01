/* Contrôle de l'ancien code (fichiers .js de packages/) : erreurs certaines, et liens entre fichiers qui ne doivent plus augmenter.
   Usage : node outils/verifier-page.mts            compare à outils/etat-architecture.json ; code de sortie 1 si c'est moins bien
           node outils/verifier-page.mts --noter    note l'état actuel, à faire quand il s'est amélioré */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import globals from 'globals';
import { analyser, boucles, listeDAssemblage, montants } from './portee.mts';

interface Etat {
  readonly passerelles: readonly string[];
  /** signalements examinés un par un et sans danger, à faire disparaître pendant la refonte */
  readonly connus: readonly string[];
  readonly boucles: readonly number[];
  /** « fichier → fichier d'un étage plus haut » : noms utilisés */
  readonly montants: Readonly<Record<string, readonly string[]>>;
  readonly modifiees: Readonly<Record<string, readonly string[]>>;
}

const RACINE = join(import.meta.dirname, '..'), NOTE = join(import.meta.dirname, 'etat-architecture.json');
/* noms donnés par les fichiers officiels de vendor/ et par l'artefact */
const EXTERIEURS = ['BABYLON', 'Mp4Muxer', 'pdfjsLib', 'earcut', 'MODULES'];
/* code officiel : son contenu n'est pas à nous */
const OFFICIELS = ['vendor/earcut'];
/* noms de la liste : relatifs à packages/, sauf les bibliothèques officielles */
const chemin = (nom: string): string => (nom.startsWith('vendor/') ? `${nom}.js` : `packages/${nom}.js`);
const fichiers = listeDAssemblage(readFileSync(join(RACINE, 'scripts/assembler.sh'), 'utf8')).map((nom) => ({ nom, texte: readFileSync(join(RACINE, chemin(nom)), 'utf8') }));
const a = analyser(fichiers, [...Object.keys(globals.browser), ...EXTERIEURS]);
const avant = existsSync(NOTE) ? (JSON.parse(readFileSync(NOTE, 'utf8')) as Etat) : undefined;
const signale = a.erreurs.filter((e) => !OFFICIELS.includes(e.fichier)).map((e) => ({ cle: `${e.fichier} — ${e.message}`, texte: `${chemin(e.fichier)}:${e.ligne} — ${e.message}` }));
const etat: Etat = {
  passerelles: a.passerelles,
  connus: [...new Set(signale.map((e) => e.cle))].sort(),
  boucles: boucles(a.dependances).map((g) => g.length),
  montants: Object.fromEntries(montants(a.noms).map((m) => [m.lien, m.noms] as const)),
  modifiees: Object.fromEntries([...a.modifiees].map(([v, m]) => [`${m.chez} : ${v}`, m.par] as const).sort(([x], [y]) => x.localeCompare(y))),
};
/* ce que l'ancien code demande au nouveau (MODULES.nom) doit être écrit dans apps/web/modules.ts */
const donnes = new Set([...readFileSync(join(RACINE, 'apps/web/modules.ts'), 'utf8').matchAll(/export \{([^}]*)\}/g)].flatMap((m) => (m[1] ?? '').split(',').map((n) => n.trim())));
const inconnus = fichiers.flatMap(({ nom, texte }) => [...texte.matchAll(/\bMODULES\.([\w$]+)/g)].filter((m) => !donnes.has(m[1] ?? '')).map((m) => `${chemin(nom)} — MODULES.${m[1] ?? ''} n'est pas dans apps/web/modules.ts`));
const problemes = signale.filter((e) => !avant?.connus.includes(e.cle)).map((e) => e.texte).concat(inconnus);

if (process.argv.includes('--noter')) {
  problemes.length = 0;
  writeFileSync(NOTE, `${JSON.stringify(etat, null, 1)}\n`);
} else if (avant) {
  const neuves = etat.passerelles.filter((n) => !avant.passerelles.includes(n));
  if (neuves.length) problemes.push(`nouveau nom posé sur window : ${neuves.join(', ')}`);
  for (const [v, par] of Object.entries(etat.modifiees)) {
    const neufs = par.filter((f) => !avant.modifiees[v]?.includes(f));
    if (neufs.length) problemes.push(`variable modifiée depuis un autre fichier (${v}), par : ${neufs.join(', ')}. Ajouter une fonction dans le fichier qui la possède`);
  }
  for (const [lien, noms] of Object.entries(etat.montants)) {
    const neufs = noms.filter((n) => !avant.montants[lien]?.includes(n));
    if (neufs.length) problemes.push(`appel vers un étage plus haut (${lien}) : ${neufs.join(', ')}. Ajouter une étape (APRES…) ou déplacer la fonction`);
  }
  const grande = etat.boucles[0] ?? 0, ancienne = avant.boucles[0] ?? 0;
  if (grande > ancienne) problemes.push(`la plus grande boucle de fichiers passe de ${ancienne} à ${grande}`);
} else problemes.push('outils/etat-architecture.json absent');

console.log(`${fichiers.length} fichiers · plus grande boucle : ${etat.boucles[0] ?? 0} fichiers · variables modifiées à distance : ${Object.keys(etat.modifiees).length} · appels vers un étage plus haut : ${Object.keys(etat.montants).length} · passerelles window : ${etat.passerelles.length}`);
problemes.forEach((p) => { console.log(`ÉCHEC ${p}`); });
if (!problemes.length) console.log('OK  aucune erreur certaine, aucun nouveau lien entre fichiers');
process.exit(problemes.length ? 1 : 0);
