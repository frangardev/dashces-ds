// Genera el .mdx de cada componente a partir de su .meta.ts.
// El MCP de Storybook lee el texto literal de los archivos, por eso toda la
// metadata se escribe como texto (no se importa en tiempo de render).
//
//   npm run docs:generate        escribe los .mdx
//   npm run docs:check           falla si algún .mdx está desactualizado (CI)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const COMPONENTS = path.join(ROOT, 'packages/ui/src/components');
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

const folders = fs.readdirSync(COMPONENTS, { withFileTypes: true }).filter((d) => d.isDirectory());
const stale = [];
let count = 0;
for (const dir of folders) {
  const folder = path.join(COMPONENTS, dir.name);
  const metaFile = path.join(folder, `${dir.name}.meta.ts`);
  if (!fs.existsSync(metaFile)) {
    stale.push(`${dir.name}: falta ${dir.name}.meta.ts`);
    continue;
  }
  const mod = await import(pathToFileURL(metaFile).href);
  const metas = Object.values(mod).filter((v) => v && typeof v === 'object' && 'whenToUse' in v);
  if (metas.length !== 1) {
    stale.push(`${dir.name}: el .meta.ts debe exportar una sola metadata`);
    continue;
  }
  const meta = metas[0];
  const storiesFile = `${dir.name}.stories`;
  if (!fs.existsSync(path.join(folder, `${storiesFile}.tsx`))) stale.push(`${dir.name}: falta ${storiesFile}.tsx`);
  const out = render(meta, storiesFile);
  const target = path.join(folder, `${dir.name}.mdx`);
  const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
  if (current !== out) {
    if (check) stale.push(`${dir.name}: ${dir.name}.mdx está desactualizado`);
    else fs.writeFileSync(target, out);
  }
  count++;
}

if (stale.length) {
  console.error(`docs: ${stale.length} problema(s)\n${stale.map((s) => `  - ${s}`).join('\n')}\nCorre npm run docs:generate.`);
  process.exit(1);
}
console.log(`docs: ${count} componente(s) ${check ? 'al día' : 'generados'}.`);
