// Lee la API pública de un componente desde su código con la API de TypeScript:
// componentes exportados (con su JSDoc y @example), interfaces *Props (solo las
// props propias, con tipo, descripción y @default) y tipos exportados.
import fs from 'node:fs';
import ts from 'typescript';

const isExported = (node) => ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Export;

function jsDoc(node) {
  const docs = ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc);
  const doc = docs.at(-1);
  if (!doc) return { description: '', tags: [] };
  return {
    description: (ts.getTextOfJSDocComment(doc.comment) ?? '').trim(),
    tags: (doc.tags ?? []).map((t) => ({ name: t.tagName.text, text: (ts.getTextOfJSDocComment(t.comment) ?? '').trim() })),
  };
}

const oneLine = (text) => text.replace(/\s+/g, ' ').trim();

/**
 * @param {string} file ruta del .tsx
 * @returns {{
 *   components: { name: string, description: string, examples: string[] }[],
 *   props: { name: string, extends: string[], members: { name: string, type: string, optional: boolean, description: string, default?: string }[] }[],
 *   types: { name: string, text: string, description: string }[],
 * }}
 */
export function readApi(file) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const components = [];
  const props = [];
  const types = [];
  for (const node of source.statements) {
    if (!isExported(node)) continue;
    if (ts.isFunctionDeclaration(node) && node.name && /^[A-Z]/.test(node.name.text)) {
      const { description, tags } = jsDoc(node);
      components.push({
        name: node.name.text,
        description,
        examples: tags.filter((t) => t.name === 'example').map((t) => t.text),
      });
    } else if (ts.isInterfaceDeclaration(node) && node.name.text.endsWith('Props')) {
      const members = [];
      for (const m of node.members) {
        if (!ts.isPropertySignature(m) || !m.name) continue;
        const { description, tags } = jsDoc(m);
        const def = tags.find((t) => t.name === 'default');
        members.push({
          name: m.name.getText(source),
          type: m.type ? oneLine(m.type.getText(source)) : 'unknown',
          optional: Boolean(m.questionToken),
          description: oneLine(description),
          ...(def ? { default: def.text } : {}),
        });
      }
      const heritage = (node.heritageClauses ?? []).flatMap((h) => h.types.map((t) => oneLine(t.getText(source))));
      props.push({ name: node.name.text, extends: heritage, members });
    } else if (ts.isTypeAliasDeclaration(node)) {
      types.push({ name: node.name.text, text: oneLine(node.type.getText(source)), description: oneLine(jsDoc(node).description) });
    }
  }
  return { components, props, types };
}
