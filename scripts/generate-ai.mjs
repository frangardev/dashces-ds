// Genera la capa para la IA a partir de los tokens, la metadata y el código:
//
//   ai/DESIGN.md                         formato abierto DESIGN.md (Google Labs, alpha):
//                                        tokens en el front matter YAML + guía en secciones
//   ai/skills/dashces/SKILL.md           skill de uso del sistema
//   ai/skills/dashces/references/…       una referencia por componente (metadata + props),
//                                        tokens, patrones, temas y reglas de lint
//
//   npm run ai:generate     escribe los archivos
//   npm run ai:check        falla si alguno está desactualizado (CI)
//
// Nada se edita a mano: cambia los tokens, la metadata (.meta.ts), el JSDoc de los
// componentes o este script, y vuelve a generar.
import fs from 'node:fs';
import path from 'node:path';
import { defaultTheme, themes, tokens } from '@dashces/tokens';
import { loadComponents, ROOT } from './lib/components.mjs';
import { readApi } from './lib/api.mjs';
import { packages, STORYBOOK_URL } from './config.mjs';
import lintPlugin from '../packages/eslint-plugin/src/index.js';

const check = process.argv.includes('--check');
const AI = path.join(ROOT, 'ai');
const SKILL = 'skills/dashces';
const HEADER =
  '<!-- GENERADO por scripts/generate-ai.mjs. No se edita a mano: cambia tokens, metadata o JSDoc y corre npm run ai:generate. -->';

// ---------------------------------------------------------------------------
// Datos
// ---------------------------------------------------------------------------

const base = tokens[defaultTheme];
const semantic = Object.entries(base).filter(([, t]) => t.layer === 'semantic');
const byGroup = (group) => semantic.filter(([name]) => name.startsWith(`${group}.`));
const leaf = (name, group) => name.slice(group.length + 1);
const valueIn = (theme, name) => tokens[theme][name].value;

// Utilidades de Tailwind: el bloque @theme de theme.css dice qué variable del tema
// apunta a cada token (--color-text → var(--ds-color-text)).
const themeCss = fs.readFileSync(path.join(ROOT, 'packages/tokens/dist/theme.css'), 'utf8');
const themeBlock = themeCss.slice(themeCss.indexOf('@theme inline'));
const twVars = new Map();
for (const m of themeBlock.matchAll(/^\s*(--[\w-]+):\s*var\((--ds-[\w-]+)\);/gm)) {
  if (!twVars.has(m[2])) twVars.set(m[2], []);
  twVars.get(m[2]).push(m[1]);
}

/** Clases de Tailwind que usan un token. */
function utilities(token) {
  const cssVar = typeof token.cssVar === 'string' ? token.cssVar : token.cssVar['font-size'];
  const out = [];
  for (const v of twVars.get(cssVar) ?? []) {
    if (v.includes('--', 2)) continue; // subvariables de tipografía (--text-x--line-height)
    const [, ns, name] = /^--(color|spacing|radius|text|font|ease|shadow)-(.+)$/.exec(v) ?? [];
    if (ns === 'color') out.push(`bg-${name}`, `text-${name}`, `border-${name}`);
    else if (ns === 'spacing') out.push(`p-${name}`, `gap-${name}`, `w-${name}`, `h-${name}`);
    else if (ns === 'radius') out.push(`rounded-${name}`);
    else if (ns === 'text') out.push(`text-${name}`);
    else if (ns === 'font') out.push(`font-${name}`);
    else if (ns === 'ease') out.push(`ease-${name}`);
    else if (ns === 'shadow') out.push(`shadow-${name}`);
  }
  if (!out.length) {
    // Sin clase propia: se usa la variable.
    if (token.type === 'duration') out.push(`duration-(${cssVar})`);
    else if (cssVar.includes('opacity')) out.push(`opacity-(${cssVar})`);
    else if (cssVar.includes('border-width')) out.push(`border-(length:${cssVar})`);
    else if (token.type === 'cubicBezier') out.push(`ease-(${cssVar})`);
    else out.push(`var(${cssVar})`);
  }
  return [...new Set(out)];
}

const firstFamily = (stack) => stack.split(',')[0].trim().replace(/^"|"$/g, '');
const withUnit = (v) => (/^-?\d*\.?\d+$/.test(String(v)) && Number(v) !== 0 ? `${v}px` : String(v) === '0' ? '0px' : String(v));
const typo = (v) => ({
  fontFamily: firstFamily(v['font-family']),
  fontSize: v['font-size'],
  fontWeight: Number(v['font-weight']),
  lineHeight: Number(v['line-height']),
  letterSpacing: withUnit(v['letter-spacing']),
});

// ---------------------------------------------------------------------------
// YAML mínimo (solo mapas, textos y números; los textos van entre comillas dobles)
// ---------------------------------------------------------------------------

