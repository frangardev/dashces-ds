// Pipeline de tokens: DTCG 2025.10 → CSS por tema, @theme de Tailwind v4 y TS.
//
// Style Dictionary 5 lee y resuelve las referencias (entiende los colores con
// colorSpace/components y las dimensiones { value, unit }). El formato de salida
// es propio porque necesitamos tres cosas que SD no hace solo: un bloque por tema
// bajo [data-theme], componentes que apuntan a var() de semánticos y el mapeo a
// los namespaces de Tailwind.
//
// Se corre desde packages/tokens (npm run build -w @dashces/tokens).
import fs from 'node:fs';
import path from 'node:path';
import StyleDictionary from 'style-dictionary';

const PKG = process.cwd();
const SRC = path.join(PKG, 'src');
const DIST = path.join(PKG, 'dist');
export const DEFAULT_THEME = 'dashces-dark';
const PREFIX = 'ds';

const themes = fs
  .readdirSync(path.join(SRC, 'themes'), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort((a, b) => (a === DEFAULT_THEME ? -1 : b === DEFAULT_THEME ? 1 : a.localeCompare(b)));

if (!themes.includes(DEFAULT_THEME)) throw new Error(`Falta el tema por defecto ${DEFAULT_THEME}`);

// ---------- valores ----------
const FONT_KEYWORDS = new Set([
  'serif',
  'sans-serif',
  'monospace',
  'system-ui',
  'ui-sans-serif',
  'ui-serif',
  'ui-monospace',
  'cursive',
  'fantasy',
]);
const round = (n, d = 4) => Math.round(n * 10 ** d) / 10 ** d;

function fmtColor(v) {
  if (typeof v === 'string') return v;
  if (v.colorSpace !== 'srgb') throw new Error(`Espacio de color no soportado: ${v.colorSpace}`);
  const alpha = v.alpha ?? 1;
  if (alpha === 1 && v.hex) return v.hex.toLowerCase();
  const [r, g, b] = v.components.map((c) => Math.round(c * 255));
  return `rgb(${r} ${g} ${b} / ${round(alpha)})`;
}
const fmtDim = (v) => (typeof v === 'object' ? `${v.value === 0 ? 0 : v.value}${v.value === 0 ? '' : v.unit}` : String(v));
const fmtFamily = (v) => (Array.isArray(v) ? v : [v]).map((f) => (FONT_KEYWORDS.has(f) ? f : `"${f}"`)).join(', ');

function fmt(type, v) {
  switch (type) {
    case 'color':
      return fmtColor(v);
    case 'dimension':
      return fmtDim(v);
    case 'duration':
      return typeof v === 'object' ? `${v.value}${v.unit}` : String(v);
    case 'cubicBezier':
      return `cubic-bezier(${v.join(', ')})`;
    case 'fontFamily':
      return fmtFamily(v);
    case 'shadow': {
      const list = Array.isArray(v) ? v : [v];
      return list
        .map(
          (s) =>
            `${s.inset ? 'inset ' : ''}${fmtDim(s.offsetX)} ${fmtDim(s.offsetY)} ${fmtDim(s.blur)} ${fmtDim(s.spread)} ${fmtColor(s.color)}`,
        )
        .join(', ');
    }
    default:
      return String(v);
  }
}

// Partes en que se expande una tipografía compuesta.
const TYPO_PARTS = [
  ['fontFamily', 'font-family', 'fontFamily'],
  ['fontSize', 'font-size', 'dimension'],
  ['fontWeight', 'font-weight', 'fontWeight'],
  ['lineHeight', 'line-height', 'number'],
  ['letterSpacing', 'letter-spacing', 'dimension'],
];

const varName = (p) => `--${PREFIX}-${p.join('-')}`;
const isRef = (v) => typeof v === 'string' && /^\{[^{}]+\}$/.test(v);
const refPath = (v) => v.slice(1, -1).split('.');

// ---------- lectura con Style Dictionary ----------
async function loadTheme(theme) {
  const sd = new StyleDictionary({
    source: [`${SRC}/primitives/**/*.json`, `${SRC}/components/**/*.json`, `${SRC}/themes/${theme}/**/*.json`],
    usesDtcg: true,
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: { raw: { transforms: [] } },
  });
  const tokens = await sd.getPlatformTokens('raw');
  return tokens.allTokens.filter((t) => t.path[0] !== 'primitive');
}

// Cada token → lista de variables CSS { name, value, type, path }.
function expand(t, layer) {
  const out = [];
  const original = t.original.$value;
  // Los tokens de componente que apuntan a un semántico se emiten como var():
  // así un tema que solo cambia semánticos cambia también los componentes.
  const pointer = layer === 'component' && isRef(original) && refPath(original)[0] !== 'primitive' ? refPath(original) : null;
  if (t.$type === 'typography') {
    for (const [key, suffix, type] of TYPO_PARTS) {
      if (t.$value[key] === undefined) continue;
      out.push({
        name: varName([...t.path, suffix]),
        value: pointer ? `var(${varName([...pointer, suffix])})` : fmt(type, t.$value[key]),
        type,
        part: suffix,
        path: t.path,
      });
    }
    return out;
  }
  out.push({ name: varName(t.path), value: pointer ? `var(${varName(pointer)})` : fmt(t.$type, t.$value), type: t.$type, path: t.path });
  return out;
}

const COMPONENT_ROOTS = new Set(
  fs
    .readdirSync(path.join(SRC, 'components'))
    .flatMap((f) => Object.keys(JSON.parse(fs.readFileSync(path.join(SRC, 'components', f), 'utf8')))),
);
const layerOf = (t) => (COMPONENT_ROOTS.has(t.path[0]) ? 'component' : 'semantic');

// ---------- mapeo a Tailwind ----------
// Devuelve el nombre de la variable de @theme para una variable de tokens, o null.
function twName(v) {
  const p = v.path;
  const name = (drop) => p.filter((s, i) => !(i === 0 && s === drop)).join('-');
  switch (v.type) {
    case 'color':
      return `--color-${name('color')}`;
    case 'shadow':
      return `--shadow-${name('shadow')}`;
    case 'cubicBezier':
      return `--ease-${name('easing')}`;
    case 'fontFamily':
      if (v.part) return null;
      return `--font-${name('font').replace(/^family-/, '')}`;
    case 'dimension': {
      if (v.part) return null;
      if (p[0] === 'radius') return `--radius-${p.slice(1).join('-')}`;
      if (p.includes('radius') || p.at(-1)?.startsWith('radius-')) return `--radius-${p.join('-')}`;
      if (p[0] === 'border') return null;
      return `--spacing-${p.filter((s, i) => !(i === 0 && (s === 'space' || s === 'size'))).join('-')}`;
    }
    default:
      return null;
  }
}

function twTypography(vars) {
  const lines = [];
  const groups = new Map();
  for (const v of vars)
    if (v.part) {
      const key = v.path.filter((s, i) => !(i === 0 && s === 'typography')).join('-');
      if (!groups.has(key)) groups.set(key, {});
      groups.get(key)[v.part] = v.name;
    }
  for (const [key, g] of groups) {
    lines.push(`  --text-${key}: var(${g['font-size']});`);
    if (g['line-height']) lines.push(`  --text-${key}--line-height: var(${g['line-height']});`);
    if (g['letter-spacing']) lines.push(`  --text-${key}--letter-spacing: var(${g['letter-spacing']});`);
    if (g['font-weight']) lines.push(`  --text-${key}--font-weight: var(${g['font-weight']});`);
  }
  return lines;
}

// ---------- salida ----------
const HEADER = '/* Generado por scripts/build-tokens.mjs desde packages/tokens/src. No editar a mano. */\n';

const byTheme = {};
for (const theme of themes) {
  const toks = await loadTheme(theme);
  byTheme[theme] = { tokens: toks, vars: toks.flatMap((t) => expand(t, layerOf(t)).map((v) => ({ ...v, token: t, layer: layerOf(t) }))) };
}

// Todos los temas deben definir exactamente las mismas variables.
const baseNames = new Set(byTheme[DEFAULT_THEME].vars.map((v) => v.name));
for (const theme of themes.slice(1)) {
  const names = new Set(byTheme[theme].vars.map((v) => v.name));
  const missing = [...baseNames].filter((n) => !names.has(n));
  const extra = [...names].filter((n) => !baseNames.has(n));
  if (missing.length || extra.length)
    throw new Error(`El tema ${theme} no coincide con ${DEFAULT_THEME}. Faltan: ${missing.join(', ')}. Sobran: ${extra.join(', ')}`);
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'themes'), { recursive: true });

