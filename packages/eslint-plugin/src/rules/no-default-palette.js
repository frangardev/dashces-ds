import { classVisitors, utilityOf } from '../utils.js';

// Paleta por defecto de Tailwind v4. El sistema nombra sus colores por función
// (bg-surface, text-text-muted, text-danger), nunca por apariencia.
const HUES =
  'slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const PREFIXES =
  'bg|text|border|border-[xytrblse]|ring|ring-offset|inset-ring|outline|fill|stroke|divide|from|via|to|shadow|inset-shadow|drop-shadow|text-shadow|decoration|accent|caret|placeholder';
const PALETTE = new RegExp(`^(?:${PREFIXES})-(?:(?:${HUES})-(?:50|[1-9]00|950)|black|white)(?:\\/[\\w.]+)?$`);

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prohíbe los colores de la paleta por defecto de Tailwind (bg-gray-800, text-white): usa los colores del tema.',
      recommended: true,
    },
    schema: [],
    messages: {
      palette:
        'Color de la paleta de Tailwind "{{cls}}". Usa un color del tema por su función: bg-canvas, bg-surface, bg-surface-raised, text-text, text-text-muted, border-border, text-danger…',
    },
  },
  create(context) {
    return classVisitors((node, cls) => {
      if (PALETTE.test(utilityOf(cls))) context.report({ node, messageId: 'palette', data: { cls } });
    });
  },
};
