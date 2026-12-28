# Bitácora

## Paso 1: base — inicio (2026-12-11 11:56)
- Plan aprobado en modo plan (ver `docs/PLAN.md`).
- Hecho: `git init`, `.gitignore`, `.editorconfig`, `tsconfig.base.json`, `scripts/config.mjs` (scope `@dashces`), `package.json` raíz con workspaces (`packages/*`, `apps/*`), `package.json` de cada paquete.
- Dependencias instaladas con npm: TypeScript, ESLint, Prettier, Vitest + Playwright, Storybook, Tailwind v4, Style Dictionary 5, React 19, lucide-react, Testing Library, tsup.
- Decisión: Storybook 11.0.5 (cumple "10.3 o superior"; es la versión actual de npm).
- Problema: `tsup@9` declara Node `^22.18`; el equipo tiene 22.17.1. Solo avisa (EBADENGINE); si falla el build, actualizar Node LTS.
- Pendiente del paso 1: tokens en capas, pipeline, lint, Storybook, pruebas, CI, meta/docs, Button.

## Actualización de stack (2026-12-11 12:12)
- Node 26.15 / npm 11.21. Stack subido a lo último de npm: Storybook 11, Vitest 5, Tailwind 4.3, React 19.3, ESLint 10, jest-dom 8.
- TypeScript se queda en 6.0.3: typescript-eslint 8.75 exige TS <6.1 y TS 7.0.2 rompe la resolución. Revisar al salir una versión compatible.
- Se eliminó el aviso EBADENGINE de tsup.

## Paso 1: base — fin (2026-12-11 12:45)

**Hecho**
- Tokens en 3 capas (`packages/tokens/src`): `primitives/` (color, escalas), `themes/dashces-dark/semantic.json`, `components/` (button, chart). `crm.tokens.json` pasó a `referencias/` como origen.
- Pipeline `scripts/build-tokens.mjs` → `dist/themes/<tema>.css` (solo variables `--ds-*` bajo `[data-theme]`; el tema por defecto también en `:root`), `dist/theme.css` (variables de todos los temas + `@theme inline` de Tailwind) y `dist/tokens.js`/`.d.ts`.
- Lint interno: regla ESLint `dashces/no-raw-values` (componentes) + `scripts/lint-tokens.mjs` (capas, nombres por función, temas iguales).
- `ComponentMeta` y `docs:generate` / `docs:check`.
- Storybook 11 con selector de tema, fundamentos (colores, tipografía, espaciado, radios, texturas) leídos de los tokens, addon-a11y, addon-vitest y addon-mcp (manifiesto de componentes activo).
- Vitest: proyectos `ui` (navegador), `tokens` (node) y `storybook:<tema>` (uno por tema). CI en `.github/workflows/ci.yml`.
- `Button` con sus 6 archivos.

**Decisiones**
- Style Dictionary 5.8 en vez de script propio: un spike confirmó que lee colores DTCG 2025.10 (`colorSpace`/`components`) y dimensiones `{ value, unit }` y resuelve referencias. Los formatos de salida son propios (bloque por tema, `var()` de componente a semántico, mapeo a namespaces de Tailwind).
- Los grises de las texturas entraron a la escala `primitive.color.neutral` como pasos intermedios (100…860), sin cambiar valores; su geometría pasó de `$extensions` a tokens de componente.
- Tokens nuevos (aprobados por el usuario: "los que veas convenientes"): `typography.label-strong`, `color.surface-inverse-hover`, `color.transparent`, `color.focus-ring`, `color.shadow`, `space.0`, `space.4-5` (18, padding de controles de la referencia), `space.card-padding`, `space.control-padding-x(-sm)`, `radius.none`, `size.icon(-sm)`, `border.width.*`, `border.focus-offset`, `opacity.disabled`, `duration.*`, `easing.*`, `shadow.*`, `icon.stroke-width`.
- `@theme inline` vacía los namespaces visuales de Tailwind (`--color-*`, `--spacing-*`, `--radius-*`…): solo existen utilidades de tokens.
- Ángulo de textura = dirección de las líneas, sentido antihorario (0 horizontal, 90 vertical), como en `referencias/direccion-visual.html`.

**Problemas**
- npm 11 bloquea el postinstall de esbuild: aprobado con `npm install-scripts approve esbuild`.
- Storybook 11 ya aplica las anotaciones del preview en Vitest; el `vitest.setup.ts` sobraba (error SB_ADDON_VITEST_0002).
- `@fontsource-variable` registra "Inter Tight Variable"; se usa `@fontsource/inter-tight` (400–700) para que coincida con el token.
- Se comprobó que una violación de a11y hace fallar la prueba.

**Pruebas:** `npm test` → 34 pruebas en verde (ui, tokens, stories en dashces-dark). Cobertura de `packages/ui`: 100 % en sentencias, ramas, funciones y líneas. Lint, typecheck, docs:check y build en verde.

## Paso 2: componentes base — inicio (2026-12-11 12:58)
- Componentes: IconButton, Input, SearchInput, Select, Textarea, Checkbox, TaskCheck, Avatar, StatusLabel, SignalBadge, SegmentedControl, FilterTabs, ProgressBar.