const themeBlock = (theme) => {
  const selector = theme === DEFAULT_THEME ? `:root,\n[data-theme="${theme}"]` : `[data-theme="${theme}"]`;
  const body = byTheme[theme].vars.map((v) => `  ${v.name}: ${v.value};`).join('\n');
  return `${selector} {\n  color-scheme: ${theme.includes('light') ? 'light' : 'dark'};\n${body}\n}\n`;
};
const themeCss = {};
for (const theme of themes) {
  themeCss[theme] = themeBlock(theme);
  fs.writeFileSync(path.join(DIST, 'themes', `${theme}.css`), HEADER + themeCss[theme]);
}

// theme.css: variables de todos los temas + @theme inline de Tailwind.
// Se vacían los namespaces visuales de Tailwind para que solo existan utilidades de tokens.
const RESET = [
  '--color-*',
  '--spacing-*',
  '--radius-*',
  '--text-*',
  '--font-*',
  '--font-weight-*',
  '--tracking-*',
  '--leading-*',
  '--shadow-*',
  '--inset-shadow-*',
  '--drop-shadow-*',
  '--text-shadow-*',
  '--ease-*',
  '--animate-*',
  '--blur-*',
];
const baseVars = byTheme[DEFAULT_THEME].vars;
const tw = [];
const seen = new Map();
for (const v of baseVars) {
  const n = twName(v);
  if (!n) continue;
  if (seen.has(n)) throw new Error(`Choque en @theme: ${n} (${seen.get(n)} y ${v.name})`);
  seen.set(n, v.name);
  tw.push(`  ${n}: var(${v.name});`);
}
const fontBase = baseVars.find((v) => v.type === 'fontFamily' && !v.part && v.path.join('.') === 'font.family.base');
if (fontBase) tw.push(`  --font-sans: var(${fontBase.name});`, `  --default-font-family: var(${fontBase.name});`);
tw.push(...twTypography(baseVars));
// Animaciones: la geometría del movimiento es del sistema; la duración es token.
const spin = baseVars.find((v) => v.path.join('.') === 'duration.spin');
if (spin) tw.push(`  --animate-spin: spin var(${spin.name}) linear infinite;`, '  @keyframes spin { to { transform: rotate(360deg); } }');

