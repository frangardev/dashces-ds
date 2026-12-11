// Genera el .mdx de cada componente a partir de su .meta.ts.
// El MCP de Storybook lee el texto literal de los archivos, por eso toda la
// metadata se escribe como texto (no se importa en tiempo de render).
//
//   npm run docs:generate        escribe los .mdx
//   npm run docs:check           falla si algún .mdx está desactualizado (CI)
import fs from 'node:fs';
import path from 'node:path';
import { loadComponents } from './lib/components.mjs';

const check = process.argv.includes('--check');

// Escapa texto para MDX fuera de los fragmentos `código`.
function esc(text) {
  return String(text)
    .split(/(`[^`]*`)/g)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(/[{}<>]/g, (c) => ({ '{': '\\{', '}': '\\}', '<': '&lt;', '>': '&gt;' })[c])))
    .join('');
}
const cell = (t) => esc(t).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const list = (items) => items.map((i) => `- ${esc(i)}`).join('\n');
const table = (head, rows) =>
  [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n');

export function render(meta, storiesFile) {
  const s = [];
  s.push(
    `{/* GENERADO por scripts/generate-docs.mjs desde ${meta.name}.meta.ts. No se edita a mano: cambia la metadata y corre npm run docs:generate. */}`,
  );
  s.push(`import { Meta, Primary, Controls, Stories } from '@storybook/addon-docs/blocks';`);
  s.push(`import * as ComponentStories from './${storiesFile}';`);
  s.push('');
  s.push('<Meta of={ComponentStories} />');
  s.push('');
  s.push(`# ${meta.name}`);
  s.push('');
  s.push(`**Categoría:** ${meta.category} · **Estado:** ${meta.status}`);
  s.push('');
  s.push(esc(meta.summary));
  s.push('');
  s.push('<Primary />');
  s.push('');
  s.push('<Controls />');
  s.push('');
  s.push('## Cuándo usarlo', '', list(meta.whenToUse), '');
  s.push(
    '## Cuándo no usarlo',
    '',
    table(
      ['Situación', 'Usa en su lugar'],
      meta.whenNotToUse.map((w) => [w.situation, w.use]),
    ),
    '',
  );
  s.push(
    '## Anatomía',
    '',
    table(
      ['Parte', 'Qué hace'],
      meta.anatomy.map((a) => [a.part, a.description]),
    ),
    '',
  );
  s.push(
    '## Variantes',
    '',
    table(
      ['Variante', 'Cómo se ve', 'Cuándo elegirla'],
      meta.variants.map((v) => [`\`${v.name}\``, v.description, v.whenToChoose]),
    ),
    '',
  );
  s.push(
    '## Estados',
    '',
    table(
      ['Estado', 'Cómo se ve'],
      meta.states.map((v) => [v.name, v.description]),
    ),
    '',
  );
  s.push(
    '## Comportamiento',
    '',
    '### Mouse',
    '',
    list(meta.behavior.mouse),
    '',
    '### Teclado',
    '',
    table(
      ['Teclas', 'Acción'],
      meta.behavior.keyboard.map((k) => [k.keys, k.action]),
    ),
    '',
  );
  s.push('## Contenido', '', list(meta.content), '');
  const a = meta.accessibility;
  s.push(
    '## Accesibilidad',
    '',
    list([
      `Rol: ${a.role}`,
      `Nombre accesible: ${a.accessibleName}`,
      `Teclado: ${a.keyboard}`,
      `Anuncios: ${a.announcements}`,
      ...(a.notes ?? []),
    ]),
    '',
  );
  const c = meta.colorRules;
  s.push('## Reglas de color', '', list([`accent: ${c.accent}`, `danger: ${c.danger}`, ...(c.notes ?? [])]), '');
  s.push(
    '## Tokens',
    '',
    table(
      ['Token', 'Para qué'],
      meta.tokens.map((t) => [`\`${t.name}\``, t.description]),
    ),
    '',
  );
  s.push('## Composición', '', list(meta.composition), '');
  s.push(
    '## Sí y no',
    '',
    table(
      ['Sí', 'No'],
      meta.doAndDont.map((d) => [d.do, d.dont]),
    ),
    '',
  );
  s.push(
    '## Ejemplos',
    '',
    table(
      ['Story', 'Qué muestra'],
      meta.examples.map((e) => [`\`${e.storyId}\``, e.description]),
    ),
    '',
  );
  s.push('## Relacionados', '', list(meta.relatedComponents.map((r) => `\`${r}\``)), '');
  s.push('## Todas las stories', '', '<Stories />', '');
  return s.join('\n');
}

const stale = [];
let count = 0;
for (const { dir, folder, meta, problems } of await loadComponents()) {
  stale.push(...problems);
  if (!meta || problems.length) continue;
  const storiesFile = `${dir}.stories`;
  if (!fs.existsSync(path.join(folder, `${storiesFile}.tsx`))) stale.push(`${dir}: falta ${storiesFile}.tsx`);
  const out = render(meta, storiesFile);
  const target = path.join(folder, `${dir}.mdx`);
  const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
  if (current !== out) {
    if (check) stale.push(`${dir}: ${dir}.mdx está desactualizado`);
    else fs.writeFileSync(target, out);
  }
  count++;
}

if (stale.length) {
  console.error(`docs: ${stale.length} problema(s)\n${stale.map((s) => `  - ${s}`).join('\n')}\nCorre npm run docs:generate.`);
  process.exit(1);
}
console.log(`docs: ${count} componente(s) ${check ? 'al día' : 'generados'}.`);
