// Revisa que lo generado en ai/ cumpla el formato DESIGN.md (alpha) y el de las skills.
// Que esté al día lo revisa npm run ai:check en CI.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(import.meta.dirname, '../..');
const AI = path.join(ROOT, 'ai');
const SKILL_DIR = path.join(AI, 'skills/dashces');
const read = (p) => fs.readFileSync(path.join(AI, p), 'utf8');

/** Lee el subconjunto de YAML que escribe el generador: mapas anidados con sangría de 2 y escalares JSON. */
function parseYaml(text) {
  const root = {};
  const stack = [{ indent: -1, node: root }];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    const m = /^( *)("[^"]+"|[^:]+):(?: (.+))?$/.exec(line);
    if (!m) throw new Error(`Línea YAML inesperada: ${line}`);
    const indent = m[1].length;
    const key = m[2].startsWith('"') ? JSON.parse(m[2]) : m[2];
    while (stack.at(-1).indent >= indent) stack.pop();
    const parent = stack.at(-1).node;
    if (key in parent) throw new Error(`Llave duplicada: ${key}`);
    if (m[3] === undefined) {
      parent[key] = {};
      stack.push({ indent, node: parent[key] });
    } else parent[key] = JSON.parse(m[3]);
  }
  return root;
}

function frontMatter(md) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(md);
  if (!m) throw new Error('Sin front matter');
  return { data: m[1], body: md.slice(m[0].length) };
}

const leaves = (tree, prefix = '') =>
  Object.entries(tree).flatMap(([k, v]) => (v && typeof v === 'object' ? leaves(v, `${prefix}${k}.`) : [[`${prefix}${k}`, v]]));

describe('ai/DESIGN.md', () => {
  const md = read('DESIGN.md');
  const { data, body } = frontMatter(md);
  const tokens = parseYaml(data);

  it('solo usa las secciones de tokens del formato y define primary', () => {
    const allowed = ['version', 'name', 'description', 'omitted', 'colors', 'typography', 'rounded', 'spacing', 'motion', 'components'];
    expect(Object.keys(tokens).every((k) => allowed.includes(k))).toBe(true);
    expect(tokens.version).toBe('alpha');
    expect(tokens.colors.primary).toBeDefined();
  });

  it('colores, medidas, tipografía y movimiento con valores válidos', () => {
    for (const [name, v] of leaves(tokens.colors)) {
      if (String(v).startsWith('{')) continue;
      expect(v, name).toMatch(/^(#[0-9a-f]{3,8}|rgba?\(.+\)|oklch\(.+\))$/i);
    }
    for (const section of ['rounded', 'spacing']) {
      for (const [name, v] of leaves(tokens[section])) expect(String(v), `${section}.${name}`).toMatch(/^-?\d*\.?\d+(px|em|rem)?$/);
    }
    const typos = (tree) => Object.values(tree).flatMap((v) => ('fontFamily' in v ? [v] : typos(v)));
    for (const t of typos(tokens.typography)) {
      expect(typeof t.fontWeight).toBe('number');
      expect(typeof t.lineHeight).toBe('number');
      expect(t.fontSize).toMatch(/px$/);
      expect(t.letterSpacing).toMatch(/(px|em)$/);
    }
    for (const m of Object.values(tokens.motion)) {
      expect(m.duration).toMatch(/^\d+ms$/);
      expect(m.delay).toMatch(/^\d+ms$/);
    }
  });

  it('toda referencia {…} apunta a un token que existe', () => {
    const resolve = (ref) => ref.split('.').reduce((node, k) => (node && typeof node === 'object' ? node[k] : undefined), tokens);
    const refs = leaves(tokens).filter(([, v]) => typeof v === 'string' && /^\{.+\}$/.test(v));
    expect(refs.length).toBeGreaterThan(50);
    for (const [name, v] of refs) {
      const target = resolve(v.slice(1, -1));
      expect(target, `${name} → ${v}`).toBeDefined();
      // Fuera de components, la referencia debe llegar a un valor, no a un grupo.
      if (!name.startsWith('components.')) expect(typeof target, `${name} → ${v}`).not.toBe('object');
    }
  });

  it('secciones con los nombres y el orden del formato, sin repetir', () => {
    const order = [
      'Overview',
      'Colors',
      'Typography',
      'Layout',
      'Elevation & Depth',
      'Shapes',
      'Motion & Micro-interaction',
      'Voice & Content Strategy',
      'Components',
      "Do's and Don'ts",
    ];
    const headings = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    expect(headings).toEqual(order);
  });

  it('las referencias externas @… apuntan a archivos que existen', () => {
    const refs = [...body.matchAll(/`@([\w./-]+\.\w+)(?:#[\w-]+)?`/g)].map((m) => m[1]);
    expect(refs.length).toBeGreaterThan(30);
    for (const ref of refs) expect(fs.existsSync(path.join(AI, ref)), ref).toBe(true);
  });
});

describe('skill dashces', () => {
  const skill = fs.readFileSync(path.join(SKILL_DIR, 'SKILL.md'), 'utf8');

  it('front matter con name y description válidos', () => {
    const { data } = frontMatter(skill);
    const name = /^name: (.+)$/m.exec(data)?.[1];
    const description = /^description: (.+)$/m.exec(data)?.[1] ?? '';
    expect(name).toMatch(/^[a-z0-9-]{1,64}$/);
    expect(description.length).toBeGreaterThan(50);
    expect(description.length).toBeLessThanOrEqual(1024);
  });

  it('todos los enlaces relativos de la skill existen', () => {
    const files = [
      'SKILL.md',
      ...fs.readdirSync(path.join(SKILL_DIR, 'references'), { recursive: true }).map((f) => path.join('references', String(f))),
    ].filter((f) => f.endsWith('.md'));
    let count = 0;
    for (const f of files) {
      const text = fs.readFileSync(path.join(SKILL_DIR, f), 'utf8');
      for (const m of text.matchAll(/\]\(([^)#\s]+\.md)\)/g)) {
        count++;
        expect(fs.existsSync(path.join(SKILL_DIR, path.dirname(f), m[1])), `${f} → ${m[1]}`).toBe(true);
      }
    }
    expect(count).toBeGreaterThan(30);
  });

  it('una referencia por componente, con import y props', () => {
    const components = fs.readdirSync(path.join(ROOT, 'packages/ui/src/components'));
    for (const c of components) {
      const ref = fs.readFileSync(path.join(SKILL_DIR, 'references/components', `${c}.md`), 'utf8');
      expect(ref).toContain(`from '@dashces/ui'`);
      expect(ref).toContain(`### ${c}Props`);
    }
  });
});