const themeCssFile = [
  HEADER,
  ...themes.map((t) => themeCss[t]),
  '@theme inline {',
  ...RESET.map((r) => `  ${r}: initial;`),
  ...tw,
  '}\n',
].join('\n');
fs.writeFileSync(path.join(DIST, 'theme.css'), themeCssFile);

// tokens.js / tokens.d.ts
const tsData = {};
for (const theme of themes) {
  tsData[theme] = {};
  for (const t of byTheme[theme].tokens) {
    const vars = byTheme[theme].vars.filter((v) => v.token === t);
    tsData[theme][t.path.join('.')] = {
      type: t.$type ?? 'string',
      layer: layerOf(t),
      value:
        t.$type === 'typography'
          ? Object.fromEntries(vars.map((v) => [v.part, byTheme[theme].vars.find((x) => x === v).value]))
          : vars[0].value,
      cssVar: t.$type === 'typography' ? Object.fromEntries(vars.map((v) => [v.part, v.name])) : vars[0].name,
      ...(t.$description ? { description: t.$description } : {}),
      ...(isRef(t.original.$value) ? { ref: t.original.$value.slice(1, -1) } : {}),
    };
  }
}
// En el JS, los valores son los resueltos (no var()) para poder mostrarlos y probarlos.
for (const theme of themes)
  for (const [k, entry] of Object.entries(tsData[theme])) {
    const t = byTheme[theme].tokens.find((x) => x.path.join('.') === k);
    if (t.$type === 'typography')
      entry.value = Object.fromEntries(
        TYPO_PARTS.filter(([key]) => t.$value[key] !== undefined).map(([key, suffix, type]) => [suffix, fmt(type, t.$value[key])]),
      );
    else entry.value = fmt(t.$type, t.$value);
  }