function yaml(value, indent = 0) {
  const pad = ' '.repeat(indent);
  return Object.entries(value)
    .map(([k, v]) => {
      const key = /^[\w-]+$/.test(k) && !/^\d/.test(k) ? k : JSON.stringify(k);
      if (v && typeof v === 'object') return `${pad}${key}:\n${yaml(v, indent + 2)}`;
      return `${pad}${key}: ${typeof v === 'number' ? v : JSON.stringify(v)}`;
    })
    .join('\n');
}

/** Si un grupo vale lo mismo en todos los temas va plano; si no, un subgrupo por tema. */
function perTheme(build) {
  const values = Object.fromEntries(themes.map((t) => [t, build(t)]));
  const same = themes.every((t) => JSON.stringify(values[t]) === JSON.stringify(values[defaultTheme]));
  return { grouped: !same, tree: same ? values[defaultTheme] : values };
}

const colors = perTheme((theme) => Object.fromEntries(byGroup('color').map(([n]) => [leaf(n, 'color'), valueIn(theme, n)])));
const typography = perTheme((theme) =>
  Object.fromEntries(byGroup('typography').map(([n]) => [leaf(n, 'typography'), typo(valueIn(theme, n))])),
);
// DESIGN.md exige unidad en toda medida: un 0 suelto se escribe 0px.
const dimensionIn = (theme, name) => {
  const value = valueIn(theme, name);
  return /^-?\d*\.?\d+$/.test(String(value)) ? `${value}px` : value;
};
const rounded = perTheme((theme) => Object.fromEntries(byGroup('radius').map(([n]) => [leaf(n, 'radius'), dimensionIn(theme, n)])));
const spacing = perTheme((theme) => ({
  ...Object.fromEntries(byGroup('space').map(([n]) => [leaf(n, 'space'), dimensionIn(theme, n)])),
  size: Object.fromEntries(byGroup('size').map(([n]) => [leaf(n, 'size'), dimensionIn(theme, n)])),
}));

// Movimiento por propósito, a partir de las duraciones y curvas del tema.
const motion = {
  'state-change': { duration: base['duration.fast'].value, delay: '0ms', timingFunction: base['easing.standard'].value },
  'element-enter': { duration: base['duration.base'].value, delay: '0ms', timingFunction: base['easing.standard'].value },
  'surface-enter': { duration: base['duration.slow'].value, delay: '0ms', timingFunction: base['easing.emphasized'].value },
  spin: { duration: base['duration.spin'].value, delay: '0ms', timingFunction: 'linear' },
};

/** Referencia DESIGN.md a un token semántico (`color.text` → `{colors.dashces-dark.text}`). */
function refTo(semanticName) {
  const [group, ...rest] = semanticName.split('.');
  const key = rest.join('.');
  const section = { color: ['colors', colors], typography: ['typography', typography], radius: ['rounded', rounded] }[group];
  if (section) return `{${section[0]}.${section[1].grouped ? `${defaultTheme}.` : ''}${key}}`;
  if (group === 'space') return `{spacing.${spacing.grouped ? `${defaultTheme}.` : ''}${key}}`;
  if (group === 'size') return `{spacing.${spacing.grouped ? `${defaultTheme}.` : ''}size.${key}}`;
  return null;
}

// Tokens de componente con las propiedades que define el formato.
const PROPERTY = {
  background: 'backgroundColor',
  text: 'textColor',
  radius: 'rounded',
  typography: 'typography',
  height: 'height',
  width: 'width',
  size: 'size',
  padding: 'padding',
  'padding-x': 'padding',
};
const typographyByValue = new Map(byGroup('typography').map(([n, t]) => [JSON.stringify(t.value), n]));
const componentTokens = {};
for (const [name, t] of Object.entries(base)) {
  if (t.layer !== 'component') continue;
  const parts = name.split('.');
  const at = parts.findIndex((p, i) => i > 0 && PROPERTY[p]);
  if (at === -1) continue;
  const key = [...parts.slice(0, at), ...parts.slice(at + 1)].join('-');
  const prop = PROPERTY[parts[at]];
  const ref = t.ref ?? (t.type === 'typography' ? typographyByValue.get(JSON.stringify(t.value)) : undefined);
  const value = (ref && refTo(ref)) ?? (typeof t.value === 'string' ? t.value : null);
  if (value === null) continue;
  componentTokens[key] ??= {};
  componentTokens[key][prop] ??= value;
}

// ---------------------------------------------------------------------------
// Componentes
// ---------------------------------------------------------------------------

const components = [];
for (const c of await loadComponents()) {
  if (!c.meta) throw new Error(c.problems.join('\n'));
  components.push({ ...c, api: readApi(path.join(c.folder, `${c.dir}.tsx`)) });
}
const CATEGORY_ORDER = ['estructura', 'base', 'compuesto', 'gráfica'];
components.sort((a, b) => CATEGORY_ORDER.indexOf(a.meta.category) - CATEGORY_ORDER.indexOf(b.meta.category) || a.dir.localeCompare(b.dir));
const ref = (dir) => `references/components/${dir}.md`;

