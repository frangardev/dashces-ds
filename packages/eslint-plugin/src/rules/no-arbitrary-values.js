import { classVisitors, utilityOf } from '../utils.js';

// p-[13px], bg-[#fff], grid-cols-[2fr_1fr], [mask-type:luminance]
const ARBITRARY = /\[[^\]]*\]/;
// text-(--mi-color): variables que no son tokens del sistema (--ds-*).
const VAR_SHORTHAND = /\((?:[\w-]+:)?(--[\w-]+)\)/;
// Los corchetes de variantes de datos o aria (data-[open]:, aria-[sort=asc]:) no son valores.
const VARIANT_ONLY = /^(?:data|aria|group-data|peer-data|group-aria|peer-aria|supports|has|not|in|nth|nth-last)-\[/;

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Prohíbe valores arbitrarios de Tailwind (p-[13px], bg-[#fff]) y variables que no son tokens del sistema.',
      recommended: true,
    },
    schema: [
      {
        type: 'object',
        properties: {
          allow: { type: 'array', items: { type: 'string' }, description: 'Clases permitidas, como texto exacto.' },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      arbitrary:
        'Valor arbitrario de Tailwind "{{cls}}". Usa una utilidad del tema (sale de los tokens de @dashces/tokens: p-4, rounded-card, text-text-muted) o un componente del sistema.',
      variable:
        'La clase "{{cls}}" usa la variable {{name}}, que no es un token del sistema. Usa una utilidad del tema o una variable --ds-*.',
    },
  },
  create(context) {
    const allow = new Set(context.options[0]?.allow ?? []);
    return classVisitors((node, cls) => {
      if (allow.has(cls)) return;
      const utility = utilityOf(cls);
      if (!VARIANT_ONLY.test(utility) && ARBITRARY.test(utility)) {
        context.report({ node, messageId: 'arbitrary', data: { cls } });
        return;
      }
      const v = VAR_SHORTHAND.exec(utility);
      if (v && !v[1].startsWith('--ds-')) context.report({ node, messageId: 'variable', data: { cls, name: v[1] } });
    });
  },
};
