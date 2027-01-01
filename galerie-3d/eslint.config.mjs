import js from '@eslint/js';
import hooks from 'eslint-plugin-react-hooks';
import ts from 'typescript-eslint';

// Nouveau code (TypeScript) : règles strictes. Ancien code (packages/**/*.js) : une seule portée pour 99 fichiers, il est contrôlé
// d'un seul tenant par outils/verifier-page.mts ; les fichiers officiels (vendor/) et la page produite ne sont pas à nous.
export default ts.config(
  { ignores: ['index.html', 'packages/**/*.js', 'vendor/**', 'tests/**', 'audit/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx,mts}'],
    extends: [...ts.configs.strictTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: { '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }] },
  },
  { files: ['**/*.tsx'], extends: [hooks.configs.flat.recommended] },
  // Les matières de Babylon.js sont composées de morceaux (mixins) : cette règle ne suit pas leur filiation et refuse « objet.material = matière »
  { files: ['packages/render-engine/**/*.ts'], rules: { '@typescript-eslint/no-unsafe-class-instance-assignment': 'off' } },
);