const names = Object.keys(tsData[DEFAULT_THEME]);
fs.writeFileSync(
  path.join(DIST, 'tokens.js'),
  `${HEADER.replace('/*', '//').replace(' */', '')}export const themes = ${JSON.stringify(themes)};\nexport const defaultTheme = ${JSON.stringify(DEFAULT_THEME)};\nexport const tokens = ${JSON.stringify(tsData, null, 2)};\n`,
);
fs.writeFileSync(
  path.join(DIST, 'tokens.d.ts'),
  `${HEADER}
/** Temas disponibles; se aplican con data-theme en la raíz. */
export type ThemeName = ${themes.map((t) => JSON.stringify(t)).join(' | ')};
/** Nombre (ruta con puntos) de cada token semántico o de componente. */
export type TokenName =\n${names.map((n) => `  | ${JSON.stringify(n)}`).join('\n')};
export type TokenLayer = 'semantic' | 'component';
export interface TokenEntry {
  /** Tipo DTCG ($type). */
  type: string;
  layer: TokenLayer;
  /** Valor resuelto en CSS. En tipografías, un objeto por parte (font-size, line-height…). */
  value: string | Record<string, string>;
  /** Variable CSS que lo expone. En tipografías, una por parte. */
  cssVar: string | Record<string, string>;
  description?: string;
  /** Token al que apunta, si es un alias. */
  ref?: string;
}
export declare const themes: ThemeName[];
export declare const defaultTheme: ThemeName;
export declare const tokens: Record<ThemeName, Record<TokenName, TokenEntry>>;
`,
);

// runtime.js: lo poco que los componentes leen desde JS (geometría de SVG que no
// puede ir en clases). Solo tokens de componente numéricos, de dimensión o de
// texto; cada uno con su variable CSS (el valor vivo del tema) y el valor del
// tema por defecto como respaldo (SSR, pruebas sin CSS).
const RUNTIME_TYPES = new Set(['number', 'dimension', 'string']);
const runtime = Object.fromEntries(
  Object.entries(tsData[DEFAULT_THEME])
    .filter(([, e]) => e.layer === 'component' && RUNTIME_TYPES.has(e.type))
    .map(([k, e]) => [k, { cssVar: e.cssVar, value: e.value }]),
);
fs.writeFileSync(
  path.join(DIST, 'runtime.js'),
  `${HEADER.replace('/*', '//').replace(' */', '')}export const runtimeTokens = ${JSON.stringify(runtime, null, 2)};\n`,
);
fs.writeFileSync(
  path.join(DIST, 'runtime.d.ts'),
  `${HEADER}
/** Tokens de componente que se leen desde JS: número, dimensión o texto. */
export type RuntimeTokenName =\n${Object.keys(runtime)
    .map((n) => `  | ${JSON.stringify(n)}`)
    .join('\n')};
export interface RuntimeToken {
  /** Variable CSS que lo expone; su valor vivo depende del tema activo. */
  cssVar: string;
  /** Valor en el tema por defecto (${DEFAULT_THEME}), para cuando la variable no está disponible. */
  value: string;
}
export declare const runtimeTokens: Record<RuntimeTokenName, RuntimeToken>;
`,
);

console.log(
  `Tokens: ${themes.length} tema(s), ${baseVars.length} variables, ${tw.length} entradas de @theme → ${path.relative(process.cwd(), DIST)}`,
);
