import type { Preview } from '@storybook/react-vite';
import { defaultTheme, themes } from '@dashces/tokens';
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';
// Fuente del tema dashces-light. Cada tema nuevo carga aquí la suya.
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';
import '../src/styles.css';

// En las pruebas, cada proyecto de Vitest fija un tema (ver vitest.config.ts).
declare const __DS_TEST_THEME__: string | undefined;
const testTheme = typeof __DS_TEST_THEME__ === 'string' ? __DS_TEST_THEME__ : undefined;

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Tema',
      toolbar: {
        title: 'Tema',
        icon: 'paintbrush',
        items: themes.map((t) => ({ value: t, title: t })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: testTheme ?? defaultTheme },
  decorators: [
    (Story, context) => {
      const theme = testTheme ?? (context.globals.theme as string) ?? defaultTheme;
      document.documentElement.setAttribute('data-theme', theme);
      return (
        <div className="min-h-full bg-canvas p-6 font-base text-text">
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
    controls: { expanded: true },
    backgrounds: { disable: true },
    // Chromatic toma una captura por tema (un modo por cada tema que construyen los tokens) y
    // detiene las animaciones de entrada (Drawer, Toast) en su estado final.
    chromatic: {
      modes: Object.fromEntries(themes.map((t) => [t, { theme: t }])),
      pauseAnimationAtEnd: true,
    },
    options: {
      storySort: { order: ['Introducción', 'Guías', 'Fundamentos', 'Temas', 'Base', 'Compuestos', 'Gráficas', 'Estructura', 'Patrones'] },
    },
  },
};

export default preview;