// ---------------------------------------------------------------------------
// Markdown
// ---------------------------------------------------------------------------

const cell = (t) => String(t).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const table = (head, rows) =>
  [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n');
const list = (items) => items.map((i) => `- ${i}`).join('\n');
const code = (t) => `\`${t}\``;
const themeValues = (name) => themes.map((t) => code(typeof tokens[t][name].value === 'object' ? '…' : tokens[t][name].value)).join(' / ');
const themeHeader = themes.join(' / ');

// Reglas que valen en cualquier tema (CLAUDE.md, dirección visual, reglas 2 a 5).
const RULES = [
  '**`accent` es escaso.** Solo para lo más importante y puntual de una vista: la barra de progreso, el insight clave de una gráfica, una señal de compra. Máximo un uso por widget. Nunca decorativo, nunca en estados normales ni en botones.',
  '**`danger` solo marca lo vencido o negativo**: tareas vencidas, montos negativos. Nunca para decorar ni para acciones destructivas por defecto.',
  '**Todo lo demás es escala de grises.** La jerarquía se hace con tamaño, peso y contraste (`text`, `text-muted`, `text-faint`), no con color.',
  '**Las gráficas distinguen categorías con texturas, no con colores** (líneas, cuadrícula, puntos), y deben verse claramente. Máximo 7 categorías.',
  '**Solo tokens.** Nada de hex, `rgb()`, px sueltos, nombres de fuente, valores arbitrarios de Tailwind (`p-[13px]`) ni colores de la paleta de Tailwind (`bg-gray-800`): no existen en el tema.',
  '**Componentes antes que elementos sueltos.** `Button` en vez de `<button>`, `RecordTable` en vez de `<table>`, `Input`/`Select`/`Textarea` en vez de controles nativos.',
];

const SETUP = `\`\`\`sh
npm install ${packages.ui} ${packages.tokens} lucide-react
npm install -D ${packages.eslintPlugin}
\`\`\`

\`\`\`css
/* app/globals.css (Next.js + Tailwind v4) */
@import "tailwindcss";
@import "${packages.tokens}/theme.css";
@source "../node_modules/${packages.ui}";
\`\`\`

\`\`\`html
<html lang="es-MX" data-theme="${defaultTheme}">
\`\`\`

La app carga la fuente del tema (${themes.map((t) => `${code(t)}: ${firstFamily(tokens[t]['font.family.base'].value)}`).join(', ')}) con \`next/font\` o \`@font-face\`, con el mismo nombre de familia. Sin \`data-theme\`, se aplica ${code(defaultTheme)}.

\`\`\`js
// eslint.config.js
import dashces from '${packages.eslintPlugin}';
export default [dashces.configs.recommended];
\`\`\`${STORYBOOK_URL ? `\n\nStorybook público, con cada componente, sus stories y su documentación: ${STORYBOOK_URL}` : ''}`;

/** Id de una story; enlazado al Storybook público cuando existe. */
const storyLink = (id) => (STORYBOOK_URL ? `[${code(id)}](${STORYBOOK_URL}/?path=/story/${id})` : code(id));

// ---------- DESIGN.md ----------

function designMd() {
  const front = {
    version: 'alpha',
    name: 'ds-dashces',
    description:
      'Design system para interfaces de gestión (dashboards, CRM, herramientas internas). Escala de grises con un acento escaso, jerarquía por tamaño y peso, gráficas con texturas. Componentes React (@dashces/ui) y tokens con Tailwind v4 (@dashces/tokens).',
    colors: { primary: refTo('color.surface-inverse'), ...colors.tree },
    typography: typography.tree,
    rounded: rounded.tree,
    spacing: spacing.tree,
    motion,
    components: componentTokens,
  };
  const s = [];
  s.push('---', yaml(front), '---', '', HEADER, '', '# ds-dashces', '');

  s.push('## Overview', '');
  s.push(
    'Sistema para interfaces de gestión: tableros de métricas, CRM, listas de empresas y tareas, herramientas internas. Se siente sobrio, denso y preciso: tarjetas grandes sobre un fondo neutro, números protagonistas y un solo acento para lo que importa ahora.',
    '',
    `Los temas se aplican con \`data-theme\` en la raíz y cambian toda la apariencia (colores, tipografía, formas, espaciado, texturas) sin tocar componentes. Temas disponibles: ${themes.map(code).join(', ')} (por defecto ${code(defaultTheme)}). Los valores de los tokens están en el front matter, agrupados por tema cuando cambian entre temas.`,
    '',
    'Reglas que valen en cualquier tema:',
    '',
    list(RULES),
    '',
    'Instalación y uso en una app:',
    '',
    SETUP,
    '',
    `La guía completa para construir pantallas con el sistema es la skill \`@${SKILL}/SKILL.md\`.`,
    '',
  );

  s.push('## Colors', '');
  s.push(
    'Escala de grises por función, un acento y un color de peligro. El nombre de cada token describe su función, nunca su apariencia. `primary` es la tinta de las acciones principales (`surface-inverse`): el botón primario no usa el acento.',
    '',
    table(
      ['Token', `Valor (${themeHeader})`, 'Clases', 'Uso'],
      byGroup('color')
        .filter(([n]) => !/chart-\d/.test(n))
        .map(([n, t]) => [code(leaf(n, 'color')), themeValues(n), utilities(t).map(code).join(' '), t.description ?? '']),
    ),
    '',
    `Las gráficas usan pares tinta/base por categoría (\`chart-1-ink\` … \`chart-7-ink\`, \`chart-N-base\`), en grises de claro a oscuro, y la forma de la textura sale de \`texture.N.*\` (líneas, cuadrícula o puntos, con separación, grosor y ángulo). No se pintan a mano: \`TextureDefs\`, \`FunnelChart\` y \`PieChart\` las arman desde los tokens.`,
    '',
  );

  s.push('## Typography', '');
  s.push(
    `Una sola familia por tema (${themes.map((t) => `${code(t)}: ${firstFamily(tokens[t]['font.family.base'].value)}`).join(', ')}). La jerarquía sale de tamaño y peso. Cada estilo es una clase \`text-<estilo>\` que fija tamaño, interlineado, tracking y peso; el color va aparte (\`text-text-muted\`).`,
    '',
    table(
      ['Estilo', 'Clase', `Tamaño / peso (${defaultTheme})`, 'Uso'],
      byGroup('typography').map(([n, t]) => [
        code(leaf(n, 'typography')),
        utilities(t).map(code).join(' '),
        `${t.value['font-size']} / ${t.value['font-weight']}`,
        t.description ?? '',
      ]),
    ),
    '',
  );

  s.push('## Layout', '');
  s.push(
    `Columna de contenido centrada de ancho máximo ${code(base['size.content'].value)} dentro de \`AppShell\`, con barra lateral fija (\`Sidebar\`, ${base['size.sidebar'].value} o ${base['size.sidebar-collapsed'].value} colapsada) y menú en panel en pantallas angostas. El contenido se organiza en filas de tarjetas con rejilla (\`grid gap-4 lg:grid-cols-3\`, la gráfica principal en \`lg:col-span-2\`).`,
    '',
    `Escala de espaciado (clases \`p-*\`, \`gap-*\`, \`m-*\`): ${byGroup('space')
      .map(([n, t]) => `${code(leaf(n, 'space'))} ${t.value}`)
      .join(', ')}.`,
    '',
    table(
      ['Tamaño', `Valor (${themeHeader})`, 'Clases', 'Uso'],
      byGroup('size').map(([n, t]) => [
        code(leaf(n, 'size')),
        themeValues(n),
        utilities(t).slice(2).map(code).join(' '),
        t.description ?? '',
      ]),
    ),
    '',
    `Controles de ${base['size.control'].value} de alto (objetivo táctil). Tarjetas con padding interno de ${base['space.card-padding']?.value ?? base['space.2'].value}; el contenido de la tarjeta lleva su propia sangría (\`Card inset\`).`,
    '',
  );

  s.push('## Elevation & Depth', '');
  s.push(
    'La profundidad se hace con capas tonales, no con sombras: `canvas` (fondo de la página) → `surface` (tarjetas) → `surface-raised` (bloques dentro de una tarjeta, como `HeroPanel`) y `surface-sunken` (pistas, campos). Las sombras se reservan para lo que flota sobre la página.',
    '',
    table(
      ['Token', `Valor (${themeHeader})`, 'Uso'],
      [...byGroup('shadow'), ...byGroup('border'), ...byGroup('opacity')].map(([n, t]) => [code(n), themeValues(n), t.description ?? '']),
    ),
    '',
  );

  s.push('## Shapes', '');
  s.push(
    'Tarjetas con radio grande, controles y pills según el tema, avatares y puntos siempre redondos. Clases `rounded-<token>`.',
    '',
    table(
      ['Radio', `Valor (${themeHeader})`, 'Uso'],
      byGroup('radius').map(([n, t]) => [code(leaf(n, 'radius')), themeValues(n), t.description ?? '']),
    ),
    '',
    `Íconos de lucide-react con trazo ${code(base['icon.stroke-width'].value)}.`,
    '',
  );

  s.push('## Motion & Micro-interaction', '');
  s.push(
    'Movimiento breve y discreto: hover, foco y cambios de color en `duration.fast`; paneles (Drawer) en `duration.slow` con la curva `emphasized`. Nada se mueve solo por decorar y todo respeta `prefers-reduced-motion` (`motion-reduce:transition-none`). Clases: `duration-(--ds-duration-fast)`, `ease-standard`, `ease-emphasized`.',
    '',
    table(
      ['Token', 'Valor', 'Uso'],
      [...byGroup('duration'), ...byGroup('easing')].map(([n, t]) => [code(n), code(t.value), t.description ?? '']),
    ),
    '',
  );

  s.push('## Voice & Content Strategy', '');
  s.push(
    list([
      '**Idioma:** español de México. Tono claro, directo y profesional; sin exclamaciones ni relleno.',
      '**Mayúsculas:** solo la inicial en títulos, botones, etiquetas y menús ("Agregar empresa", no "Agregar Empresa").',
      '**Acciones:** verbo + objeto que nombra el resultado ("Enviar propuesta", "Ver todas"), nunca "OK" o "Aceptar" a secas.',
      '**Números y montos:** formato es-MX con separador de miles: `$120,000`, `1,240`, `8.5%`.',
      '**Fechas:** cortas y relativas en listas ("Hoy · 11:30", "Ayer", "Hace 3 días", "Lun 18"); lo vencido se dice ("Vencido ayer") y va en `danger`.',
      '**Estados vacíos:** dicen qué falta y qué hacer ("Ninguna empresa coincide con este filtro.").',
      '**Términos del dominio:** empresas, contactos, oportunidades, etapas de venta (Conversación, Diagnóstico, Propuesta, Ganada), tareas, leads, fuentes.',
    ]),
    '',
    'Cada componente detalla sus reglas de texto en su referencia.',
    '',
  );

  s.push('## Components', '');
  s.push(
    `Componentes React de \`${packages.ui}\`. Las apps no reestilizan los componentes: eligen el componente y la variante correctos. Cada referencia trae cuándo usarlo y cuándo no, anatomía, variantes, estados, accesibilidad, reglas de color, props y ejemplos.`,
    '',
    table(
      ['Componente', 'Categoría', 'Qué es', 'Referencia'],
      components.map((c) => [code(c.meta.name), c.meta.category, c.meta.summary, code(`@${SKILL}/${ref(c.dir)}`)]),
    ),
    '',
    `Composiciones completas (tablero, tabla con filtros, widget de próximos pasos): \`@${SKILL}/references/patterns.md\`.`,
    '',
  );

  s.push("## Do's and Don'ts", '');
  s.push(
    list([
      'Do usar `accent` una sola vez por widget, en el dato que importa ahora (la mayor caída del embudo, la fuente que mejor cierra, el progreso del día).',
      "Don't usar `accent` en botones, íconos, estados normales ni decoración.",
      'Do marcar lo vencido con `danger` (texto o punto), nunca toda la fila.',
      "Don't distinguir categorías de una gráfica por color: usa `FunnelChart`, `PieChart` y `ChartLegend`, que usan texturas.",
      'Do hacer la jerarquía con tamaño y peso (`text-display`, `text-headline`, `text-title`) y grises (`text-text`, `text-text-muted`).',
      "Don't escribir hex, px, fuentes ni valores arbitrarios de Tailwind; `@dashces/eslint-plugin` lo detecta.",
      'Do usar `Button` primary para una sola acción principal por vista; secondary o ghost para el resto.',
      "Don't crear botones, tablas o campos con elementos sueltos: usa los componentes, que ya traen foco visible, estados y accesibilidad.",
      'Do escribir en español de México con montos y fechas en formato es-MX.',
    ]),
    '',
  );
  return s.join('\n');
}

// ---------- Referencia de un componente ----------

function componentRef(c) {
  const m = c.meta;
  const s = [HEADER, '', `# ${m.name}`, ''];
  s.push(`**Categoría:** ${m.category} · **Estado:** ${m.status}`, '', m.summary, '');
  const names = c.api.components.map((x) => x.name);
  s.push('```tsx', `import { ${names.join(', ')} } from '${packages.ui}';`, '```', '');
  for (const comp of c.api.components) {
    if (c.api.components.length > 1) s.push(`### ${comp.name}`, '');
    if (comp.description) s.push(comp.description, '');
    for (const ex of comp.examples) s.push('```tsx', ex, '```', '');
  }
  s.push('## Cuándo usarlo', '', list(m.whenToUse), '');
  s.push(
    '## Cuándo no usarlo',
    '',
    table(
      ['Situación', 'Usa en su lugar'],
      m.whenNotToUse.map((w) => [w.situation, w.use]),
    ),
    '',
  );
  s.push('## Props', '');
  for (const p of c.api.props) {
    s.push(`### ${p.name}`, '');
    if (p.extends.length) s.push(`Además acepta los atributos de ${p.extends.map(code).join(', ')}.`, '');
    s.push(
      table(
        ['Prop', 'Tipo', 'Por defecto', 'Descripción'],
        p.members.map((x) => [
          code(`${x.name}${x.optional ? '?' : ''}`),
          code(x.type),
          x.default ? code(x.default) : x.optional ? '—' : '**obligatoria**',
          x.description,
        ]),
      ),
      '',
    );
  }
  if (c.api.types.length) {
    s.push(
      '## Tipos',
      '',
      table(
        ['Tipo', 'Valores', 'Qué es'],
        c.api.types.map((t) => [code(t.name), code(t.text), t.description]),
      ),
      '',
    );
  }
  s.push(
    '## Anatomía',
    '',
    table(
      ['Parte', 'Qué hace'],
      m.anatomy.map((a) => [a.part, a.description]),
    ),
    '',
  );
  s.push(
    '## Variantes',
    '',
    table(
      ['Variante', 'Cómo se ve', 'Cuándo elegirla'],
      m.variants.map((v) => [code(v.name), v.description, v.whenToChoose]),
    ),
    '',
  );
  s.push(
    '## Estados',
    '',
    table(
      ['Estado', 'Cómo se ve'],
      m.states.map((v) => [v.name, v.description]),
    ),
    '',
  );
  s.push('## Comportamiento', '', '**Mouse**', '', list(m.behavior.mouse), '', '**Teclado**', '');
  s.push(
    table(
      ['Teclas', 'Acción'],
      m.behavior.keyboard.map((k) => [code(k.keys), k.action]),
    ),
    '',
  );
  s.push('## Contenido', '', list(m.content), '');
  const a = m.accessibility;
  s.push(
    '## Accesibilidad',
    '',
    list([
      `**Rol:** ${a.role}`,
      `**Nombre accesible:** ${a.accessibleName}`,
      `**Teclado:** ${a.keyboard}`,
      `**Anuncios:** ${a.announcements}`,
      ...(a.notes ?? []),
    ]),
    '',
  );
  s.push(
    '## Reglas de color',
    '',
    list([`**accent:** ${m.colorRules.accent}`, `**danger:** ${m.colorRules.danger}`, ...(m.colorRules.notes ?? [])]),
    '',
  );
  s.push('## Composición', '', list(m.composition), '');
  s.push(
    '## Sí y no',
    '',
    table(
      ['Sí', 'No'],
      m.doAndDont.map((d) => [d.do, d.dont]),
    ),
    '',
  );
  s.push(
    '## Tokens para temas',
    '',
    table(
      ['Token', 'Qué controla'],
      m.tokens.map((t) => [code(t.name), t.description]),
    ),
    '',
  );
  s.push(
    '## Ejemplos en Storybook',
    '',
    table(
      ['Story', 'Qué muestra'],
      m.examples.map((e) => [storyLink(e.storyId), e.description]),
    ),
    '',
  );
  s.push(
    '## Relacionados',
    '',
    list(m.relatedComponents.map((r) => (components.some((x) => x.dir === r) ? `[${r}](${r}.md)` : code(r)))),
    '',
  );
  return s.join('\n');
}

// ---------- Tokens ----------

function tokensRef() {
  const s = [HEADER, '', '# Tokens y clases', ''];
  s.push(
    `Tres capas: primitivos (valores crudos, nadie los usa), semánticos (el tema: lo que una app usa) y de componente (para crear temas). Las apps usan las clases de Tailwind que salen de los semánticos; las variables \`--ds-*\` existen para casos que no tienen clase (\`duration-(--ds-duration-fast)\`). Valores por tema: ${themes.map(code).join(' / ')}.`,
    '',
  );
  const groups = [...new Set(semantic.map(([n]) => n.split('.')[0]))];
  for (const g of groups) {
    s.push(`## ${g}`, '');
    s.push(
      table(
        ['Token', 'Valor', 'Clases', 'Variable', 'Uso'],
        byGroup(g).map(([n, t]) => [
          code(n),
          themes
            .map((th) =>
              code(
                typeof tokens[th][n].value === 'object'
                  ? `${tokens[th][n].value['font-size']}/${tokens[th][n].value['font-weight']}`
                  : tokens[th][n].value,
              ),
            )
            .join(' / '),
          utilities(t).map(code).join(' '),
          code(typeof t.cssVar === 'string' ? t.cssVar : t.cssVar['font-size']),
          t.description ?? '',
        ]),
      ),
      '',
    );
  }
  return s.join('\n');
}

// ---------- Patrones ----------

function patternsRef() {
  const file = (p) =>
    fs
      .readFileSync(path.join(ROOT, 'apps/storybook/src', p), 'utf8')
      .replaceAll("'../../../../packages/ui/src'", `'${packages.ui}'`)
      .trim();
  return [
    HEADER,
    '',
    '# Patrones',
    '',
    'Composiciones armadas solo con componentes del sistema y clases de tokens. Son las mismas de la sección "Patrones" de Storybook y pasan `@dashces/eslint-plugin`. Úsalas como punto de partida: los datos son de ejemplo.',
    '',
    '- `FunnelCard`: tarjeta con embudo de ventas, valor principal, nota de la mayor caída y acción.',
    '- `LeadsCard`: tarjeta con pastel y leyenda con la tasa de cierre; el `accent` marca la fuente que mejor cierra.',
    '- `CompaniesCard`: tabla de empresas con búsqueda, filtros por estado con conteo, selección y acción por fila.',
    '- `NextStepsCard`: widget de próximos pasos con HeroPanel, progreso del día y tareas agrupadas (vencidas, hoy, próximas).',
    '- `Tablero` (al final): vista completa con AppShell, Sidebar, PageHeader con periodo y las tarjetas en rejilla.',
    '',
    '## Bloques',
    '',
    '```tsx',
    file('patrones/bloques.tsx'),
    '```',
    '',
    '## Stories (incluye el tablero completo)',
    '',
    '```tsx',
    file('patrones/Patrones.stories.tsx'),
    '```',
    '',
  ].join('\n');
}

// ---------- Temas ----------

function themingRef() {
  const mdx = fs.readFileSync(path.join(ROOT, 'apps/storybook/src/temas/CrearTema.mdx'), 'utf8');
  const body = mdx
    .split('\n')
    .filter((l) => !l.startsWith('import ') && !l.startsWith('<Meta'))
    .join('\n')
    .trim();
  return [HEADER, '', body, ''].join('\n');
}

// ---------- Lint ----------

function lintRef() {
  const s = [HEADER, '', `# Reglas de \`${packages.eslintPlugin}\``, ''];
  s.push(
    'Revisan el código de la app que consume el sistema. La configuración recomendada las activa todas como error:',
    '',
    '```js',
    `import dashces from '${packages.eslintPlugin}';`,
    'export default [dashces.configs.recommended];',
    '```',
    '',
  );
  for (const [name, rule] of Object.entries(lintPlugin.rules)) {
    s.push(`## ${name}`, '', rule.meta.docs.description, '');
    const opts = rule.meta.schema?.[0]?.properties;
    if (opts)
      s.push(
        `Opciones: ${Object.entries(opts)
          .map(([k, v]) => `${code(k)}: ${v.description}`)
          .join('; ')}`,
        '',
      );
    s.push('Mensajes (entre llaves, lo que cambia en cada caso):', '', '```text', ...Object.values(rule.meta.messages), '```', '');
  }
  return s.join('\n');
}

// Escapa texto para MDX fuera de los fragmentos `código` (como generate-docs.mjs).
const mdxEscape = (text) =>
  text
    .split(/(```[\s\S]*?```|`[^`]*`)/g)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(/[{}<>]/g, (c) => ({ '{': '\\{', '}': '\\}', '<': '&lt;', '>': '&gt;' })[c])))
    .join('');

/** La misma referencia de lint como página de Storybook (la lee su MCP). */
function lintMdx() {
  const body = lintRef().replace(HEADER, '').trim();
  return [
    `{/* GENERADO por scripts/generate-ai.mjs desde @dashces/eslint-plugin. No se edita a mano: corre npm run ai:generate. */}`,
    "import { Meta } from '@storybook/addon-docs/blocks';",
    '',
    '<Meta title="Guías/Reglas de lint" />',
    '',
    mdxEscape(body),
    '',
  ].join('\n');
}

// ---------- SKILL.md ----------

function skillMd() {
  const s = [];
  s.push(
    '---',
    'name: dashces',
    `description: Construye interfaces de gestión (dashboards, CRM, herramientas internas) con el design system ds-dashces — componentes React de ${packages.ui}, tokens de ${packages.tokens} y Tailwind v4. Úsala al crear o cambiar pantallas, tarjetas, tablas, formularios, gráficas o navegación en una app que importa ${packages.ui}, o al crear un tema nuevo.`,
    '---',
    '',
    HEADER,
    '',
    '# ds-dashces',
    '',
    `Design system para interfaces de gestión. Las pantallas se arman con componentes de \`${packages.ui}\` y clases de Tailwind que salen de los tokens. Nunca se escriben colores, medidas ni fuentes a mano: la apariencia completa cambia con el tema (\`data-theme\`).`,
    '',
    '## Instalación',
    '',
    SETUP,
    '',
    '## Reglas',
    '',
    list(RULES),
    '',
    '## Cómo construir una vista',
    '',
    list([
      '`AppShell` en la raíz, con `Sidebar` (navegación) y `PageHeader` (título h1, descripción y acciones de la vista: periodo, acción primaria).',
      'Filas de `Card` con rejilla: `grid gap-4 md:grid-cols-3` para `StatCard`; gráfica principal en `lg:col-span-2` junto a una secundaria.',
      'Cada tarjeta: `CardHeader` (título, valor grande, subtítulo, acciones) + contenido + `CardFooter` (nota y acción secundaria).',
      'Listas de registros con `RecordTable` (+ `SearchInput`, `FilterTabs`, `Button`); tareas con `TaskGroup` + `TaskRow`; detalle en `Drawer`.',
      'Revisa la referencia del componente antes de usarlo: dice cuándo no usarlo y qué usar en su lugar.',
      'Corre ESLint con la configuración recomendada: detecta valores sueltos y elementos que deberían ser componentes.',
    ]),
    '',
    '## Componentes',
    '',
    table(
      ['Componente', 'Qué es', 'Referencia'],
      components.map((c) => [
        code(c.meta.name),
        `${c.meta.summary}${
          c.api.components.length > 1
            ? ` Incluye ${c.api.components
                .slice(1)
                .map((x) => code(x.name))
                .join(', ')}.`
            : ''
        }`,
        `[${c.dir}.md](${ref(c.dir)})`,
      ]),
    ),
    '',
    '## Clases más usadas',
    '',
    list([
      `Fondos: ${['canvas', 'surface', 'surface-raised', 'surface-sunken', 'surface-inverse'].map((c) => code(`bg-${c}`)).join(' ')}`,
      `Texto: ${['text', 'text-muted', 'text-faint', 'text-inverse', 'text-on-accent', 'danger', 'accent-text'].map((c) => code(`text-${c}`)).join(' ')} (accent-text y danger con sus reglas; \`accent\` es solo de relleno: \`bg-accent\`)`,
      `Tipografía: ${byGroup('typography')
        .map(([n]) => code(`text-${leaf(n, 'typography')}`))
        .join(' ')}`,
      `Radios: ${byGroup('radius')
        .map(([n]) => code(`rounded-${leaf(n, 'radius')}`))
        .join(' ')}`,
      `Espaciado: ${byGroup('space')
        .filter(([n]) => /^\d/.test(leaf(n, 'space')))
        .map(([n]) => code(`gap-${leaf(n, 'space')}`))
        .join(' ')} (y \`p-*\`, \`m-*\`)`,
    ]),
    '',
    '## Más referencias',
    '',
    list([
      '[Tokens y clases](references/tokens.md): todos los tokens semánticos con valor por tema, clase y uso.',
      '[Patrones](references/patterns.md): código completo de un tablero, una tabla con filtros y el widget de próximos pasos.',
      '[Crear un tema](references/theming.md): cambiar marca, colores, tipografía y formas solo con tokens.',
      `[Reglas de lint](references/lint.md): qué revisa \`${packages.eslintPlugin}\`.`,
      'DESIGN.md (`ai/DESIGN.md` en el repositorio del sistema): el mismo sistema en el formato abierto DESIGN.md.',
    ]),
    '',
  );
  return s.join('\n');
}

