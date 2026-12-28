import type { ComponentMeta } from '../../meta/types';

export const funnelChartMeta: ComponentMeta = {
  name: 'FunnelChart',
  category: 'gráfica',
  status: 'beta',
  summary:
    'Embudo de etapas de venta: cada etapa con su textura, su cantidad, su conversión desde la anterior en una pill y su nombre; la mayor caída se marca con accent.',
  whenToUse: [
    'Mostrar cuántas empresas u oportunidades llegan a cada etapa del proceso de venta (Identificadas → Con contacto → … → Ganada).',
    'Encontrar dónde se pierde más gente: la pill en accent señala la etapa con menor conversión.',
    'Pieza principal de un tablero comercial, en una Card a dos tercios del ancho.',
  ],
  whenNotToUse: [
    { situation: 'Categorías sin orden (leads por fuente).', use: 'PieChart con ChartLegend' },
    { situation: 'Ver en qué etapa está una sola oportunidad.', use: 'StageStepper' },
    { situation: 'Mover oportunidades entre etapas.', use: 'KanbanBoard' },
    { situation: 'Un solo número de conversión total.', use: 'StatCard o el valor de CardHeader' },
    { situation: 'Más de 7 etapas.', use: 'Agrupa etapas o usa RecordTable' },
  ],
  anatomy: [
    {
      part: 'Forma',
      description:
        'Un tramo recto por etapa unido por curvas; su grosor es proporcional a la cantidad. Contorno en `funnel-chart.outline`.',
    },
    { part: 'Textura por etapa', description: 'Etapa 1 con la textura de mayor contraste, la última con la de menor (`textureFor(i)`).' },
    { part: 'Divisores', description: 'Línea entre etapas: fina por fuera de la forma, corte del color de la tarjeta por dentro.' },
    { part: 'Cantidad', description: 'Arriba de cada etapa, estilo `title`, cifras tabulares.' },
    { part: 'Pill de conversión', description: 'Al centro: % que pasa desde la anterior. Clara sobre la textura; en accent la resaltada.' },
    {
      part: 'Nombre de la etapa',
      description: 'Abajo, `caption` en `text-muted`; se recorta con "…" y muestra el nombre completo al pasar el mouse.',
    },
    { part: 'Tabla oculta', description: 'Etapa, cantidad y conversión, para lector de pantalla.' },
  ],
  variants: [
    {
      name: 'highlight="largest-drop"',
      description: 'La pill de la etapa con menor conversión va en accent.',
      whenToChoose: 'Por defecto: el embudo existe para encontrar esa caída.',
    },
    {
      name: 'highlight={índice}',
      description: 'Resalta la etapa indicada.',
      whenToChoose: 'La vista habla de otra etapa (la meta del mes está en Propuesta).',
    },
    { name: 'highlight="none"', description: 'Todas las pills claras.', whenToChoose: 'El widget ya usa accent en otra cosa.' },
  ],
  states: [
    { name: 'default', description: 'Etapas con textura, pills claras y una en accent.' },
    {
      name: 'etapa en cero',
      description: 'La forma conserva un grosor mínimo (`funnel-chart.min-thickness`) para seguir viéndose; la cantidad dice "0".',
    },
    { name: 'etapa anterior en cero', description: 'La conversión no se puede calcular: la pill muestra "—".' },
    {
      name: 'angosto',
      description:
        'Por debajo de `funnel-chart.min-width` hace scroll horizontal; el contenedor se vuelve una región enfocable con el nombre de la gráfica.',
    },
    { name: 'nombres largos', description: 'Se recortan con "…" dentro de su columna.' },
    { name: 'cambio de tema', description: 'Colores, texturas y geometría se recalculan solos.' },
  ],
  behavior: {
    mouse: ['No es interactiva. Al pasar sobre un nombre recortado se ve completo.', 'Se redibuja al cambiar de tamaño (ResizeObserver).'],
    keyboard: [
      { keys: 'Tab', action: 'Solo si hace scroll: enfoca el contenedor.' },
      { keys: 'Flechas ← →', action: 'Con el contenedor enfocado, desplaza el embudo.' },
    ],
  },
  content: [
    'Nombres de etapa cortos, en mayúscula inicial: "Con contacto", "Diagnóstico", "Ganada".',
    'Las cantidades se muestran con separador de miles de México: "1,240".',
    'Las conversiones se redondean a entero: "39%". La primera etapa muestra "100%".',
    'Explica el embudo con CardHeader ("7.5% de las empresas identificadas terminan en venta · 3 de 40") y la caída en CardFooter ("La mayor caída está en Conversación: solo 9 de 22 avanzan (41%)."). Calcula ese texto con `getFunnelSteps` y `getLargestDrop`.',
    'Avisa qué significa el %: "% = pasan desde la etapa anterior" en las acciones del encabezado.',
  ],
  accessibility: {
    role: '`img` en el área dibujada; tabla de datos oculta (`sr-only`) al lado.',
    accessibleName: '`label` ("Embudo de ventas por etapa"); también es el título de la tabla.',
    keyboard: 'Sin paradas, salvo el contenedor cuando hace scroll horizontal.',
    announcements: 'La tabla da etapa, cantidad y conversión; la etapa resaltada lleva "(mayor caída)" o `highlightLabel`.',
    notes: ['Las etapas se distinguen por textura y por nombre, nunca solo por color.'],
  },
  colorRules: {
    accent: 'Solo en la pill de UNA etapa (`highlight`). Si el widget ya usa accent, pon `highlight="none"`.',
    danger: 'Nunca. Una caída no es un error ni algo vencido.',
  },
  tokens: [
    {
      name: 'funnel-chart.min-width / min-height / margin-top / margin-x',
      description: 'Ancho mínimo antes del scroll y alto mínimo; el área crece si la tarjeta es más alta.',
    },
    {
      name: 'funnel-chart.plateau / min-thickness / shape-gap',
      description: 'Geometría: tramo recto por etapa (0–1), grosor mínimo y aire con los textos.',
    },
    { name: 'funnel-chart.outline / divider / separator (+ -width)', description: 'Contorno y divisores.' },
    { name: 'funnel-chart.divider-inset', description: 'Distancia de los divisores a los bordes.' },
    { name: 'funnel-chart.stage.padding-top / padding-bottom', description: 'Aire arriba de la cantidad y abajo del nombre.' },
    { name: 'funnel-chart.value.* / label.*', description: 'Tipografía y color de cantidad y nombre.' },
    { name: 'funnel-chart.pill.* / pill.highlight.*', description: 'Pill de conversión y su versión resaltada.' },
    { name: 'chart.texture.N.*', description: 'Texturas de las etapas.' },
  ],
  composition: [
    'Dentro de Card: CardHeader (etiqueta, valor de conversión total, subtítulo y "% = pasan desde la etapa anterior" en acciones), FunnelChart y CardFooter con la caída y un enlace "Ver 13 detenidas en Contactado".',
    'Arriba del tablero, un SegmentedControl de periodo ("Este mes", "3 meses", "Este año") cambia `stages`.',
    'Junto a una Card con PieChart en una rejilla de 2/3 + 1/3.',
  ],
  doAndDont: [
    { do: 'Dejar que `largest-drop` marque la caída y explicarla en el pie.', dont: 'Pintar varias pills en accent.' },
    { do: 'Usar el mismo orden de etapas que el KanbanBoard y el StageStepper.', dont: 'Ordenar las etapas por cantidad.' },
    { do: 'Nombres cortos: "Diagnóstico".', dont: 'Nombres largos: "Diagnóstico de necesidades del cliente".' },
  ],
  examples: [
    { storyId: 'graficas-funnelchart--ventas', description: 'Embudo de 7 etapas en una Card, como la referencia.' },
    { storyId: 'graficas-funnelchart--por-periodo', description: 'Cambiar el periodo con SegmentedControl.' },
    { storyId: 'graficas-funnelchart--etapa-resaltada', description: 'Resaltar una etapa por índice.' },
    { storyId: 'graficas-funnelchart--sin-resaltado', description: 'Sin accent.' },
    { storyId: 'graficas-funnelchart--etapas-en-cero', description: 'Etapas en cero y conversión sin dato.' },
    { storyId: 'graficas-funnelchart--pocas-etapas', description: 'Tres etapas.' },
    { storyId: 'graficas-funnelchart--angosto', description: 'Scroll horizontal en pantallas angostas.' },
  ],
  relatedComponents: ['Card', 'PieChart', 'StageStepper', 'KanbanBoard', 'SegmentedControl', 'TextureDefs'],
};
