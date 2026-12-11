// Regla interna: los componentes solo usan tokens.
// Prohíbe hex, funciones de color, unidades sueltas (px, rem, em…), nombres de
// fuente, valores arbitrarios de Tailwind y estilos inline con valores.
// En `style` solo se permiten variables CSS (`{ '--progress': '40%' }`), que es
// como un componente pasa datos (no decisiones visuales) a sus clases.

const HEX = /(^|[^\w&])#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b/i;
const COLOR_FN = /\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color)\(/i;
const UNIT = /(?<![\w-])-?\d*\.?\d+(?:px|rem|em|pt|vh|vw|ms|s)\b/;
// p-[13px], bg-[#fff], [mask:none], text-(--x) se permite si apunta a una variable --ds.
const TW_ARBITRARY = /(?:^|[\s:!])(?:[\w-]+-)?\[[^\]\s]+\]/;
const TW_VAR = /(?:^|[\s:!])[\w-]+-\((?!(?:[\w-]+:)?--ds-)[^)\s]+\)/;
const FONTS = /\b(?:Inter|Inter Tight|Arial|Helvetica|Roboto|Geist|SF Pro|Segoe UI|Times New Roman|Georgia|Menlo|Monaco|Courier)\b/;
const BANNED_JSX_ATTRS = new Set(['color', 'fill', 'stroke', 'width', 'height', 'fontFamily', 'fontSize']);

function check(text) {
  if (HEX.test(text)) return 'color hexadecimal';
  if (COLOR_FN.test(text)) return 'función de color';
  if (UNIT.test(text)) return 'medida con unidad';
  if (TW_ARBITRARY.test(text)) return 'valor arbitrario de Tailwind';
  if (TW_VAR.test(text)) return 'variable que no es un token (--ds-*)';
  if (FONTS.test(text)) return 'nombre de fuente';
  return null;
}

/** @type {import('eslint').Rule.RuleModule} */
const rule = {
  meta: {
    type: 'problem',
    docs: { description: 'Prohíbe valores visuales sueltos en componentes: usa tokens.' },
    schema: [],
    messages: {
      raw: 'Valor suelto ({{kind}}): "{{text}}". Usa un token semántico o de componente.',
      style: 'Estilo inline con valor en "{{key}}". En style solo se permiten variables CSS (--nombre).',
      attr: 'Atributo visual "{{name}}" con valor fijo. Usa clases con tokens.',
    },
  },
  create(context) {
    const report = (node, text) => {
      const kind = check(text);
      if (kind) context.report({ node, messageId: 'raw', data: { kind, text: text.length > 60 ? `${text.slice(0, 57)}…` : text } });
    };
    return {
      Literal(node) {
        if (typeof node.value !== 'string') return;
        // Imports y directivas no son valores visuales.
        const p = node.parent;
        if (
          p &&
          (p.type === 'ImportDeclaration' ||
            p.type === 'ExportAllDeclaration' ||
            p.type === 'ExportNamedDeclaration' ||
            p.type === 'ImportExpression')
        )
          return;
        report(node, node.value);
      },
      TemplateElement(node) {
        report(node, node.value.cooked ?? node.value.raw);
      },
      JSXText() {
        // El texto visible no se revisa: "Hace 3 días" o "12px" en un ejemplo no son estilos.
      },
      JSXAttribute(node) {
        const name = node.name.type === 'JSXIdentifier' ? node.name.name : null;
        if (!name) return;
        if (name === 'style' && node.value?.type === 'JSXExpressionContainer') {
          let expr = node.value.expression;
          while (expr.type === 'TSAsExpression' || expr.type === 'TSSatisfiesExpression') expr = expr.expression;
          if (expr.type !== 'ObjectExpression') {
            context.report({ node, messageId: 'style', data: { key: 'style' } });
            return;
          }
          for (const prop of expr.properties) {
            if (prop.type !== 'Property') {
              context.report({ node: prop, messageId: 'style', data: { key: '...' } });
              continue;
            }
            const key = prop.key.type === 'Literal' ? String(prop.key.value) : prop.key.type === 'Identifier' ? prop.key.name : '';
            if (!key.startsWith('--')) context.report({ node: prop, messageId: 'style', data: { key } });
          }
        }
        if (
          BANNED_JSX_ATTRS.has(name) &&
          node.value &&
          (node.value.type === 'Literal' || (node.value.type === 'JSXExpressionContainer' && node.value.expression.type === 'Literal'))
        ) {
          context.report({ node, messageId: 'attr', data: { name } });
        }
      },
    };
  },
};

export default {
  meta: { name: 'dashces-internal' },
  rules: { 'no-raw-values': rule },
};