## Paso 2: componentes base — fin (2026-12-11 13:35)

**Hecho**
- 13 componentes con sus 6 archivos, exportados desde `@dashces/ui`: IconButton, Input, SearchInput, Select, Textarea, Checkbox, TaskCheck, Avatar, StatusLabel, SignalBadge, SegmentedControl, FilterTabs, ProgressBar.
- `internal/FieldShell`: etiqueta, ayuda, error e ids compartidos por los cuatro campos. `utils/styles`: anillo de foco con tokens.
- Tokens de componente: `icon-button`, `field`, `checkbox`, `task-check`, `avatar`, `status-label`, `signal-badge`, `segmented-control`, `filter-tabs`, `progress-bar`.
- Semánticos nuevos (sacados de la referencia): `typography.label-sm(-strong)` (13 medium/semibold), `space.1-5/2-5/3-5` (6/10/14), `size.checkbox/avatar/dot/dot-sm/badge/track` (20/34/8/6/26/6), `border.width.control` (1.5) y `.halo` (3), `color.ring` (#3A3A3A, halo de "cliente") y `color.accent-border` (ámbar al 40 %).
- Prueba común `packages/ui/test/meta.test.ts`: cada metadata está completa y sus `examples` apuntan a stories que existen.

**Decisiones**
- TaskCheck vencida se ve igual que pendiente, como en `widget-proximos-pasos.jpg`: lo vencido lo marca el grupo (punto coral) y la fecha. Se anuncia "(vencida)" y existe `task-check.overdue-border` para que otro tema la distinga.
- SegmentedControl = radiogroup con foco itinerante (flechas, Inicio, Fin). FilterTabs = botones con `aria-pressed`, como en la referencia.
- FilterTabs: el conteo usa `text-muted` y no `text-faint` como la referencia, porque `text-faint` sobre `surface` da 3.7:1 y falla el contraste AA.
- Select nativo (teclado y lector sin trabajo extra); SearchInput con `role="searchbox"` y botón propio para limpiar.
- Mapeo a Tailwind: los radios de componente conservan la ruta completa (`rounded-checkbox-radius`) para no chocar con los semánticos (`rounded-checkbox`). Button pasó a `rounded-button-radius`.
- Regla interna: ahora revisa también objetos de `style` dentro de `as` / `satisfies`.

**Problemas**
- `has-disabled:` en el contenedor del campo se activaba con una `<option disabled>` y atenuaba el Select entero (falla de contraste). Ahora `disabled` se pasa explícito.
- Dos utilidades de color en el mismo elemento (`text-field-text` + `text-field-placeholder`): gana el orden del CSS, no el de las clases. Se separó el color de `fieldControl`.
- Sin CSS, el nombre accesible de FilterTabs juntaba texto y conteo; se agregó un espacio real.

**Pruebas:** `npm test` → 163 en verde (30 archivos), sin violaciones de a11y. Cobertura `packages/ui`: 99.49 % sentencias, 98.93 % ramas, 100 % funciones, 100 % líneas. Lint, typecheck, docs:check y build en verde.

## Paso 3: componentes compuestos — inicio (2026-12-11 13:49)
- Componentes: Card (+ CardHeader, CardFooter), HeroPanel, StatCard, TaskRow (+ TaskGroup), RecordTable, StageStepper, Timeline, KanbanBoard (+ DealCard), Drawer, Toast, EmptyState.
- Decisiones del usuario: el punto del grupo "Hoy" va en gris claro (`task-group.marker.today` → `color.text`) para que la barra de progreso sea el único accent del widget; tokens nuevos aprobados: `typography.body-strong`, `space.panel-padding` (22), `color.scrim`, `size.column` (288).
- Arreglo: `.gitignore` tenía `referencias.tsbuild` en una sola línea; se colaron `packages/ui/.tsbuild` y `.vitest/` al repo. Se sacan del índice. `referencias/` sigue versionada porque la prueba de tokens lee `crm.tokens.json`.

## Paso 3: componentes compuestos — fin (2026-12-11 14:42)

**Hecho**
- 11 carpetas con sus 6 archivos, exportadas desde `@dashces/ui`: Card (+ CardHeader, CardFooter), HeroPanel, StatCard, TaskRow (+ TaskGroup), RecordTable, StageStepper, Timeline, KanbanBoard (+ DealCard, `formatAmount`), Drawer, Toast (+ ToastProvider, `useToast`), EmptyState.
- Tokens de componente: `card`, `hero-panel`, `stat-card`, `task-row`, `task-group`, `record-table`, `stage-stepper`, `timeline`, `kanban-board`, `deal-card`, `drawer`, `toast`, `empty-state`. Semánticos nuevos (aprobados): `typography.body-strong`, `space.panel-padding` (22, primitivo `space.5-5`), `color.scrim`, `size.column` (288, primitivo `size.288`).
- Story "Widget de próximos pasos" (TaskRow) que reproduce `widget-proximos-pasos.jpg` con estado real: completar tareas actualiza la frase, el "ya vencieron" y la barra.

**Decisiones**
- Card: el título de CardHeader nombra la tarjeta (aria-labelledby automático, salvo `as="div"`). `inset` (`default` 20 / `compact` 14) alinea encabezado y pie con el contenido: 20 en tarjetas de gráficas y tablas (direccion-visual.html), 14 en filas de tareas (widget). `card.header.content-basis` hace que las acciones bajen de línea solo cuando el texto ya no cabe.
- TaskRow: la fecha de una vencida va en gris, como en la referencia; lo vencido lo marca el grupo. Tarea hecha: título tachado en `text-muted` (no `text-faint`, que no da AA). El título truncado lleva `title` nativo.
- RecordTable: genérica y controlable; "Seleccionar todas" actúa solo sobre las filas visibles y conserva la selección oculta por un filtro. Scroll horizontal en una región enfocable con nombre.
- KanbanBoard: arrastrar y soltar nativo + alternativa de teclado (Alt + flechas) con anuncio en región `status` y el foco siguiendo a la tarjeta. Datos controlados (`deals` + `onMoveDeal`).
- Drawer: `<dialog>` nativo con `showModal` (foco atrapado, resto inerte, foco de vuelta al cerrar). Escape también por `keydown` para que se comporte igual con eventos sintéticos.
- Toast: rol `status` (o `alert` en danger) dentro de una región `aria-live`; se pausa con mouse o foco; los de error no se cierran solos.
- Ajustes tras revisar en Storybook: Toast pasó a `surface` + borde `border-strong` (en dashces-dark `surface-raised` es igual a `canvas` y el aviso se perdía); DealCard pasó a `surface-raised` (sobre `surface-sunken` el Avatar no se veía).

**Problemas**
- `packages/ui/test/meta.test.ts` (del paso 2) no lo recogía ningún proyecto de Vitest: se agregó `packages/ui/test/**` al proyecto `ui`. Ahora corre y pasa para los 25 componentes.
- `.gitignore` arreglado (ver inicio del paso).
- user-event no dispara el `cancel` nativo del diálogo ni `blur`/`mouseleave` al quitar un elemento enfocado o bajo el mouse: Drawer maneja Escape en `keydown`, y Toast revisa el foco y `:hover` reales después de cerrar un aviso.
- Pendiente visual menor: en el widget, "Ver todas" se ve en `text-muted` (Button ghost) y en la referencia es blanco. Se resuelve al armar el patrón en el paso 5.

**Pruebas:** `npm test` → 346 en verde (53 archivos; `Introduccion.mdx` se omite porque no tiene stories), sin violaciones de a11y. Cobertura `packages/ui`: 99.57 % sentencias, 98.99 % ramas, 100 % funciones, 100 % líneas. Lint, typecheck, docs:check y build en verde.

## Paso 4: gráficas — inicio (2026-12-11 15:00)
- Componentes: TextureDefs (+ TextureSwatch), FunnelChart, PieChart (+ ChartLegend).
- Decisiones del usuario: tokens nuevos aprobados (`size.chart-min-width` 680, `size.chart-height` 300, `size.pie` 200, `size.chip` 24, `radius.swatch` 3, y los de componente `texture-swatch`, `funnel-chart`, `pie-chart`, `chart-legend`); las texturas se dibujan con el grosor completo del token (la referencia dibuja diagonales y cuadrícula en el borde del mosaico y se ven a la mitad); la geometría de las texturas pasa a la capa semántica.

## Paso 4: gráficas — fin (2026-12-11 15:22)

**Hecho**
- 3 carpetas con sus 6 archivos, exportadas desde `@dashces/ui`: TextureDefs (+ TextureSwatch, `textureFor`, `textureFill`, `textureCount`), FunnelChart (+ `getFunnelSteps`, `getLargestDrop`), PieChart (+ ChartLegend, `getPieArcs`).
- Geometría de texturas en semánticos `texture.N.kind/spacing/stroke-width/angle/dot-radius` (mismos valores); `chart.texture.N.*` apunta a ellos. Un tema ya puede cambiar sus texturas.
- Nueva salida `@dashces/tokens/runtime` (21 KB): tokens de componente numéricos, de dimensión o texto con su variable CSS y el valor del tema por defecto. `ui` la usa en vez de `tokens.js` (155 KB y crece con cada tema).
- `internal/chart.ts`: lectura de tokens del tema activo (`getComputedStyle`), un solo MutationObserver de `data-theme` compartido, `useElementSize` (ResizeObserver) y formatos es-MX.
- Fundamentos usa `TextureSwatch` (una sola fuente para las texturas); los tamaños grandes se muestran como barra.

**Decisiones**
- La geometría de un `<pattern>` (width, height, patternTransform) son atributos SVG, no CSS: se lee de las variables CSS del tema activo y, si no existen (SSR, pruebas sin CSS), del tema por defecto. Los colores van con clases de tokens (`fill-chart-texture-N-base`); una prueba verifica que el mapa de clases cubre todas las texturas.
- FunnelChart: misma geometría que la referencia (tramo recto `plateau` 0.6 + curva), pero la banda de la forma se mide de los textos reales en lugar del 112 fijo, para que otra tipografía no la rompa. Crece con la tarjeta (`min-height`, como `flex:1; min-height:300px` de la referencia). `highlight`: `'largest-drop'` (por defecto) | índice | `'none'`. El scroll horizontal solo se vuelve región enfocable cuando de verdad hay scroll.
- Accesibilidad: área dibujada con `role="img"` + `aria-label`, y tabla `sr-only` (etapa/categoría, cantidad, conversión o porcentaje); la etapa resaltada se anuncia "(mayor caída)". PieChart acepta `dataTable={false}` cuando ChartLegend ya da las cifras.
- PieChart resuelve casos que la referencia no: una sola categoría (círculo completo) y total en cero (círculo `pie-chart.empty`).
- Pequeños ajustes a la escala: padding de pill 9 → 8 (`space.2`), filas de leyenda 7 → 8; encabezados de leyenda en `text-muted` (no `text-faint`, por contraste AA, como en FilterTabs).
- Ids de stories en ASCII (`id: 'graficas-…'`): Storybook conserva el acento de "Gráficas". `meta.test.ts` respeta `id`.
- Se consultó la guía de visualización de datos: sus reglas de textura opcional y paleta de color no aplican porque la dirección visual del sistema las define; sí se siguió: máximo 7 categorías, tabla de datos y nombre junto a cada textura. Sin tooltips: la referencia rotula todos los valores.

**Problemas**
- `size-full` en TextureSwatch `fill` le ganaba al alto del `className` y la muestra empujaba la etiqueta fuera de la tarjeta (visto en captura). `fill` ahora solo da ancho.
- El puerto 6006 ya tenía un Storybook corriendo; se usó ese para las capturas.
- `apps/storybook/.tsbuild/` y `packages/tokens/.tsbuild/` seguían versionados: se sacan del índice.

**Pruebas:** `npm test` → 401 en verde (59 archivos), sin violaciones de a11y. Cobertura `packages/ui`: 99.42 % sentencias, 98.75 % ramas, 99.51 % funciones, 99.82 % líneas. Lint, typecheck, docs:check y build en verde.

## Paso 5: estructura, patrones y prueba de rebranding — inicio (2026-12-11 15:27)
- Componentes: AppShell, Sidebar, PageHeader. Patrones en Storybook. Segundo tema solo con tokens.
- Decisiones del usuario: tema `dashces-light` claro cálido (canvas #F2F1EE, surface #FFFFFF, texto #161616), IBM Plex Sans, accent cobalto #2F5BEA, danger rojo #C8372D, radios menores (tarjeta 12, panel y fila 8, casilla 3), texturas grises sobre bases claras; nuevo semántico `radius.control`; `button.ghost.text` pasa a `color.text`; Sidebar fija y colapsable (248 / 72) con menú en Drawer en pantallas angostas.

## Paso 5: estructura, patrones y prueba de rebranding — fin (2026-12-11 16:32)

**Hecho**
- Tokens: primitivos `stone`, `cobalt`, `red.600`, `black.a15/a40`, `size` 72/248/1240, `radius` 2/8/12, `font.family.plex`. Semánticos nuevos `radius.control`, `size.sidebar`, `size.sidebar-collapsed`, `size.content` (en ambos temas). Tokens de componente `app-shell`, `sidebar`, `page-header`.
- Tema `dashces-light` (`themes/dashces-light/semantic.json`): solo cambia valores semánticos. Ningún componente se tocó para él.
- 3 carpetas con sus 6 archivos, exportadas desde `@dashces/ui`: AppShell (enlace "Saltar al contenido", barra lateral fija desde md, barra superior + menú en Drawer debajo), Sidebar (secciones, conteos, `aria-current`, colapsable controlada o no, `linkAs` para el Link del router), PageHeader (h1, descripción, acciones).
- Drawer: prop `side` (`'end'` por defecto, `'start'` para el menú).
- Storybook: sección "Patrones" (widget de próximos pasos, tarjeta con embudo, tabla con filtros, tablero de métricas completo dentro de AppShell), "Temas / Comparación" (las mismas tarjetas lado a lado en cada tema, con `data-theme` en un contenedor) y "Temas / Cómo crear un tema". Carga IBM Plex Sans.

**Decisiones**
- Sidebar sobre `color.surface`, no `surface-raised`: en `dashces-dark` `surface-raised` = `canvas`, y el ítem activo (`surface-raised`) no se distinguiría del panel.
- Botones, campos, SegmentedControl y FilterTabs usan `radius.control` (en dark sigue siendo totalmente redondo; en light 8). Avatares, puntos y badges siguen en `radius.pill`.
- En el menú (Drawer) la Sidebar no lleva panel propio, marca ni botón de colapsar; cerrarlo al navegar va por un contexto interno (`SidebarPlacementProvider`), sin props extra para la app.
- El enlace de salto mueve el foco a `main` sin cambiar la URL (no rompe routers con hash).
- Los patrones solo usan componentes del sistema y clases de tokens; si algo no se puede armar así, falta un componente o un token.

**Problemas (vistos en capturas a 414 px y corregidos en los componentes)**
- La página se desbordaba a lo ancho: el texto `sr-only` del encabezado de RecordTable es `absolute` y su contenedor posicionado quedaba fuera de la región con scroll. La región ahora es `relative`.
- Las tablas `sr-only` de FunnelChart y PieChart: `overflow: hidden` no recorta un `<table>`, que mantenía su ancho natural. Van dentro de un `div.sr-only`.
- Las acciones de CardHeader (`shrink-0`) no podían bajar de línea; ahora `max-w-full`.
- El estado vacío de RecordTable se centraba sobre toda la tabla y quedaba fuera de vista con scroll horizontal: ahora queda pegado al inicio visible (`sticky`).
- Nombre accesible de los ítems con conteo ("Empresas1,240"): el espacio quedaba dentro del `span` y se recortaba.
- Tabla y tarjeta "Empresas" eran dos regiones con el mismo nombre (axe `landmark-unique`): la tabla se llama "Lista de empresas". En "Temas / Comparación" la repetición es intencional y se desactiva esa regla solo ahí.
- El Storybook del puerto 6006 (no iniciado por mí) servía un `@dashces/tokens` anterior en caché y solo veía un tema; las capturas finales se hicieron con uno propio en el 6007, ya detenido.

**Pruebas:** `npm test` → 608 en verde (101 archivos; las stories corren en `dashces-dark` y `dashces-light`), sin violaciones de a11y. Cobertura `packages/ui`: 99.45 % sentencias, 98.88 % ramas, 99.54 % funciones, 99.83 % líneas. Lint, typecheck, prettier, docs:check y build en verde.

## Paso 5: ajuste de Sidebar según referencia (2026-12-11 16:55)
- Pedido en revisión: acercar la Sidebar a `referencias/sidebar.jpg` sin cambiar el diseño general.
- Cada ítem lleva el ícono dentro de un círculo de 44 (`sidebar.item.icon-box.*`: fondo `surface-sunken` y hover `surface-raised`, los mismos semánticos de IconButton secondary). El actual se marca con el círculo invertido (`surface-inverse` / `text-inverse`) y el nombre en seminegrita; ya no hay fondo de fila. Colapsada, el ítem es solo el círculo.
- Logo, círculos, avatar del pie y botón de colapsar quedan en una misma columna (`brand.padding-x` 0, logo centrado en una caja de 44). El botón de colapsar usa el mismo círculo, no IconButton, para seguir redondo aunque un tema cambie `radius.control`.
- Tokens de componente: se quitan `item.padding-x`, `item.background-hover` y `item.active.background`; se agregan `item.padding-end`, `item.icon-box.{size,radius,background,background-hover,icon,icon-hover}` y `item.active.{icon-box-background,icon}`; `item.radius` pasa a `radius.pill`, `section.gap` a `space.2`. Sin semánticos nuevos.
- En los ejemplos, logo y avatar del pie usan Avatar `lg` (44), y el pie se muestra en todas las stories.
- **Pruebas:** `npm test` → 608 en verde. Cobertura `packages/ui`: 99.45 % sentencias, 98.89 % ramas, 99.54 % funciones, 99.84 % líneas. Lint, typecheck, docs:check y build en verde.

## Paso 6: capa para la IA — inicio (2026-12-11 17:07)
- Plan: reglas de `@dashces/eslint-plugin` para apps consumidoras; generador de `ai/DESIGN.md` siguiendo el formato abierto DESIGN.md (Google Labs, versión alpha: front matter YAML con tokens + secciones en orden fijo); skill generada desde la metadata, con una referencia por componente que incluye sus props (leídas de los tipos con la API de TypeScript); revisar en el depurador de manifiestos (`/manifests/components.html`) y en `/mcp` que el MCP de Storybook expone componentes y metadata.

## Paso 6: capa para la IA — fin (2026-12-11 17:30)
- **`@dashces/eslint-plugin`**: cinco reglas y `configs.recommended` (todas en error):
  - `no-arbitrary-values`: `p-[13px]`, y `x-(--var)` si la variable no es `--ds-*`.
  - `no-default-palette`: `bg-gray-800`, `text-white`.
  - `no-raw-colors`: hex, `rgb()`, `oklch()`, nombres CSS, en estilos inline y atributos SVG.
  - `no-style-values`: estilos inline con decisiones visuales.
  - `prefer-components`: `<button>`, `<table>`, `<input>`, `<select>`, `<textarea>`, `<dialog>` y `<progress>` sueltos, con el componente que toca.
  - Leen `className`/`class` y los helpers `clsx`, `cn`, `cva`, `tv`, etc.
  - Los patrones de Storybook se revisan con la configuración recomendada, como si fueran una app.
- **`npm run ai:generate`** (`scripts/generate-ai.mjs`) escribe `ai/`:
  - `DESIGN.md`: formato abierto DESIGN.md alpha. Front matter con los tokens de cada tema y tokens de componente mapeados a sus propiedades; secciones en el orden del formato.
  - `skills/dashces/`: `SKILL.md` con instalación, reglas e índice, más referencias que se cargan bajo demanda: una por componente con props desde los tipos, tokens y clases, código de los patrones, guía de temas y reglas de lint.
  - La página de Storybook "Guías/Reglas de lint".
  - `ai:check` va en CI y `ai/` queda fuera de prettier porque es generado.
- Nueva guía escrita a mano: "Guías/Uso con IA" (MCP, skill, DESIGN.md, plugin).
- **MCP de Storybook revisado** en `/mcp`, versión 11.0.5:
  - `docs-list` lista los 31 componentes, Tokens, Patrones, Comparación y las guías.
  - `docs-show` de un componente trae JSDoc, props, código de stories y el texto completo de su `.mdx`: cuándo usarlo y cuándo no, estados, reglas de color, tokens.
- **Depurador de manifiestos** (`/manifests/components.html`):
  - Marcaba 7 errores en las stories de TaskRow: `render: inGroup(...)` no es una función en línea y el manifiesto no puede extraer el código. Ahora cada `render` va escrito en línea.
  - Quedan dos avisos sin efecto. Tokens, Patrones y Comparación salen como "sin componente", porque no documentan uno. 20 snippets salen incompletos cuando usan datos o callbacks definidos fuera de la story.
  - El build estático publica `manifests/components.json` con las 34 entradas y su MDX.

**Decisiones**
- DESIGN.md sigue el formato abierto, para que lo lean herramientas que ya lo entienden: títulos de sección en inglés, como pide el formato, y contenido en español. Sus referencias `@skills/…` apuntan a la skill.
- Movimiento derivado de duración y curva: cambio de estado, entrada de elemento, entrada de superficie y giro.
- Las props salen de los tipos con la API de TypeScript, solo los miembros propios de cada `*Props`. El texto de uso sale de `.meta.ts`, que es la misma fuente que los `.mdx`.

**Problemas**
- El linter oficial (`npx @google/design.md lint`) no se corrió: descargar y ejecutar un paquete externo requiere aprobación. En su lugar, `scripts/test/ai.test.mjs` verifica:
  - las claves del front matter
  - los formatos de color, dimensión y tipografía
  - que cada `{referencia}` resuelva
  - el orden de las secciones
  - que existan las referencias `@`
  - los enlaces de la skill
- En dev con `docgenServer`, `/manifests/components.json` no existe (solo en el build); el MCP lo resuelve por su cuenta.
- El nombre en el manifiesto de `RecordTable` sale como `RecordTable<Company>` por el genérico de la story; es cosmético y se deja.

**Pruebas:** `npm test` → 692 en verde, 103 archivos:
- 76 del plugin
- 8 de `ai/`
- las stories en los dos temas, sin violaciones de a11y

Cobertura (`packages/ui` + plugin): 99 % sentencias, 97.72 % ramas, 99.59 % funciones, 99.73 % líneas. Del plugin solo: 94.89 / 87.23 / 100 / 98.46. Lint, typecheck, prettier, docs:check, ai:check y build en verde.

## Paso 6: validador oficial de DESIGN.md (2026-12-11 17:37)
- Con permiso, se corrió `npx @google/design.md lint ai/DESIGN.md` (v0.5.0).
- 2 errores: `rounded.none` valía `0` y el formato exige unidad en toda medida. El generador ahora escribe `0px` en radios, espaciado y tamaños, y `ai.test.mjs` exige la unidad (antes aceptaba el `0` suelto).
- Resultado: 0 errores, 59 advertencias `orphaned-tokens` y 1 info.
- Las advertencias son esperadas y no se corrigen:
  - Los componentes del formato solo describen fondo, texto, tipografía, radio, padding y tamaños, así que colores de gráfica, bordes, anillo de foco y scrim no tienen dónde referenciarse.
  - Los componentes apuntan al tema por defecto, así que todo `dashces-light` queda sin referencia.
- No se agrega a CI: sería una dependencia externa nueva; la prueba propia cubre la estructura.
- **Pruebas:** `ai` → 8 en verde; prettier, lint y ai:check en verde.

## Paso 7: publicación — inicio (2026-12-11 18:53)
- Decisiones del usuario: scope `@dashces` (crea la org en npm), repositorio público en GitHub, licencia MIT, publicación desde GitHub Actions al subir el tag (con provenance), `referencias/` visible, correo de los commits cambiado al noreply de GitHub antes del primer push.
- Plan: manifiestos listos para publicar (1.0.0, licencia, repositorio, acceso público); `release:check` que empaqueta los tarballs y los instala en una app Vite + Tailwind de prueba; modos de Chromatic por tema y job de Chromatic en CI; workflow de release por tag; CHANGELOG.
- Preparación local hecha:
  - Paquetes en 1.0.0 con licencia MIT y `publishConfig` público con provenance. `ui` depende de `tokens` con `^1.0.0` y declara `sideEffects: false`. El `LICENSE` de la raíz se copia a cada paquete en `prepack`.
  - `ui` sale con `'use client'` (banner de tsup): sin eso, importarlo desde un Server Component de Next.js falla por el contexto y los hooks.
  - `npm run release:check` (`scripts/pack-check.mjs`):
    - empaqueta los tres paquetes y revisa que cada tarball solo traiga lo que debe;
    - los instala en una app Vite + React + Tailwind v4 nueva;
    - corre `tsc` (con un `@ts-expect-error` que prueba que los tipos son reales) y `vite build`;
    - comprueba que el CSS trae los tokens, los temas y `.rounded-card-radius`, que solo existe dentro de Card. Eso prueba que `@source` encuentra las clases en `dist`;
    - carga el plugin con la configuración recomendada;
    - con un tag como argumento, exige que coincida con la versión.
  - Chromatic: un modo por tema, sacado de los tokens, y `pauseAnimationAtEnd`. Nuevo job `chromatic` en CI con TurboSnap (el build lleva `--stats-json`). Los cambios visuales se aprueban en el PR y `main` acepta su línea base.
  - `release.yml`: con un tag `v*`, corre CI completo (reutilizable con `workflow_call`), luego `release:check` con el tag, y publica los tres paquetes.
  - `CHANGELOG.md`.
  - `STORYBOOK_URL` en `scripts/config.mjs`: cuando tenga valor, la skill enlaza cada story.
- Validación: `npm test` → 692 en verde, cobertura 99 / 97.72 / 99.59 / 99.73. `release:check`, lint, typecheck, prettier, docs:check, ai:check y build en verde.
- Primer build de Chromatic (2026-12-12): Storybook publicado, 34 componentes, 165 stories y 330 capturas (dos temas).
  - Falló la play function de `Checkbox › Indeterminate`. `indeterminate` se aplicaba en un `useEffect`. En Vitest las pruebas esperan a que corran los efectos (`act`); en el navegador, la play function revisaba la casilla antes. Lo reproduje 5 de 5 veces con el build estático, escuchando los eventos de Storybook.
  - Arreglo: `useLayoutEffect`, que aplica el estado antes del primer pintado. Revisé las 165 stories en el build estático y todas pasan (Indeterminate, 8 de 8).
  - El paso de Chromatic recibe `storybookConfigDir`, que TurboSnap 2.0 no encontraba. TurboSnap se habilita hasta tener 10 builds desde CI.
  - `npm test` → 692 en verde.
- npm: el token es "stage only" (sin omitir 2FA). `release.yml` usa `npm stage publish --provenance` dentro de cada paquete, porque `npm stage` no entiende de workspaces. Las versiones se aprueban con 2FA en npmjs.com. La prueba en seco en local funcionó.
- Historial (2026-12-12), a pedido del usuario:
  - Se cambió el correo de autor y committer de los 14 commits a la dirección pública de GitHub, con `git filter-branch`, que conserva fechas y mensajes. El árbol final es idéntico al anterior.
  - Se subió con `--force-with-lease`. El repositorio era nuevo y nadie más lo había clonado.
  - Se descartó la dependencia `chromatic` instalada a mano: CI usa `chromaui/action`.
- Storybook público: https://main--6b1d6a55b8c116bd1e6df473.chromatic.com. CI y Chromatic pasaron en `main` y Chromatic tomó la línea base.
  - El servidor MCP responde en `/mcp` del Storybook publicado. `docs-list` y `docs-show` entregan la metadata completa; hubo un 502 aislado y los siguientes 3 intentos funcionaron.
  - La URL quedó en `STORYBOOK_URL`, en `homepage` de los paquetes, en sus READMEs, en la guía "Uso con IA" y en la skill. Las 155 ligas a stories de la skill existen en el `index.json` publicado.
  - `release:check v1.0.0` en verde.

## Paso 7: publicación — fin (2026-12-12 12:37)
- Tag `v1.0.0` sobre `f9e7981`. El workflow Release pasó: CI completo, `release:check v1.0.0` y `npm stage publish --provenance` de los tres paquetes. El usuario los aprobó con 2FA en npmjs.com.
- npm:
  - `@dashces/tokens`, `@dashces/ui` y `@dashces/eslint-plugin` en 1.0.0 (`latest`), con attestation de provenance (SLSA v1) y `repository` apuntando a su carpeta.
  - La ficha del paquete tardó ~1 min en aparecer después de aprobar.
  - Queda pública la versión `0.0.0-stage` que npm crea para los paquetes nuevos en staging.
- Instalación real desde npm: la misma app Vite + React + Tailwind v4 de `release:check`, con los paquetes del registro. `tsc` y `vite build` en verde; el CSS trae tokens, temas y las clases internas de Card (el `@source` funciona); el plugin reporta sus reglas.
- Storybook público con regresión visual: https://main--6b1d6a55b8c116bd1e6df473.chromatic.com, con su servidor MCP en `/mcp`.

**Decisiones**
- Publicación por etapas con un token "stage only": CI nunca publica solo y cada versión pasa por la 2FA de un maintainer. npm quitará en enero de 2027 la publicación directa con tokens que omiten 2FA.
- Versión común para los tres paquetes. `release:check` lo exige y además pide que el tag coincida con la versión.

**Problemas**
- La play function de `Checkbox › Indeterminate` fallaba solo en el navegador (Chromatic). Se corrigió con `useLayoutEffect`.
- Los tokens se compartieron por chat. El de npm se revocó y se reemplazó. El de Chromatic se recomienda regenerar en Manage → Configure y actualizar el secreto.
- `npm stage publish` no entiende de workspaces: corre dentro de cada paquete.

**Pendiente recomendado (fuera de este paso)**
- Pasar a trusted publishing (OIDC) para no depender de un token que caduca. El actual vence el 2026-12-19.
- Deprecar `0.0.0-stage`.

**Pruebas:** `npm test` → 692 en verde, 103 archivos, las stories en los dos temas, sin violaciones de a11y. Cobertura (`packages/ui` + plugin): 99 % sentencias, 97.72 % ramas, 99.59 % funciones, 99.73 % líneas. CI, Chromatic (330 capturas) y Release en verde.

## README del proyecto (2026-12-12 12:42)
- `README.md` en la raíz, a pedido del usuario. Cubre los paquetes, la instalación (CSS con `@source`, tema y fuente, ESLint), un ejemplo de uso, el uso con IA (MCP del Storybook público, skill, DESIGN.md), los temas propios, el desarrollo y cómo publicar.
- En Next.js, los íconos y callbacks no pueden pasar de un Server Component a uno de cliente. El README declara la navegación en un archivo con `'use client'`.
- Los dos ejemplos de código se compilaron (`tsc` y `vite build`) contra los paquetes publicados en npm, y el de uso pasa `@dashces/eslint-plugin`. Las clases que usan existen en el CSS final.

## Corrección de desbordes en tarjetas (2026-12-27 18:05)
- A pedido del usuario: tarjetas que se desbordaban, sobre todo `Card › LongTexts`, y su lectura difícil. Se midieron las stories en el navegador a 560, 320 y 240 de ancho.
- `CardHeader`: el valor pasa de `display` a `headline` cuando su bloque mide menos de 288 (container query, sin tokens nuevos). Afecta también a `StatCard`. Más aire entre valor y subtítulo, y antes del divisor cuando el pie va justo después.
- `Button` y `SignalBadge`: no pasan del ancho de su contenedor; el texto se corta con "…".
- `SegmentedControl` baja de línea si no cabe; los campos se encogen; `Timeline` ajusta la hora; `StageStepper` ya no encima la etiqueta actual con la siguiente.
- Las palabras muy largas se parten en Card, DealCard, HeroPanel, PageHeader, Drawer, Timeline y Toast.
- Story nueva `Card › Narrow`, que comprueba que el monto y el botón no se salen.
- `npm test` → 694 en verde; cobertura 99 % sentencias, 97.74 % ramas, 99.59 % funciones, 99.73 % líneas. Lint y typecheck en verde.

## Tema claro con la marca de dashces-dark (2026-12-27 18:19)
- A pedido del usuario: `dashces-light` deja de ser la prueba de rebranding (IBM Plex Sans, cobalto, radios menores) y pasa a ser la versión clara de `dashces-dark`: misma fuente, radios, grises neutros y ámbar #F5B24A.
- Tokens nuevos: `color.accent-text`, aprobado por el usuario (en light, ámbar oscuro #966000, porque #F5B24A da ~1.8:1 sobre blanco), y `color.text-on-accent`, necesario para el texto de la pill ámbar del embudo. En dark no cambia ningún valor.
- Texturas: el orden se define por contraste (de mayor a menor), no por claridad; en light la tinta es oscura.
- Se quitaron los primitivos sin uso (stone, cobalt, plex, radius 2/8/12) y `@fontsource/ibm-plex-sans`.
- Pruebas nuevas en tokens: light solo difiere de dark en colores, y contraste AA de los textos en cada tema.
- `npm test` → 696 en verde en los dos temas, sin violaciones de a11y; cobertura 99 % sentencias, 97.74 % ramas. Lint, typecheck, docs:check y ai:check en verde.

## Jerarquía de textos (2026-12-27 18:30)
- A pedido del usuario: `card.header.label.text` pasa de `text-muted` a `text` en los dos temas.
- `dashces-light`: `text-muted` de #525252 a #6B6B6B y `text-faint` de #666666 a #707070, para distinguir texto primario y secundario. #6B6B6B da 4.7:1 sobre `canvas`, casi en el límite AA (4.5:1).

## Versión 1.1.0 preparada (2026-12-27 19:22)
- Los tres paquetes en 1.1.0 y `CHANGELOG` al día, en la rama `release/1.1.0`. `release:check v1.1.0` en verde. Falta fusionar a `main`, subir el tag `v1.1.0` y aprobar en npm.
- El token de npm vencía el 2026-12-19: hay que renovar el secreto `NPM_TOKEN` antes del tag.
