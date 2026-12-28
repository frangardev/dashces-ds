import type { ComponentMeta } from '../../meta/types';

export const pieChartMeta: ComponentMeta = {
  name: 'PieChart',
  category: 'gráfica',
  status: 'beta',
  summary:
    'Gráfica de pastel con una textura por categoría, acompañada de `ChartLegend`: una tabla que repite la textura, nombra cada categoría y da sus valores.',
  whenToUse: [
    'Reparto de un total entre pocas categorías sin orden: leads por fuente, oportunidades por industria.',
    'Cuando importa la proporción a simple vista y la leyenda da las cifras exactas.',
    '`ChartLegend` también sirve sola como leyenda de otra gráfica con texturas.',
  ],
  whenNotToUse: [
    { situation: 'Etapas con orden (proceso de venta).', use: 'FunnelChart' },
    { situation: 'Comparar valores muy parecidos o más de 7 categorías.', use: 'RecordTable (o agrupa las menores en "Otras")' },
    { situation: 'Dos categorías o un solo porcentaje contra una meta.', use: 'StatCard o ProgressBar' },
    { situation: 'Cambio en el tiempo.', use: 'Una gráfica de línea (aún no existe en el sistema)' },
  ],
  anatomy: [
    { part: 'Rebanadas', description: 'Desde las 12 en punto, en sentido del reloj y en el orden de `data`; cada una con su textura.' },
    { part: 'Separador', description: 'Corte del color de la tarjeta entre rebanadas (`pie-chart.separator`).' },
    { part: 'Tabla oculta', description: 'Categoría, cantidad y porcentaje para lector de pantalla (`dataTable`).' },
    {
      part: 'ChartLegend',
      description: 'Tabla visible: muestra de textura + categoría y columnas de valores. Una celda puede ir en accent.',
    },
  ],
  variants: [
    {
      name: 'con leyenda',
      description: '`legend={<ChartLegend … />}` bajo el pastel.',
      whenToChoose: 'Casi siempre: la leyenda nombra las texturas.',
    },
    { name: 'sin leyenda', description: 'Solo el pastel.', whenToChoose: 'Muy pocas categorías ya nombradas en el texto de al lado.' },
    {
      name: 'ChartLegend con highlight',
      description: 'Una celda en `accent-text` y seminegrita.',
      whenToChoose: 'El dato clave de la tarjeta: "Referido cierra 40% de sus leads".',
    },
  ],
  states: [
    { name: 'default', description: 'Rebanadas texturizadas separadas por el color de la tarjeta.' },
    { name: 'una categoría', description: 'Círculo completo con su textura.' },
    { name: 'sin datos (total en cero)', description: 'Círculo en `pie-chart.empty`; la tabla oculta dice "—" en porcentaje.' },
    { name: 'categoría en cero', description: 'No se dibuja, pero sigue en la leyenda y en la tabla con "0".' },
    { name: 'angosto', description: 'Se encoge con el contenedor hasta su diámetro máximo (`pie-chart.size`).' },
  ],
  behavior: {
    mouse: ['No es interactiva.', 'Se redibuja al cambiar de tamaño (ResizeObserver).'],
    keyboard: [{ keys: '—', action: 'Sin paradas de teclado.' }],
  },
  content: [
    'Nombres de categoría en mayúscula inicial: "Contacto directo", "Contenido en LinkedIn".',
    'En la leyenda, cifras ya formateadas: "11", "9%"; "—" cuando no hay dato (0 leads → sin tasa de cierre).',
    'Encabezados de leyenda cortos: "Fuente", "Leads", "Cierre".',
    'Explica el hallazgo en CardFooter: "Referido cierra 40% de sus leads, 4.4 veces más que contacto directo."',
  ],
  accessibility: {
    role: '`img` en el pastel; tabla oculta al lado. ChartLegend es una `table` con encabezados de fila y columna.',
    accessibleName: '`label` ("Leads por fuente"); `caption` en ChartLegend.',
    keyboard: 'Sin paradas.',
    announcements:
      'La tabla oculta lee categoría, cantidad y porcentaje. Si hay ChartLegend con las mismas cantidades, usa `dataTable={false}` para no repetir.',
    notes: ['La textura de la leyenda es decorativa: la categoría se lee por su nombre.'],
  },
  colorRules: {
    accent: 'Nunca en las rebanadas. Solo en UNA celda de ChartLegend (`highlight`), y solo si la tarjeta no usa accent en otra parte.',
    danger: 'Nunca.',
  },
  tokens: [
    { name: 'pie-chart.size / inset', description: 'Diámetro máximo y margen del círculo.' },
    { name: 'pie-chart.separator / separator-width', description: 'Corte entre rebanadas.' },
    { name: 'pie-chart.empty', description: 'Círculo sin datos.' },
    { name: 'pie-chart.gap / padding-*', description: 'Espacio con la leyenda y aire alrededor.' },
    { name: 'chart-legend.header.* / cell.*', description: 'Tipografía, color y espaciado de la leyenda.' },
    { name: 'chart-legend.divider / divider-width / swatch-gap', description: 'Líneas entre filas y espacio de la muestra.' },
    { name: 'chart-legend.highlight.*', description: 'Celda del dato clave.' },
    { name: 'texture-swatch.*, chart.texture.N.*', description: 'Muestras y texturas.' },
  ],
  composition: [
    'Dentro de Card: CardHeader ("Leads por fuente", valor "28", subtítulo "leads nuevos"), PieChart con ChartLegend en `legend` y CardFooter con el hallazgo.',
    'Mismo orden en `data` y en `items` para que las texturas coincidan; si un filtro quita categorías, fija `texture` en ambos.',
    'En una columna de 1/3 junto al FunnelChart.',
  ],
  doAndDont: [
    { do: 'Agrupar en "Otras" lo que pase de 7 categorías.', dont: 'Repetir texturas en un pastel de 10 rebanadas.' },
    { do: 'Marcar en la leyenda la mejor tasa de cierre.', dont: 'Pintar una rebanada de accent.' },
    {
      do: 'Usar `dataTable={false}` cuando la leyenda ya da las cantidades.',
      dont: 'Leer los mismos datos dos veces al lector de pantalla.',
    },
  ],
  examples: [
    { storyId: 'graficas-piechart--leads-por-fuente', description: 'Pastel con leyenda en una Card, como la referencia.' },
    { storyId: 'graficas-piechart--sin-leyenda', description: 'Solo el pastel, con tabla oculta.' },
    { storyId: 'graficas-piechart--una-categoria', description: 'Una sola categoría: círculo completo.' },
    { storyId: 'graficas-piechart--sin-datos', description: 'Total en cero.' },
    { storyId: 'graficas-piechart--angosto', description: 'Se encoge con el contenedor.' },
    { storyId: 'graficas-piechart--leyenda-sola', description: 'ChartLegend con una celda resaltada.' },
  ],
  relatedComponents: ['ChartLegend', 'FunnelChart', 'Card', 'TextureDefs', 'RecordTable'],
};
