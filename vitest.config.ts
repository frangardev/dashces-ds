import path from 'node:path';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { themes } from '@dashces/tokens';

const root = import.meta.dirname;
const browser = () => ({
  enabled: true,
  headless: true,
  provider: playwright(),
  instances: [{ browser: 'chromium' as const }],
});

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['packages/ui/src/**/*.{ts,tsx}', 'packages/eslint-plugin/src/**/*.js'],
      exclude: ['**/*.stories.tsx', '**/*.test.tsx', '**/*.mdx', '**/index.ts', '**/meta/types.ts'],
      thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 },
      reporter: ['text', 'html', 'json-summary'],
    },
    projects: [
      {
        plugins: [react()],
        test: {
          name: 'ui',
          include: ['packages/ui/src/**/*.test.{ts,tsx}', 'packages/ui/test/**/*.test.{ts,tsx}'],
          setupFiles: ['packages/ui/test/setup.ts'],
          browser: browser(),
        },
      },
      {
        test: {
          name: 'eslint-plugin',
          include: ['packages/eslint-plugin/test/**/*.test.js'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'ai',
          include: ['scripts/test/**/*.test.mjs'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'tokens',
          include: ['packages/tokens/test/**/*.test.ts'],
          environment: 'node',
        },
      },
      // Cada story es una prueba en navegador real, una vez por tema.
      ...themes.map((theme) => ({
        plugins: [storybookTest({ configDir: path.join(root, 'apps/storybook/.storybook') }), tailwindcss()],
        define: { __DS_TEST_THEME__: JSON.stringify(theme) },
        // Prebundle fijo: evita que Vite recargue las pruebas al descubrir dependencias.
        optimizeDeps: {
          include: [
            '@storybook/addon-a11y/preview',
            '@storybook/react-vite',
            'storybook/test',
            'react',
            'react-dom',
            'react-dom/client',
            'react/jsx-runtime',
            'react/jsx-dev-runtime',
            'lucide-react',
            'clsx',
          ],
        },
        test: {
          name: `storybook:${theme}`,
          browser: browser(),
        },
      })),
    ],
  },
});
