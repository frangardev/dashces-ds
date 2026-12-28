# Cambios

Los tres paquetes se publican juntos con la misma versión.

## 1.1.0

### `@dashces/tokens`

- `dashces-light` ahora es la versión clara de `dashces-dark`: Inter Tight, los mismos radios, grises neutros y el mismo ámbar. **Cambia su apariencia:** antes usaba IBM Plex Sans, accent cobalto y radios menores.
- Tokens nuevos `color.accent-text` (accent como texto) y `color.text-on-accent` (texto sobre un relleno accent). En `dashces-dark` no cambia ningún valor. Para texto usa `text-accent-text` en vez de `text-accent`, que no se lee sobre blanco.

### `@dashces/ui`

- El título `label` de CardHeader (y de StatCard) usa `text` en vez de `text-muted`, para separarlo del subtítulo.
- Los montos de CardHeader y StatCard, los botones, las señales y otros textos largos ya no se salen de su contenedor.

## 1.0.0

Primera versión pública.

### `@dashces/tokens`

- Tokens en formato DTCG 2025.10, en tres capas: primitivos, semánticos (un tema es un conjunto de semánticos) y de componente.
- Temas `dashces-dark` (por defecto) y `dashces-light`, aplicados con `data-theme`.
- `theme.css`: variables de todos los temas más el `@theme` de Tailwind v4, que reemplaza la paleta, el espaciado, los radios y la tipografía por defecto.
- `themes/<tema>.css`: un CSS por tema que solo redefine variables.
- Tokens en TypeScript (`@dashces/tokens`) y los tokens de componente que se leen desde JS, como la geometría de las texturas (`@dashces/tokens/runtime`).

### `@dashces/ui`

31 componentes React 19, con JSDoc en cada prop y metadata de uso (`buttonMeta`, `cardMeta`… del tipo `ComponentMeta`):

- **Base:** Avatar, Button, Checkbox, FilterTabs, IconButton, Input, ProgressBar, SearchInput, SegmentedControl, Select, SignalBadge, StatusLabel, TaskCheck, Textarea.
- **Compuestos:** Card, Drawer, EmptyState, HeroPanel, KanbanBoard, RecordTable, StageStepper, StatCard, TaskRow, Timeline, Toast.
- **Gráficas:** FunnelChart, PieChart, TextureDefs. Las categorías se distinguen con texturas que se arman leyendo tokens.
- **Estructura:** AppShell, PageHeader, Sidebar.

El bundle se marca con `'use client'` para usarlo en Next.js (App Router).

### `@dashces/eslint-plugin`

Reglas para las apps que usan el sistema: `no-arbitrary-values`, `no-default-palette`, `no-raw-colors`, `no-style-values` y `prefer-components`, más la configuración `recommended`.
