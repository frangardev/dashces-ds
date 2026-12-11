// Lint de la arquitectura de tokens:
// 1. Los tokens de componente solo apuntan a semánticos (o a otros de componente), nunca a primitivos.
// 2. Los semánticos de un tema solo apuntan a primitivos o a otros semánticos.
// 3. Los nombres de semánticos y de componente describen función, no apariencia.
// 4. Todos los temas definen exactamente los mismos semánticos.
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(import.meta.dirname, '../packages/tokens/src');
const APPEARANCE = /\b(?:amber|coral|gray|grey|neutral|black|white|red|green|blue|yellow|orange|purple|pink|dark|light|\d{3})\b/i;
const errors = [];

const readDir = (dir) =>
  fs
    .readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith('.json'))
    .map((f) => path.join(dir, f));
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

function* leaves(obj, p = []) {
  if (obj && typeof obj === 'object' && '$value' in obj) {
    yield [p, obj.$value];
    return;
  }
  for (const [k, v] of Object.entries(obj ?? {})) if (!k.startsWith('$') && v && typeof v === 'object') yield* leaves(v, [...p, k]);
}
function* refs(value) {
  if (typeof value === 'string') {
    for (const m of value.matchAll(/\{([^{}]+)\}/g)) yield m[1];
  } else if (value && typeof value === 'object') for (const v of Object.values(value)) yield* refs(v);
}
const rel = (f) => path.relative(process.cwd(), f);

for (const file of readDir(path.join(SRC, 'components'))) {
  for (const [p, value] of leaves(load(file))) {
    for (const r of refs(value))
      if (r.startsWith('primitive.')) errors.push(`${rel(file)}: ${p.join('.')} apunta al primitivo {${r}}; usa un semántico.`);
    if (p.some((s) => APPEARANCE.test(s))) errors.push(`${rel(file)}: ${p.join('.')} tiene nombre de apariencia.`);
  }
}

const themesDir = path.join(SRC, 'themes');
const themeNames = {};
for (const theme of fs.readdirSync(themesDir)) {
  const names = new Set();
  for (const file of readDir(path.join(themesDir, theme))) {
    for (const [p, value] of leaves(load(file))) {
      names.add(p.join('.'));
      if (p[0] === 'primitive') errors.push(`${rel(file)}: los temas no definen primitivos (${p.join('.')}).`);
      if (p.some((s) => APPEARANCE.test(s))) errors.push(`${rel(file)}: ${p.join('.')} tiene nombre de apariencia; nombra la función.`);
      for (const r of refs(value)) {
        const root = r.split('.')[0];
        if (fs.readdirSync(path.join(SRC, 'components')).some((f) => Object.keys(load(path.join(SRC, 'components', f))).includes(root))) {
          errors.push(`${rel(file)}: ${p.join('.')} apunta al token de componente {${r}}.`);
        }
      }
    }
  }
  themeNames[theme] = names;
}
const [first, ...rest] = Object.keys(themeNames);
for (const t of rest) {
  const a = themeNames[first],
    b = themeNames[t];
  for (const n of a) if (!b.has(n)) errors.push(`El tema ${t} no define ${n}.`);
  for (const n of b) if (!a.has(n)) errors.push(`El tema ${t} define ${n}, que no existe en ${first}.`);
}

if (errors.length) {
  console.error(`lint-tokens: ${errors.length} error(es)\n` + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log('lint-tokens: capas y nombres correctos.');
