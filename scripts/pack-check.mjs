// Prueba los paquetes como los recibe una app: empaqueta los tarballs, revisa su contenido,
// los instala en una app Vite + React + Tailwind v4 nueva y comprueba tipos, build, que
// @source encuentre las clases de los componentes y que el plugin de ESLint funcione.
//
//   npm run release:check              → revisa la versión común de los paquetes
//   npm run release:check -- v1.0.0    → además exige que el tag coincida (lo usa el release)
//   npm run release:check -- --keep    → no borra la app temporal
//
// Instala desde la red: no forma parte de npm test.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packages } from './config.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const keep = args.includes('--keep');
const tag = args.find((a) => /^v\d/.test(a));

const WORKSPACES = { tokens: 'packages/tokens', ui: 'packages/ui', eslintPlugin: 'packages/eslint-plugin' };
// Lo único que puede viajar en cada tarball.
const ALLOWED = {
  tokens: /^(package\.json|README\.md|LICENSE|dist\/(theme\.css|themes\/[\w-]+\.css|(tokens|runtime)\.(js|d\.ts)))$/,
  ui: /^(package\.json|README\.md|LICENSE|dist\/index\.(js|js\.map|d\.ts))$/,
  eslintPlugin: /^(package\.json|README\.md|LICENSE|src\/(index|utils)\.js|src\/rules\/[\w-]+\.js)$/,
};

const problems = [];
const fail = (msg) => problems.push(msg);
const step = (msg) => console.log(`• ${msg}`);

// npm se corre con su propio CLI (npm_execpath, que define npm run) y node con el actual, sin shell.
// Fuera de npm run, en Windows, npm es un .cmd y solo arranca con shell (los argumentos no traen espacios).
const NPM = process.env.npm_execpath;
function run(cmd, cmdArgs, cwd) {
  const direct = cmd === 'node' || (cmd === 'npm' && NPM);
  const [bin, binArgs] = !direct ? [cmd, cmdArgs] : cmd === 'node' ? [process.execPath, cmdArgs] : [process.execPath, [NPM, ...cmdArgs]];
  const shell = !direct && process.platform === 'win32';
  const r = spawnSync(bin, binArgs, { cwd, encoding: 'utf8', shell, maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) {
    console.error(r.stdout, r.stderr);
    throw new Error(`Falló: ${cmd} ${cmdArgs.join(' ')} (en ${cwd})`);
  }
  return r.stdout;
}
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const versionOf = (pkg) => readJson(path.join(ROOT, 'node_modules', pkg, 'package.json')).version;

// ---------- Versiones ----------
const manifests = Object.fromEntries(Object.entries(WORKSPACES).map(([k, dir]) => [k, readJson(path.join(ROOT, dir, 'package.json'))]));
const version = manifests.tokens.version;
step(`versión ${version}${tag ? `, tag ${tag}` : ''}`);
for (const [key, m] of Object.entries(manifests)) {
  if (m.name !== packages[key]) fail(`${WORKSPACES[key]}: se llama ${m.name}, se esperaba ${packages[key]}`);
  if (m.version !== version) fail(`${m.name} está en ${m.version}; los paquetes se publican juntos en ${version}`);
  if (m.license !== 'MIT') fail(`${m.name}: falta license`);
  if (m.publishConfig?.access !== 'public') fail(`${m.name}: falta publishConfig.access = public`);
  // Provenance exige que el repositorio declarado sea el que publica.
  if (!m.repository?.url || m.repository.directory !== WORKSPACES[key])
    fail(`${m.name}: falta repository con directory = ${WORKSPACES[key]}`);
}
if (tag && tag !== `v${version}`) fail(`el tag ${tag} no coincide con la versión ${version}`);
const tokensRange = manifests.ui.dependencies?.[packages.tokens];
if (tokensRange !== `^${version}`) fail(`${packages.ui} depende de ${packages.tokens}@${tokensRange}; debe ser ^${version}`);

function report() {
  if (!problems.length) return;
  console.error(`\nrelease:check: ${problems.length} problema(s)`);
  for (const p of problems) console.error(`  ✗ ${p}`);
  process.exit(1);
}
// Sin versiones correctas no tiene caso empaquetar ni instalar.
report();

// ---------- Tarballs ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dashces-pack-'));
step(`empaquetando en ${tmp}`);
const packed = JSON.parse(
  run('npm', ['pack', '--json', '--pack-destination', tmp, ...Object.values(WORKSPACES).flatMap((w) => ['-w', w])], ROOT),
);
const tarballs = {};
for (const [key] of Object.entries(WORKSPACES)) {
  const info = packed.find((p) => p.name === packages[key]);
  if (!info) {
    fail(`no se empaquetó ${packages[key]}`);
    continue;
  }
  tarballs[key] = info.filename;
  const files = info.files.map((f) => f.path.replaceAll('\\', '/'));
  for (const f of files) if (!ALLOWED[key].test(f)) fail(`${info.name} incluye un archivo que no debe publicarse: ${f}`);
  for (const must of ['package.json', 'README.md', 'LICENSE']) if (!files.includes(must)) fail(`${info.name} no incluye ${must}`);
  step(`${info.name}: ${files.length} archivos, ${(info.size / 1024).toFixed(0)} kB`);
}
const uiDist = fs.readFileSync(path.join(ROOT, WORKSPACES.ui, 'dist/index.js'), 'utf8');
if (!uiDist.startsWith("'use client';")) fail(`${packages.ui}: dist/index.js debe empezar con 'use client' (Next.js App Router)`);

// ---------- App consumidora ----------
const app = path.join(tmp, 'app');
fs.mkdirSync(path.join(app, 'src'), { recursive: true });
const write = (rel, content) => fs.writeFileSync(path.join(app, rel), content);
const dev = [
  'vite',
  '@vitejs/plugin-react',
  'tailwindcss',
  '@tailwindcss/vite',
  'typescript',
  '@types/react',
  '@types/react-dom',
  'eslint',
];
write(
  'package.json',
  JSON.stringify(
    {
      name: 'dashces-consumidora',
      private: true,
      type: 'module',
      dependencies: {
        [packages.tokens]: `file:../${tarballs.tokens}`,
        [packages.ui]: `file:../${tarballs.ui}`,
        react: versionOf('react'),
        'react-dom': versionOf('react-dom'),
      },
      devDependencies: {
        [packages.eslintPlugin]: `file:../${tarballs.eslintPlugin}`,
        ...Object.fromEntries(dev.map((d) => [d, versionOf(d)])),
      },
    },
    null,
    2,
  ),
);
write(
  'index.html',
  '<!doctype html><html lang="es"><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
);
write(
  'vite.config.ts',
  "import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nimport tailwindcss from '@tailwindcss/vite';\n\nexport default defineConfig({ plugins: [react(), tailwindcss()] });\n",
);
write(
  'tsconfig.json',
  JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        strict: true,
        noEmit: true,
        skipLibCheck: false,
        types: ['vite/client'],
      },
      include: ['src'],
    },
    null,
    2,
  ),
);
// El CSS del README de @dashces/ui.
write('src/index.css', `@import 'tailwindcss';\n@import '${packages.tokens}/theme.css';\n@source "../node_modules/${packages.ui}";\n`);
// Solo componentes: si el CSS final trae las clases internas de Card, @source las encontró en dist.
write(
  'src/main.tsx',
  `import { createRoot } from 'react-dom/client';
import { Button, Card, CardHeader, StatusLabel, type ButtonProps } from '${packages.ui}';
import { defaultTheme, themes } from '${packages.tokens}';
import './index.css';

const variant: ButtonProps['variant'] = 'secondary';
document.documentElement.dataset.theme = themes.includes(defaultTheme) ? defaultTheme : themes[0];

createRoot(document.getElementById('root')!).render(
  <Card>
    <CardHeader title="Oportunidades" />
    <StatusLabel status="client" />
    <Button variant={variant}>Agregar tarea</Button>
    {/* @ts-expect-error: la variante no existe; prueba que los tipos publicados son reales */}
    <Button variant="ambar">No</Button>
  </Card>,
);
`,
);
write(
  'lint.mjs',
  `import { Linter } from 'eslint';
import dashces from '${packages.eslintPlugin}';

const linter = new Linter({ configType: 'flat' });
const messages = linter.verify('const a = <button className="p-[13px] bg-gray-800">Guardar</button>;', [dashces.configs.recommended], 'app.jsx');
console.log(JSON.stringify([...new Set(messages.map((m) => m.ruleId))].sort()));
`,
);

