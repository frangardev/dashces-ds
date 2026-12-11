# Plan de trabajo

Un paso a la vez. Al terminar cada uno: commit, resumen con el resultado de `npm test` y la cobertura, y esperar revisión. Empieza el paso 1 en modo plan: explora la carpeta, propón cómo lo harás y espera el visto bueno.

## Paso 1: base

- Monorepo con npm workspaces, scripts compatibles con Windows.
- Tokens reorganizados en tres capas (primitivos, semánticos y de componente) a partir de `crm.tokens.json`, sin cambiar valores. Tema `dashces-dark`.
- Pipeline de tokens: CSS de variables por tema, `@theme` de Tailwind v4 y tokens en TS. Usa Style Dictionary si soporta el formato de color de DTCG 2025.10 (objetos con `colorSpace` y `components`); si no, un script propio. Explica la elección.
- Lint interno que prohíbe valores sueltos en los componentes.
- Infraestructura de pruebas (Vitest, addon-vitest, a11y como error, cobertura) y CI.
- Tipo `ComponentMeta` y el generador `docs:generate`.
- Storybook funcionando, con selector de tema en la barra y una sección de fundamentos: colores, tipografía, espaciado, radios y texturas, todo leído de los tokens.
- `docs/bitacora.md` iniciada.
- Como prueba del flujo completo, construye solo `Button` con su carpeta de 6 archivos.

## Paso 2: componentes base

`IconButton` (circular) · `Input`, `SearchInput`, `Select`, `Textarea` · `Checkbox` (cuadrado, para tablas) · `TaskCheck` (circular: pendiente, vencida, completada) · `Avatar` (iniciales) · `StatusLabel` (punto + texto, en grises: sin contacto, con contacto, en proceso, cliente, descartada) · `SignalBadge` (contorno y texto `accent`) · `SegmentedControl` · `FilterTabs` (con conteo) · `ProgressBar` (relleno `accent`)

`Button` ya existe: primary con fondo `surface-inverse`, secondary y ghost; tamaños md y sm; con ícono; disabled y loading.

## Paso 3: componentes compuestos

`Card` + `CardHeader` (etiqueta, valor grande, subtítulo, acciones) + `CardFooter` · `HeroPanel` (bloque `surface-raised` dentro de una tarjeta) · `StatCard` · `TaskRow` + `TaskGroup` (exactamente como `referencias/widget-proximos-pasos.jpg`) · `RecordTable` (columnas configurables, selección, acción por fila, estado vacío, scroll horizontal en pantallas angostas) · `StageStepper` · `Timeline` · `KanbanBoard` + `DealCard` · `Drawer` · `Toast` · `EmptyState`

## Paso 4: gráficas

- `TextureDefs` + `TextureSwatch`: texturas generadas desde los tokens.
- `FunnelChart`, como en `referencias/direccion-visual.html`: textura por etapa, pill de conversión y `highlight` para marcar con `accent` la mayor caída.
- `PieChart` + `ChartLegend`: textura por rebanada, y la leyenda repite la textura.

Ambas son responsivas (ResizeObserver), con `role="img"`, `aria-label` y una tabla de datos accesible para lectores de pantalla.

## Paso 5: estructura, patrones y prueba de temas

- `AppShell`, `Sidebar` (navegación con íconos), `PageHeader`.
- Sección "Patrones" en Storybook con composiciones armadas solo con componentes: widget de próximos pasos, tarjeta con embudo, tabla con filtros.
- **Prueba de rebranding:** crea un segundo tema solo con tokens (por ejemplo claro, con otra tipografía, otro acento y radios menores) y comprueba que todos los componentes y patrones se ven bien sin cambiar una línea de componente. Documenta en Storybook cómo crear un tema nuevo.

## Paso 6: capa para la IA

- Reglas de `@dashces/eslint-plugin` para apps consumidoras: sin hex, sin valores arbitrarios, usar componentes del sistema en vez de elementos sueltos (`<button>`, `<table>`).
- Generador de `ai/DESIGN.md` a partir de los tokens y la metadata.
- Skill de uso del sistema, generada a partir de la metadata.
- Confirmar en el depurador de manifiestos que el MCP de Storybook expone componentes y metadata.

## Paso 7: publicación

- Versión 1.0.0 de los paquetes en npm.
- Storybook público en Chromatic, con regresión visual activa.
- Tag `v1.0.0`.
