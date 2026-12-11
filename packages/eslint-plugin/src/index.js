// Reglas para apps que consumen ds-dashces: la apariencia sale de los tokens y
// los controles de los componentes del sistema.
import noArbitraryValues from './rules/no-arbitrary-values.js';
import noDefaultPalette from './rules/no-default-palette.js';
import noRawColors from './rules/no-raw-colors.js';
import noStyleValues from './rules/no-style-values.js';
import preferComponents from './rules/prefer-components.js';

const plugin = {
  meta: { name: '@dashces/eslint-plugin', version: '0.0.0' },
  rules: {
    'no-arbitrary-values': noArbitraryValues,
    'no-default-palette': noDefaultPalette,
    'no-raw-colors': noRawColors,
    'no-style-values': noStyleValues,
    'prefer-components': preferComponents,
  },
  configs: {},
};

/**
 * Configuración recomendada (flat config). Úsala en `eslint.config.js`:
 *
 *   import dashces from '@dashces/eslint-plugin';
 *   export default [dashces.configs.recommended];
 */
plugin.configs.recommended = {
  name: '@dashces/recommended',
  files: ['**/*.{js,jsx,ts,tsx}'],
  plugins: { dashces: plugin },
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  rules: {
    'dashces/no-arbitrary-values': 'error',
    'dashces/no-default-palette': 'error',
    'dashces/no-raw-colors': 'error',
    'dashces/no-style-values': 'error',
    'dashces/prefer-components': 'error',
  },
};

export default plugin;
