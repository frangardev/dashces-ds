# ds-dashces

Design system para interfaces de gestión: dashboards, CRM y herramientas internas. Componentes React 19 con
Tailwind CSS v4, tokens de diseño por temas y una capa para que agentes de IA construyan pantallas que
respetan el sistema.

- **Storybook:** https://main--6b1d6a55b8c116bd1e6df473.chromatic.com
- **npm:** [`@dashces/ui`](https://www.npmjs.com/package/@dashces/ui) · [`@dashces/tokens`](https://www.npmjs.com/package/@dashces/tokens) · [`@dashces/eslint-plugin`](https://www.npmjs.com/package/@dashces/eslint-plugin)

| Paquete                  | Qué trae                                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------- |
| `@dashces/tokens`        | Tokens en tres capas (primitivos, semánticos, de componente), CSS por tema y el `@theme` de Tailwind |
| `@dashces/ui`            | Componentes base, compuestos, gráficas y de estructura, con su metadata de uso                       |
| `@dashces/eslint-plugin` | Reglas para que la app use tokens y componentes en vez de valores y elementos sueltos                |

## Instalación

Requiere React 19 y Tailwind CSS v4.

```sh
npm install @dashces/ui @dashces/tokens lucide-react
npm install -D @dashces/eslint-plugin
```

### 1. CSS

En la hoja global de la app (en Next.js, `app/globals.css`):

```css
@import 'tailwindcss';
@import '@dashces/tokens/theme.css';
@source "../node_modules/@dashces/ui";
```

- `theme.css` trae las variables de todos los temas y el `@theme` de Tailwind. Reemplaza la paleta, el
  espaciado, los radios y la tipografía por defecto de Tailwind: clases como `bg-gray-800` o `p-[13px]` dejan
  de existir, y en su lugar están `bg-surface`, `text-text-muted`, `rounded-card`, `p-4`…
- `@source` hace que Tailwind genere las clases que usan los componentes. La ruta es relativa a la hoja de
  estilos: ajústala si tu CSS no está a un nivel de `node_modules`.

### 2. Tema y fuente

El tema se elige con `data-theme` en la raíz. Sin el atributo se aplica `dashces-dark`.

| Tema            | Apariencia                                   | Fuente      | Paquete de la fuente      |
| --------------- | -------------------------------------------- | ----------- | ------------------------- |
| `dashces-dark`  | Oscura                                       | Inter Tight | `@fontsource/inter-tight` |
| `dashces-light` | La misma, en claro: tarjetas blancas y ámbar | Inter Tight | `@fontsource/inter-tight` |

La app carga la fuente del tema con el mismo nombre de familia. Con Fontsource:

```sh
npm install @fontsource/inter-tight
```

```tsx
// app/layout.tsx (Next.js App Router)
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" data-theme="dashces-dark">
      <body className="bg-canvas font-base text-text">{children}</body>
    </html>
  );
}
```

Para cambiar de tema en tiempo de ejecución basta con cambiar el atributo:
`document.documentElement.dataset.theme = 'dashces-light'`.

### 3. ESLint

```js
// eslint.config.js
import dashces from '@dashces/eslint-plugin';

export default [
  // …tu configuración
  dashces.configs.recommended,
];
```

Marca como error los valores arbitrarios de Tailwind, los colores de la paleta de Tailwind, los colores
escritos a mano, los estilos inline con decisiones visuales y los elementos sueltos que tienen componente
(`<button>` → `Button`, `<table>` → `RecordTable`…). Requiere ESLint 9 o superior.

## Uso

```tsx
// app/tablero.tsx
'use client';

import { AppShell, Button, PageHeader, Sidebar, StatCard, type SidebarSection } from '@dashces/ui';
import { Building2, ChartColumn, ListChecks, Plus } from 'lucide-react';

const secciones: SidebarSection[] = [
  {
    id: 'principal',
    items: [
      { id: 'metricas', label: 'Métricas', icon: ChartColumn, href: '/' },
      { id: 'empresas', label: 'Empresas', icon: Building2, href: '/empresas', count: 40 },
      { id: 'tareas', label: 'Tareas', icon: ListChecks, href: '/tareas' },
    ],
  },
];

export function Tablero() {
  return (
    <AppShell sidebar={<Sidebar sections={secciones} currentId="metricas" />}>
      <PageHeader title="Métricas" description="Últimos 3 meses" actions={<Button icon={Plus}>Agregar empresa</Button>} />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Ventas del trimestre" value="$1,240,000" subtitle="de $1,500,000 de meta" highlight />
        <StatCard label="Tasa de cierre" value="7.5%" trend={{ direction: 'up', label: '+1.2 pts' }} />
        <StatCard label="Leads nuevos" value="28" trend={{ direction: 'down', label: '−4', sentiment: 'negative' }} />
      </div>
    </AppShell>
  );
}
```

- **Next.js:** `@dashces/ui` ya se marca como `'use client'`, así que sus componentes se pueden importar desde
  Server Components. Lo que no puede cruzar esa frontera son funciones, como los íconos de `lucide-react`:
  declara la navegación (y cualquier prop con íconos o callbacks) en un archivo con `'use client'`, como en
  el ejemplo. Para que los enlaces de `Sidebar` usen el router, pásale `linkAs={Link}` con el `Link` de
  `next/link`.
- **Avisos:** envuelve la app en `ToastProvider` y muestra avisos con `useToast()`.
- **Reglas de diseño** que valen en cualquier tema: `accent` es escaso (máximo un uso por widget, nunca en
  botones), `danger` solo marca lo vencido o negativo, todo lo demás es escala de grises y las gráficas
  distinguen categorías con texturas, no con colores.

Cada componente tiene en Storybook sus variantes, estados, props, reglas de uso y ejemplos.

## Uso con IA

El sistema se documenta una sola vez (tokens, metadata de cada componente y JSDoc) y de ahí salen tres
piezas para agentes, además del plugin de ESLint, que revisa lo que escriben.

### Servidor MCP

El Storybook público expone un servidor MCP con la documentación de cada componente: cuándo usarlo y cuándo
no, variantes, estados, accesibilidad, reglas de color, props y el código de sus stories. También las guías
de temas, lint y uso con IA.

```sh
# Claude Code
claude mcp add --transport http dashces https://main--6b1d6a55b8c116bd1e6df473.chromatic.com/mcp
```

En otros clientes, agrégalo como servidor MCP por HTTP con la URL
`https://main--6b1d6a55b8c116bd1e6df473.chromatic.com/mcp`. Herramientas principales:

| Herramienta       | Para qué                                                       |
| ----------------- | -------------------------------------------------------------- |
| `docs-list`       | Lista componentes y guías con su id                            |
| `docs-show`       | Documentación completa de un componente o guía (`base-button`) |
| `docs-show-story` | Código de una story                                            |

### Skill

[`ai/skills/dashces`](ai/skills/dashces) es una skill (formato Agent Skills) que no necesita conexión: trae
la instalación, las reglas, el índice de componentes y, bajo demanda, una referencia por componente con sus
props, los tokens y clases, el código de los patrones, la guía de temas y las reglas de lint. Cópiala a tu
proyecto; en Claude Code, a `.claude/skills/dashces/`:

```sh
npx degit frangardev/dashces-ds/ai/skills/dashces .claude/skills/dashces
```

### DESIGN.md

[`ai/DESIGN.md`](ai/DESIGN.md) describe el sistema en el formato abierto DESIGN.md: los tokens de cada tema en
el front matter y la guía visual en secciones. Sirve para herramientas y agentes que leen ese formato.

## Temas propios

Un tema es un conjunto de valores semánticos: colores, familias tipográficas, radios, espaciado, texturas.
Cambiar la apariencia completa solo requiere tokens, nunca tocar componentes. La guía paso a paso está en
Storybook, en "Temas / Cómo crear un tema", y la comparación lado a lado en "Temas / Comparación".

## Desarrollo

Requiere Node 26 o superior (npm 11). Los scripts funcionan en Windows, macOS y Linux.

```sh
npm install
npm run storybook   # Storybook en http://localhost:6006 (con MCP en /mcp)
npm test            # stories en navegador por tema, a11y, unitarias y cobertura
```

```
packages/tokens          tokens DTCG por capas y temas → CSS, @theme de Tailwind y TS
packages/ui              componentes: cada uno con .tsx, .meta.ts, .mdx, .stories.tsx, .test.tsx e index.ts
packages/eslint-plugin   reglas para apps consumidoras
apps/storybook           configuración, fundamentos, temas, guías y patrones
ai/                      DESIGN.md y skill, generados
scripts/                 generadores y verificaciones
docs/                    plan de trabajo y bitácora
```

| Script                  | Qué hace                                                                |
| ----------------------- | ----------------------------------------------------------------------- |
| `npm run tokens:build`  | Construye los tokens en `packages/tokens/dist`                          |
| `npm run lint`          | ESLint (incluye el lint interno de valores sueltos) y el lint de tokens |
| `npm run typecheck`     | TypeScript                                                              |
| `npm run docs:generate` | Escribe el `.mdx` de cada componente desde su `.meta.ts`                |
| `npm run ai:generate`   | Regenera `ai/` desde tokens, metadata, JSDoc, patrones y plugin         |
| `npm run build`         | Tokens, `@dashces/ui` y Storybook estático                              |
| `npm run release:check` | Empaqueta los paquetes y los prueba en una app Vite + Tailwind nueva    |

Los `.mdx` de componentes y todo `ai/` son generados: no se editan a mano. CI falla si quedan desactualizados
(`docs:check`, `ai:check`). Cada push corre lint, typecheck, pruebas, build y Chromatic (una captura por
story y por tema).

### Publicar una versión

1. Sube la versión en los tres `package.json` (siempre la misma) y agrega la entrada en
   [`CHANGELOG.md`](CHANGELOG.md).
2. Sube un tag `vX.Y.Z`. El workflow Release corre CI y `release:check`, y deja los paquetes en espera en
   npm (staged publishing).
3. Un maintainer los aprueba con 2FA en npmjs.com → Staged Packages, empezando por `@dashces/tokens`.

## Licencia

[MIT](LICENSE)
