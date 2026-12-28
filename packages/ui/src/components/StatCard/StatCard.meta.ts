import type { ComponentMeta } from '../../meta/types';

export const statCardMeta: ComponentMeta = {
  name: 'StatCard',
  category: 'compuesto',
  status: 'beta',
  summary: 'Tarjeta de un indicador (KPI): etiqueta, valor grande, subtítulo y tendencia respecto al periodo anterior.',
  whenToUse: [
    'Fila de indicadores arriba de un tablero: ventas del trimestre, tasa de cierre, leads nuevos, tareas vencidas.',
    'Un dato que se lee de un vistazo y se compara con el periodo anterior.',
  ],
  whenNotToUse: [
    { situation: 'El dato necesita una gráfica para entenderse.', use: 'Card con CardHeader y la gráfica' },
    { situation: 'Una frase de estado del día ("Hoy tienes 4 pendientes").', use: 'HeroPanel' },
    { situation: 'Avance hacia una meta con barra.', use: 'ProgressBar dentro de Card o HeroPanel' },
  ],
  anatomy: [
    { part: 'Etiqueta', description: 'Qué mide, en `text`. Es el nombre de la tarjeta.' },
    { part: 'Valor', description: '`display` (44 bold), cifras tabulares. En `accent-text` solo con `highlight`.' },
    { part: 'Subtítulo', description: 'Explica el valor: "de $1,500,000 de meta".' },
    { part: 'Tendencia', description: 'Flecha + texto del cambio. Color según el efecto en el negocio.' },
    { part: 'Acciones y pie', description: 'Opcionales: IconButton "Ver detalle" y una nota en CardFooter.' },
  ],
  variants: [
    { name: 'trend up', description: 'Flecha arriba en `text` (positivo por defecto).', whenToChoose: 'Subió algo bueno: ventas, leads.' },
    {
      name: 'trend down',
      description: 'Flecha abajo en `danger` (negativo por defecto).',
      whenToChoose: 'Bajó algo bueno: tasa de cierre.',
    },
    {
      name: 'sentiment="positive" con down',
      description: 'Flecha abajo en `text`.',
      whenToChoose: 'Bajó algo malo: tareas vencidas, tiempo de respuesta.',
    },
    { name: 'trend flat', description: 'Raya en `text-muted`.', whenToChoose: 'Sin cambio relevante.' },
    {
      name: 'highlight',
      description: 'Valor en `accent-text`.',
      whenToChoose: 'El dato clave de la vista. Máximo una StatCard resaltada por vista.',
    },
  ],
  states: [
    { name: 'default', description: 'Caja de Card con encabezado y tendencia.' },
    { name: 'sin tendencia', description: 'Solo etiqueta, valor y subtítulo.' },
    { name: 'valor en cero', description: 'Se muestra "0", nunca vacío; el subtítulo da el contexto.' },
  ],
  behavior: {
    mouse: ['No es interactiva; solo sus acciones.'],
    keyboard: [{ keys: 'Tab', action: 'Llega a las acciones del encabezado y del pie.' }],
  },
  content: [
    'Etiqueta corta y concreta: "Ventas del trimestre", no "Ventas".',
    'Montos con signo y comas: "$1,240,000". Porcentajes con punto decimal: "7.5%".',
    'La tendencia dice cuánto y contra qué: "+12% vs. trimestre anterior". Usa el signo menos tipográfico: "−2.1 puntos".',
  ],
  accessibility: {
    role: '`region` (Card).',
    accessibleName: 'La etiqueta.',
    keyboard: 'Sin paradas propias.',
    announcements: 'La tendencia se lee como texto; la flecha es decorativa, por eso el texto debe decir "+" o "−".',
  },
  colorRules: {
    accent: 'Solo con `highlight`, para el dato clave de toda la vista; nunca en un widget que ya use accent.',
    danger: 'Solo en la tendencia negativa para el negocio.',
    notes: ['La tendencia positiva nunca es verde: se ve en `text`, con contraste alto.'],
  },
  tokens: [
    { name: 'stat-card.trend.positive / negative / flat', description: 'Colores de la tendencia.' },
    { name: 'stat-card.trend.typography / icon-size / icon-stroke-width', description: 'Texto e ícono de la tendencia.' },
    { name: 'stat-card.trend-gap / padding-bottom', description: 'Espaciado.' },
    { name: 'stat-card.value-accent', description: 'Color del valor resaltado.' },
    { name: 'card.*', description: 'La caja y el encabezado vienen de Card.' },
  ],
  composition: [
    'En una fila de 3 o 4 StatCard con el mismo alto, arriba del tablero.',
    'Con `actions` para ir al detalle (IconButton sm con ArrowUpRight).',
  ],
  doAndDont: [
    { do: 'Marcar "Tareas vencidas" que bajaron con `sentiment: "positive"`.', dont: 'Pintar de coral una baja que es buena noticia.' },
    { do: 'Resaltar con `highlight` un solo dato por vista.', dont: 'Resaltar todas las StatCard.' },
  ],
  examples: [
    { storyId: 'compuestos-statcard--trend-up', description: 'Tendencia al alza.' },
    { storyId: 'compuestos-statcard--trend-down', description: 'Tendencia a la baja (negativa).' },
    { storyId: 'compuestos-statcard--down-is-good', description: 'Baja que es buena.' },
    { storyId: 'compuestos-statcard--flat', description: 'Sin cambio.' },
    { storyId: 'compuestos-statcard--highlighted', description: 'Dato clave en accent.' },
    { storyId: 'compuestos-statcard--with-action-and-footer', description: 'Con acción y pie.' },
    { storyId: 'compuestos-statcard--zero-value', description: 'Valor en cero.' },
  ],
  relatedComponents: ['Card', 'HeroPanel', 'ProgressBar'],
};
