/* Assemblage de la page : un seul fichier HTML qui s'ouvre sans Internet. Appelé par Vite (vite.config.mts), qui fournit le nouveau code déjà réuni.
   Ce qui entre dans la page : apps/web/{page,overlay,fin}.html, les fichiers de apps/web/ordre.txt, les styles, les textures, les polices et le moteur 3D.
   Chaque oubli, doublon ou fichier inutilisé arrête l'assemblage avec un message. */
import { globSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { transformSync } from 'esbuild';

export const RACINE = join(import.meta.dirname, '..');
const arreter = (message: string): never => { throw new Error(`Assemblage arrêté : ${message}`); };
const lire = (f: string): string => readFileSync(join(RACINE, f), 'utf8');
const base64 = (f: string): string => readFileSync(join(RACINE, f)).toString('base64');
const fichiersDe = (motif: string): string[] => globSync(motif, { cwd: RACINE }).map((f) => f.replaceAll('\\', '/')).sort();

/** liste écrite dans apps/web/ordre.txt : une ligne par fichier, « # » pour un commentaire */
export const lireOrdre = (texte: string): string[] => texte.split('\n').map((l) => l.trim()).filter((l) => l !== '' && !l.startsWith('#'));
/** noms de la liste : relatifs à packages/, sauf les bibliothèques officielles */
export const cheminDe = (nom: string): string => `${nom.startsWith('vendor/') ? '' : 'packages/'}${nom}.js`;

/** ce qui est d'un seul côté, ou écrit deux fois */
export function ecarts(ecrits: readonly string[], presents: readonly string[]): string[] {
  const e = new Set(ecrits), p = new Set(presents);
  return [...new Set([...ecrits.filter((n, i) => !p.has(n) || ecrits.indexOf(n) !== i), ...presents.filter((n) => !e.has(n))])].sort();
}
/** tous les fichiers partagent la même portée : deux fonctions du même nom, et la seconde remplacerait la première sans rien dire */
export function fonctionsDoubles(fichiers: readonly { readonly nom: string; readonly texte: string }[]): string[] {
  const noms = new Map<string, string[]>();
  for (const { nom, texte } of fichiers) for (const m of texte.matchAll(/^(?:async )?function ([\w$]+)/gm)) noms.set(m[1] ?? '', [...(noms.get(m[1] ?? '') ?? []), nom]);
  return [...noms].filter(([, chez]) => chez.length > 1).map(([f, chez]) => `${f} (${chez.join(', ')})`);
}
/** le compacteur coupe les lignes longues, même au milieu d'un nom d'image ou d'une empreinte « sha512-… » : on les recolle, sinon ils ne sont plus retrouvés */
export const recoller = (code: string): string => code
  .replace(/\{(?:\\\n)?\{(?:[\w./-]|\\\n){1,80}\}(?:\\\n)?\}/g, (m) => m.replaceAll('\\\n', ''))
  .replace(/(?:\\\n)?sha512-(?:[A-Za-z0-9+/=]|\\\n)+/g, (m) => m.replaceAll('\\\n', ''));
/** remplace une marque qui doit être une seule fois dans la page (le texte mis à sa place n'est jamais interprété) */
export function placer(page: string, marque: string, contenu: string): string {
  const [avant, apres, ...reste] = page.split(marque);
  if (avant === undefined || apres === undefined || reste.length > 0) return arreter(`${marque} doit être une fois dans la page`);
  return avant + contenu + apres;
}

export interface Options { /** nouveau code (apps/web/modules.ts et tout ce qu'il appelle), réuni sous le nom MODULES */ readonly modules: string; /** sans compactage, pour les tests qui découpent le code */ readonly lisible: boolean }

function code({ modules, lisible }: Options): string {
  const noms = lireOrdre(lire('apps/web/ordre.txt')).map(cheminDe), e = ecarts(noms, [...fichiersDe('packages/**/*.js'), 'vendor/earcut.js']);
  if (e.length > 0) arreter(`fichier absent, oublié ou écrit deux fois dans apps/web/ordre.txt : ${e.join(', ')}`);
  const fichiers = noms.map((nom) => ({ nom, texte: lire(nom) })), doubles = fonctionsDoubles(fichiers);
  if (doubles.length > 0) arreter(`fonction écrite deux fois : ${doubles.join(' ; ')}`);
  const styles = fichiers.filter((f) => f.texte.includes("createElement('style')")).map((f) => f.nom);
  if (styles.length > 0) arreter(`styles écrits dans le code (les mettre dans packages/ui/styles/) : ${styles.join(', ')}`);
  // mode strict pour toute la page : une variable oubliée est une erreur, pas une variable globale de plus
  const texte = ['"use strict";', modules, ...fichiers.map((f) => f.texte)].join('\n');
  if (lisible) return texte;
  // des lignes courtes : le numéro de ligne d'un message d'erreur reste utilisable
  const r = transformSync(texte, { loader: 'js', charset: 'utf8', minify: true, lineLimit: 400, logLevel: 'silent' });
  if (r.warnings.length > 0) arreter(`compactage refusé : ${r.warnings.map((w) => `${w.text} (ligne ${w.location?.line ?? '?'})`).join(' ; ')}`);
  const court = recoller(r.code);
  if (/<\/script/i.test(court)) arreter('le code contient </script et couperait la page');
  return court;
}

/** marques {{genre/nom}} de la page, comparées aux fichiers présents ; chaque marque est remplacée par son fichier */
function poser(page: string, marque: RegExp, presents: ReadonlyMap<string, string>, quoi: string, contenu: (fichier: string) => string, suite = ''): string {
  const noms = [...page.matchAll(marque)].map((m) => m[1] ?? ''), e = ecarts(noms, [...presents.keys()]);
  if (e.length > 0) arreter(`${quoi} absent, inutilisé ou appelé deux fois : ${e.join(', ')}`);
  return noms.reduce((p, n) => placer(p, `{{${n}}}${suite}`, contenu(presents.get(n) ?? '')), page);
}
const parNom = (genre: string, fichiers: readonly string[]): Map<string, string> => new Map(fichiers.map((f) => [`${genre}/${basename(f)}`, f]));

export function assemblerPage(o: Options): string {
  let page = lire('apps/web/page.html').split('<body>').join(`<body>${lire('apps/web/overlay.html')}`) + code(o) + lire('apps/web/fin.html');
  // à force égale, la dernière règle l'emporte : l'ordre des styles est celui des marques dans la page
  page = poser(page, /\{\{(styles\/[\w-]+\.css)\}\}\n/g, parNom('styles', fichiersDe('packages/ui/styles/*.css')), 'fichier de styles',
    (f) => (o.lisible ? lire(f) : transformSync(lire(f), { loader: 'css', charset: 'utf8', minify: true }).code), '\n');
  page = poser(page, /\{\{(images\/[\w-]+\.(?:jpg|png))\}\}/g, parNom('images', fichiersDe('packages/assets/textures/*.{jpg,png}')), 'image',
    (f) => `data:image/${f.endsWith('png') ? 'png' : 'jpeg'};base64,${base64(f)}`);
  // polices de la vidéo : nom.poids.alphabet.woff2
  page = placer(page, '{{polices}}', JSON.stringify(Object.fromEntries(fichiersDe('packages/assets/fonts/*.woff2').map((f) => [basename(f, '.woff2'), base64(f)]))));
  const reste = /\{\{(?!moteur\/)[\w/.-]+\}\}/.exec(page);
  if (reste) arreter(`un {{…}} reste dans la page : ${reste[0]}`);
  // moteur 3D : écrit en dernier, son code ne doit être ni lu ni modifié par les étapes précédentes
  return poser(page, /\{\{(moteur\/[\w.-]+)\}\}/g, parNom('moteur', fichiersDe('vendor/*').filter((f) => !f.endsWith('.md') && !f.endsWith('/earcut.js'))), 'fichier du moteur', (f) => {
    if (!f.endsWith('.js')) return base64(f);
    // mp4-muxer est fourni sans compactage : il est réduit ici, dans la page seulement (vendor/ garde le fichier officiel)
    const t = !o.lisible && f.includes('/mp4-muxer-') ? transformSync(lire(f), { loader: 'js', charset: 'utf8', minify: true }).code : lire(f);
    return /<\/script|<!--/i.test(t) ? arreter(`${f} ne peut pas être écrit dans la page (</script ou <!--)`) : t;
  });
}
