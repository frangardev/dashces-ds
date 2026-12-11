import { literalTexts, short, styleProperties } from '../utils.js';

// Propiedades que son decisiones visuales del tema. El tamaño y la posición
// (width, height, top, transform…) sí pueden venir de datos y quedan permitidos.
const VISUAL =
  /^(?:color|background|background-?color|background-?image|border|border-?(?:top|right|bottom|left)?(?:-?(?:color|width|style))?|border-?radius|outline(?:-?color)?|box-?shadow|text-?shadow|opacity|fill|stroke|font|font-?(?:family|size|weight|style)|line-?height|letter-?spacing|text-?transform|padding(?:-?(?:top|right|bottom|left|inline|block))?|margin(?:-?(?:top|right|bottom|left|inline|block))?|gap|row-?gap|column-?gap|transition(?:-?duration|-?timing-?function)?|animation(?:-?duration)?)$/i;

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Prohíbe estilos inline con decisiones visuales (color, tipografía, espaciado, radios, sombras): usa clases del tema o componentes.',
      recommended: true,
    },
    schema: [],
    messages: {
      value: 'Estilo inline "{{key}}: {{text}}". Usa una clase del tema (p-4, gap-3, rounded-card, text-label) o una variable var(--ds-…).',
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        for (const { key, prop } of styleProperties(node)) {
          // Las variables CSS (--progreso) pasan datos a las clases: permitidas.
          if (key.startsWith('--') || !VISUAL.test(key)) continue;
          const texts = literalTexts(prop.value);
          const raw = texts.find(
            (t) => !/^\s*var\(--ds-[\w-]+\)\s*$/.test(t) && t.trim() !== '' && !/^(?:inherit|initial|unset|none|0)$/.test(t.trim()),
          );
          if (raw !== undefined) context.report({ node: prop, messageId: 'value', data: { key, text: short(raw) } });
        }
      },
    };
  },
};