step('instalando la app consumidora (red)');
run('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], app);

step('tsc: tipos publicados');
run('node', [path.join('node_modules', 'typescript', 'bin', 'tsc'), '-p', '.'], app);

step('vite build');
run('node', [path.join('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--logLevel', 'warn'], app);
const assets = path.join(app, 'dist', 'assets');
const css = fs
  .readdirSync(assets)
  .filter((f) => f.endsWith('.css'))
  .map((f) => fs.readFileSync(path.join(assets, f), 'utf8'))
  .join('\n');
if (!css.includes('--ds-color-surface')) fail('el CSS final no trae las variables de los tokens (--ds-color-surface)');
if (!css.includes('[data-theme=')) fail('el CSS final no trae los temas por data-theme');
if (!css.includes('.rounded-card-radius'))
  fail(`el CSS final no trae .rounded-card-radius: @source no encontró las clases dentro de ${packages.ui}`);

step('ESLint con la configuración recomendada');
const rules = JSON.parse(run('node', ['lint.mjs'], app));
for (const r of ['dashces/no-arbitrary-values', 'dashces/no-default-palette', 'dashces/prefer-components'])
  if (!rules.includes(r)) fail(`el plugin publicado no reportó ${r} (reportó: ${rules.join(', ') || 'nada'})`);

if (!keep) fs.rmSync(tmp, { recursive: true, force: true });
else console.log(`app temporal: ${app}`);

report();
console.log(`\nrelease:check: ${Object.keys(WORKSPACES).length} paquetes listos para publicar en ${version}.`);
