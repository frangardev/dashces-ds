import type { ComponentMeta } from '../../meta/types';

export const textureDefsMeta: ComponentMeta = {
  name: 'TextureDefs',
  category: 'gráfica',
  status: 'beta',
  summary:
    'Texturas de gráficas generadas desde los tokens: `TextureDefs` define los `<pattern>` SVG y `TextureSwatch` muestra una textura suelta (leyendas, fundamentos).',
  whenToUse: [
    'Construir una gráfica nueva del sistema que distinga categorías o etapas: rellena cada forma con `fill={textureFill(id, textureFor(i))}`.',
    'Mostrar en una leyenda la textura de una rebanada o etapa: `TextureSwatch` junto al nombre ("Contacto directo").',
    'Documentar o previsualizar las texturas de un tema nuevo.',
  ],
  whenNotToUse: [
    { situation: 'Mostrar un embudo de ventas por etapa.', use: 'FunnelChart (ya trae sus texturas)' },
    { situation: 'Mostrar el reparto de leads por fuente.', use: 'PieChart con ChartLegend' },
    { situation: 'Distinguir estados de una empresa (sin contacto, cliente…).', use: 'StatusLabel' },
    { situation: 'Decorar un fondo o una tarjeta.', use: 'Nada: las texturas solo codifican datos' },
  ],
  anatomy: [
    { part: 'Fondo', description: 'Rectángulo del mosaico en `chart.texture.N.base`.' },
    {
      part: 'Tinta',
      description:
        'Líneas, cuadrícula o puntos en `chart.texture.N.ink`. Forma, separación, grosor, ángulo y radio salen de `chart.texture.N.*`, que apuntan a `texture.N.*` del tema.',
    },
    { part: 'Muestra (TextureSwatch)', description: 'SVG de 14 × 14 con radio de muestra que repite una textura.' },
  ],
  variants: [
    {
      name: 'lines',
      description: 'Líneas paralelas con ángulo (0 horizontales, 90 verticales, 45 = /).',
      whenToChoose: 'La define el tema, no el componente.',
    },
    { name: 'crosshatch', description: 'Cuadrícula de líneas.', whenToChoose: 'La define el tema.' },
    { name: 'dots', description: 'Puntos.', whenToChoose: 'La define el tema.' },
    { name: 'TextureSwatch size="sm"', description: '14 × 14, radio de muestra.', whenToChoose: 'Leyendas y listas.' },
    {
      name: 'TextureSwatch size="fill"',
      description: 'Ancho completo; el alto lo da className (h-32).',
      whenToChoose: 'Fundamentos, vistas previas de tema.',
    },
  ],
  states: [
    { name: 'default', description: 'Las texturas van de la de mayor contraste (1) a la de menor (7).' },
    { name: 'cambio de tema', description: 'Al cambiar `data-theme`, colores y geometría se actualizan solos.' },
    {
      name: 'sin CSS del tema',
      description: 'Si las variables aún no cargan (render en servidor, pruebas), usa la geometría del tema por defecto.',
    },
    { name: 'textura fuera de rango', description: '`TextureDefs` ignora números menores que 1 o mayores que `textureCount`.' },
  ],
  behavior: {
    mouse: ['No es interactivo.'],
    keyboard: [{ keys: '—', action: 'Sin paradas de teclado.' }],
  },
  content: [
    'La textura nunca es el único lugar donde se lee una categoría: siempre hay un nombre al lado (leyenda, etiqueta de etapa).',
    'Usa las texturas en orden (`textureFor(i)`): la primera categoría o etapa lleva la de mayor contraste.',
    'Máximo `textureCount` (7) categorías por gráfica. Si hay más, agrupa las menores en "Otras".',
  ],
  accessibility: {
    role: '`TextureDefs`: ninguno (son definiciones). `TextureSwatch`: decorativa (`aria-hidden`) o `img` si recibe `label`.',
    accessibleName: '`TextureSwatch`: `label`, solo cuando la muestra está sola, sin texto al lado.',
    keyboard: 'Sin paradas.',
    announcements: 'Ninguno: el dato lo da el texto de la leyenda o la tabla de la gráfica.',
    notes: ['La textura distingue categorías sin depender del color, también para personas con daltonismo y en impresión en grises.'],
  },
  colorRules: {
    accent: 'Nunca. Las texturas son grises; el accent de una gráfica va en un solo dato (pill o celda), no en el relleno.',
    danger: 'Nunca.',
  },
  tokens: [
    { name: 'chart.texture.N.ink / base', description: 'Tinta y fondo de cada textura (apuntan a `color.chart-N-*`).' },
    {
      name: 'chart.texture.N.kind / spacing / stroke-width / angle / dot-radius',
      description: 'Geometría en unidades del SVG (apuntan a `texture.N.*` del tema).',
    },
    { name: 'texture-swatch.size / radius', description: 'Tamaño y radio de la muestra sm.' },
  ],
  composition: [
    'Dentro de un `<svg>`: `<TextureDefs idPrefix={useId()} />` y formas con `fill={textureFill(id, n)}`.',
    'En leyendas: `TextureSwatch` + nombre, con la misma textura que su forma.',
    'Lo usan por dentro FunnelChart, PieChart y ChartLegend.',
  ],
  doAndDont: [
    {
      do: 'Asignar texturas por orden de la serie con `textureFor(i)`, y fijar `texture` si un filtro quita categorías.',
      dont: 'Elegir texturas "bonitas" a mano para cada gráfica.',
    },
    { do: 'Acompañar cada textura con su nombre.', dont: 'Usar la textura como único indicador de la categoría.' },
    { do: 'Crear un tema nuevo cambiando `texture.N.*` y `color.chart-N-*`.', dont: 'Dibujar un `<pattern>` SVG fijo en una gráfica.' },
  ],
  examples: [
    { storyId: 'graficas-texturedefs--todas', description: 'Las siete texturas del tema activo.' },
    { storyId: 'graficas-texturedefs--muestras-en-lista', description: 'TextureSwatch sm junto a nombres.' },
    { storyId: 'graficas-texturedefs--defs-en-svg', description: 'TextureDefs dentro de un SVG propio.' },
  ],
  relatedComponents: ['FunnelChart', 'PieChart', 'ChartLegend'],
};
