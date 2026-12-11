import { literalTexts, short, styleProperties } from '../utils.js';

const HEX = /(^|[^\w&])#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b/i;
const COLOR_FN = /\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color|color-mix)\(/i;
// Nombres de color de CSS más comunes como valor completo.
const NAMED = /^(?:black|white|red|green|blue|yellow|orange|purple|pink|gray|grey|silver|gold|navy|teal|maroon)$/i;
/** Atributos de SVG y HTML que reciben un color. */
const COLOR_ATTRS = new Set(['fill', 'stroke', 'color', 'stopColor', 'floodColor', 'lightingColor', 'bgcolor']);

const isRaw = (text) => HEX.test(text) || COLOR_FN.test(text) || NAMED.test(text.trim());

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prohíbe colores escritos a mano (hex, rgb(), oklch()…) en estilos inline y atributos SVG: usa los colores del tema.',
      recommended: true,
    },
    schema: [],
    messages: {
      raw: 'Color escrito a mano "{{text}}". Usa un color del tema: una clase (bg-surface, text-text-muted, fill-chart-1-ink) o var(--ds-color-…).',
    },
  },
  create(context) {
    const check = (node, texts) => {
      for (const text of texts) {
        if (isRaw(text)) {
          context.report({ node, messageId: 'raw', data: { text: short(text) } });
          return;
        }
      }
    };
    return {
      JSXAttribute(node) {
        if (node.name.type !== 'JSXIdentifier') return;
        for (const { prop } of styleProperties(node)) check(prop.value, literalTexts(prop.value));
        if (COLOR_ATTRS.has(node.name.name) && node.value) {
          const value = node.value.type === 'JSXExpressionContainer' ? node.value.expression : node.value;
          check(node, literalTexts(value));
        }
      },
    };
  },
};