// ---------------------------------------------------------------------------
// Escritura
// ---------------------------------------------------------------------------

const outputs = new Map([
  ['DESIGN.md', designMd()],
  [`${SKILL}/SKILL.md`, skillMd()],
  [`${SKILL}/references/tokens.md`, tokensRef()],
  [`${SKILL}/references/patterns.md`, patternsRef()],
  [`${SKILL}/references/theming.md`, themingRef()],
  [`${SKILL}/references/lint.md`, lintRef()],
  ...components.map((c) => [`${SKILL}/${ref(c.dir)}`, componentRef(c)]),
]);

// Fuera de ai/: rutas desde la raíz del repositorio.
const rootOutputs = new Map([['apps/storybook/src/guias/ReglasLint.mdx', lintMdx()]]);

const stale = [];
for (const [rel, content, dir] of [...[...outputs].map(([r, c]) => [r, c, AI]), ...[...rootOutputs].map(([r, c]) => [r, c, ROOT])]) {
  const target = path.join(dir, rel);
  const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
  if (current === content) continue;
  if (check) stale.push(rel);
  else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}
// Archivos que ya no corresponden a ningún componente.
const refsDir = path.join(AI, SKILL, 'references/components');
if (fs.existsSync(refsDir)) {
  for (const f of fs.readdirSync(refsDir)) {
    const rel = `${SKILL}/references/components/${f}`;
    if (outputs.has(rel)) continue;
    if (check) stale.push(`${rel} (sobra)`);
    else fs.rmSync(path.join(refsDir, f));
  }
}

if (stale.length) {
  console.error(`ai: ${stale.length} archivo(s) desactualizado(s)\n${stale.map((s) => `  - ${s}`).join('\n')}\nCorre npm run ai:generate.`);
  process.exit(1);
}
console.log(`ai: ${outputs.size + rootOutputs.size} archivo(s) ${check ? 'al día' : 'generados'} (${components.length} componentes).`);
