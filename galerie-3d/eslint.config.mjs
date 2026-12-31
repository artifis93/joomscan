import js from '@eslint/js';
import ts from 'typescript-eslint';

// Nouveau code (TypeScript) : règles strictes. Ancien code (src/*.js) : une seule portée pour 99 fichiers, il est contrôlé
// d'un seul tenant par outils/verifier-page.mts ; les fichiers officiels (src/moteur/) et la page produite ne sont pas à nous.
export default ts.config(
  { ignores: ['index.html', 'src/**', 'tests/**', 'audit/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['**/*.{ts,mts}'],
    extends: [...ts.configs.strictTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: { '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }] },
  },
);
