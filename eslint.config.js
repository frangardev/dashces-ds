import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import internal from './scripts/eslint/no-raw-values.mjs';
import dashces from './packages/eslint-plugin/src/index.js';

export default tseslint.config(
  { ignores: ['**/dist/**', '**/.tsbuild/**', '**/coverage/**', '**/storybook-static/**', '**/node_modules/**', '**/*.mdx'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks },
    rules: { ...reactHooks.configs.recommended.rules },
  },
  {
    // Componentes: solo tokens. Stories, pruebas y metadata quedan fuera porque
    // contienen datos de ejemplo y textos, no decisiones visuales.
    files: ['packages/ui/src/**/*.{ts,tsx}'],
    ignores: ['**/*.stories.tsx', '**/*.test.tsx', '**/*.test.ts', '**/*.meta.ts', '**/test/**'],
    plugins: { dashces: internal },
    rules: { 'dashces/no-raw-values': 'error' },
  },
  {
    // Los patrones se arman solo con componentes, como una app consumidora:
    // se revisan con las mismas reglas que el sistema le pide a las apps.
    ...dashces.configs.recommended,
    files: ['apps/storybook/src/patrones/**/*.tsx', 'apps/storybook/src/temas/**/*.tsx'],
  },
);
