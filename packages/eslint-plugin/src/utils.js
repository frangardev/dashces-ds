// Utilidades compartidas por las reglas: encontrar las clases de Tailwind de un
// archivo y recorrer los estilos inline de JSX.

/** Funciones que reciben clases: clsx, cx, cn, twMerge, cva, tv… */
export const CLASS_HELPERS = new Set(['clsx', 'cx', 'cn', 'classnames', 'classNames', 'twMerge', 'twJoin', 'cva', 'tv']);

/** Atributos JSX que llevan clases. */
const CLASS_ATTRS = new Set(['className', 'class']);

/**
 * Recorre una expresión y entrega cada texto que puede terminar como clase:
 * literales, plantillas, ramas de condicionales y `&&`, arreglos y llaves de objetos
 * (`clsx({ 'bg-surface': activo })`). No entra a otras llamadas: esas las revisa
 * su propio visitante, así nada se reporta dos veces.
 * @param {import('estree').Node} node
 * @param {(node: import('estree').Node, text: string) => void} emit
 */
export function walkClassExpression(node, emit) {
  if (!node) return;
  switch (node.type) {
    case 'Literal':
      if (typeof node.value === 'string') emit(node, node.value);
      return;
    case 'TemplateLiteral':
      for (const q of node.quasis) emit(q, q.value.cooked ?? q.value.raw);
      for (const e of node.expressions) walkClassExpression(e, emit);
      return;
    case 'ConditionalExpression':
      walkClassExpression(node.consequent, emit);
      walkClassExpression(node.alternate, emit);
      return;
    case 'LogicalExpression':
      walkClassExpression(node.left, emit);
      walkClassExpression(node.right, emit);
      return;
    case 'ArrayExpression':
      for (const el of node.elements) walkClassExpression(el, emit);
      return;
    case 'ObjectExpression':
      for (const prop of node.properties) {
        if (prop.type !== 'Property') continue;
        if (prop.key.type === 'Literal' && typeof prop.key.value === 'string') emit(prop.key, prop.key.value);
        else if (prop.computed) walkClassExpression(prop.key, emit);
        // Los valores de objetos de cva/tv (variants: { primary: '…' }) también son clases.
        walkClassExpression(prop.value, emit);
      }
      return;
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'TSNonNullExpression':
      walkClassExpression(node.expression, emit);
      return;
    default:
      return;
  }
}

/** Nombre de la función llamada (`clsx(...)`, `utils.cn(...)`). */
function calleeName(callee) {
  if (callee.type === 'Identifier') return callee.name;
  if (callee.type === 'MemberExpression' && !callee.computed && callee.property.type === 'Identifier') return callee.property.name;
  return null;
}

/**
 * Visitantes que entregan cada clase de Tailwind del archivo con su nodo.
 * @param {(node: import('estree').Node, cls: string) => void} onClass
 */
export function classVisitors(onClass) {
  const emit = (node, text) => {
    for (const cls of text.split(/\s+/)) if (cls) onClass(node, cls);
  };
  return {
    JSXAttribute(node) {
      if (node.name.type !== 'JSXIdentifier' || !CLASS_ATTRS.has(node.name.name) || !node.value) return;
      if (node.value.type === 'Literal') emit(node.value, String(node.value.value));
      else if (node.value.type === 'JSXExpressionContainer') walkClassExpression(node.value.expression, emit);
    },
    CallExpression(node) {
      const name = calleeName(node.callee);
      if (!name || !CLASS_HELPERS.has(name)) return;
      for (const arg of node.arguments) walkClassExpression(arg, emit);
    },
  };
}

/**
 * Quita variantes (`md:`, `hover:`, `data-[open]:`), `!` y el `-` de negativos.
 * `md:hover:-mt-2` → `mt-2`.
 */
export function utilityOf(cls) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < cls.length; i++) {
    const c = cls[i];
    if (c === '[' || c === '(') depth++;
    else if (c === ']' || c === ')') depth--;
    else if (c === ':' && depth === 0) start = i + 1;
  }
  return cls.slice(start).replace(/^!/, '').replace(/!$/, '').replace(/^-/, '');
}

/**
 * Propiedades del objeto `style` de un elemento JSX, con su nombre.
 * Solo objetos literales: `style={estilos}` no se puede revisar.
 * @param {import('estree').Node} attr JSXAttribute
 * @returns {{ key: string, prop: any }[]}
 */
export function styleProperties(attr) {
  if (attr.name.type !== 'JSXIdentifier' || attr.name.name !== 'style') return [];
  if (!attr.value || attr.value.type !== 'JSXExpressionContainer') return [];
  let expr = attr.value.expression;
  while (expr.type === 'TSAsExpression' || expr.type === 'TSSatisfiesExpression') expr = expr.expression;
  if (expr.type !== 'ObjectExpression') return [];
  const out = [];
  for (const prop of expr.properties) {
    if (prop.type !== 'Property') continue;
    const key = prop.key.type === 'Literal' ? String(prop.key.value) : prop.key.type === 'Identifier' ? prop.key.name : null;
    if (key !== null) out.push({ key, prop });
  }
  return out;
}

/** Textos literales de un valor (literal, plantilla o ramas de un condicional). */
export function literalTexts(node) {
  if (!node) return [];
  if (node.type === 'Literal') return typeof node.value === 'string' || typeof node.value === 'number' ? [String(node.value)] : [];
  if (node.type === 'TemplateLiteral') return node.quasis.map((q) => q.value.cooked ?? q.value.raw);
  if (node.type === 'ConditionalExpression') return [...literalTexts(node.consequent), ...literalTexts(node.alternate)];
  return [];
}

/** Recorta un texto largo para el mensaje. */
export const short = (text) => (text.length > 60 ? `${text.slice(0, 57)}…` : text);
