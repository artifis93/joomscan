/* Assemblage de la galerie par Vite : « npm run assembler » produit index.html, un seul fichier qui s'ouvre sans Internet.
   Vite réunit le nouveau code (apps/web/modules.ts et tout ce qu'il appelle) ; outils/page.mts le place dans la page avec le reste.
   G3D_LISIBLE=1 : sans compactage, pour les tests qui découpent le code ; G3D_SORTIE=/chemin/page.html : autre fichier. */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { assemblerPage, RACINE } from './outils/page.mts';

const sortie = resolve(RACINE, process.env['G3D_SORTIE'] ?? 'index.html'), lisible = process.env['G3D_LISIBLE'] === '1';

const pageUnique = (): Plugin => ({
  name: 'galerie-page-unique',
  generateBundle(_options, paquet) {
    const morceaux = Object.values(paquet), seul = morceaux[0];
    if (morceaux.length !== 1 || seul?.type !== 'chunk') throw new Error(`Assemblage arrêté : un seul morceau de code attendu, reçu : ${Object.keys(paquet).join(', ')}`);
    writeFileSync(sortie, assemblerPage({ modules: seul.code, lisible }));
  },
});

export default defineConfig({
  root: RACINE,
  publicDir: false,
  logLevel: 'warn',
  plugins: [pageUnique()],
  build: {
    write: false, // Vite n'écrit rien lui-même : la page est à côté des sources, un dossier de sortie qu'il gère pourrait les effacer
    target: 'es2022', minify: false, // compacté avec le reste de la page (outils/page.mts)
    modulePreload: false,
    rolldownOptions: { input: resolve(RACINE, 'apps/web/modules.ts'), preserveEntrySignatures: 'strict', /* ce que modules.ts exporte devient MODULES.nom */ output: { format: 'iife', name: 'MODULES', codeSplitting: false } },
  },
});
