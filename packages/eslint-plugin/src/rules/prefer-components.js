// Elementos HTML que el sistema ya resuelve con un componente accesible y tematizado.

/** Componente que reemplaza a cada elemento. Para `input` depende de `type`. */
const REPLACEMENTS = {
  button: '`Button` (o `IconButton` si solo lleva ícono)',
  table: '`RecordTable`',
  select: '`Select`',
  textarea: '`Textarea`',
  dialog: '`Drawer` (panel lateral) o `Toast` (aviso)',
  progress: '`ProgressBar`',
};
const INPUT_REPLACEMENTS = {
  checkbox: '`Checkbox` (o `TaskCheck` para completar tareas)',
  search: '`SearchInput`',
  radio: '`SegmentedControl` o `FilterTabs`',
};
// Tipos sin equivalente visual en el sistema.
const INPUT_ALLOWED = new Set(['hidden', 'file', 'range', 'color', 'submit', 'reset', 'image']);
const TEXT_LIKE = '`Input`';

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Pide componentes del sistema en lugar de elementos sueltos (`<button>`, `<table>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<progress>`).',
      recommended: true,
    },
    schema: [
      {
        type: 'object',
        properties: {
          allow: { type: 'array', items: { type: 'string' }, description: 'Elementos permitidos ("button", "table", "input:checkbox"…).' },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      element: '<{{element}}> suelto. Usa {{replacement}} de @dashces/ui: ya trae estilos del tema, estados y accesibilidad.',
    },
  },
  create(context) {
    const allow = new Set(context.options[0]?.allow ?? []);
    return {
      JSXOpeningElement(node) {
        if (node.name.type !== 'JSXIdentifier') return;
        const element = node.name.name;
        if (allow.has(element)) return;
        let replacement = REPLACEMENTS[element];
        let label = element;
        if (element === 'input') {
          const typeAttr = node.attributes.find(
            (a) => a.type === 'JSXAttribute' && a.name.type === 'JSXIdentifier' && a.name.name === 'type',
          );
          const value = typeAttr?.value;
          // Sin type literal se trata como texto; con type dinámico no se puede saber.
          if (value && value.type !== 'Literal') return;
          const type = value ? String(value.value) : 'text';
          if (INPUT_ALLOWED.has(type) || allow.has(`input:${type}`)) return;
          replacement = INPUT_REPLACEMENTS[type] ?? TEXT_LIKE;
          label = `input type="${type}"`;
        }
        if (replacement) context.report({ node, messageId: 'element', data: { element: label, replacement } });
      },
    };
  },
};
