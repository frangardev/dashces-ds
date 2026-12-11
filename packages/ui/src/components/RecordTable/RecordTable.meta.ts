import type { ComponentMeta } from '../../meta/types';

export const recordTableMeta: ComponentMeta = {
  name: 'RecordTable',
  category: 'compuesto',
  status: 'beta',
  summary:
    'Tabla de registros (empresas, contactos, oportunidades) con columnas configurables, selección de filas, acción por fila, estado vacío y scroll horizontal propio.',
  whenToUse: [
    'La lista de empresas con estado, señal, última actividad y próximo paso.',
    'Cualquier lista que se compara por columnas y se selecciona para acciones en lote.',
  ],
  whenNotToUse: [
    { situation: 'Tareas del día con check.', use: 'TaskGroup + TaskRow' },
    { situation: 'Oportunidades por etapa.', use: 'KanbanBoard' },
    { situation: 'Historial de actividad.', use: 'Timeline' },
    { situation: 'La leyenda de una gráfica.', use: 'ChartLegend (paso 4)' },
  ],
  anatomy: [
    { part: 'Región con scroll', description: 'Contenedor enfocable con nombre; se desplaza en horizontal si la tabla no cabe.' },
    { part: 'Caption', description: 'Oculto; da nombre a la tabla.' },
    { part: 'Encabezado', description: '13 medium en `text-muted`, con divisor inferior.' },
    { part: 'Casillas', description: 'Checkbox por fila y "Seleccionar todas" (con estado mixto) en el encabezado.' },
    { part: 'Celdas', description: '14 en `text`, sin saltos de línea. La celda con `rowHeader` es encabezado de fila.' },
    { part: 'Acción por fila', description: 'IconButton sm al final ("Abrir Nova Logística").' },
    { part: 'Vacío', description: 'Una fila con el texto o el EmptyState de `empty`.' },
  ],
  variants: [
    { name: 'solo lectura', description: 'Columnas y filas.', whenToChoose: 'Listas de consulta.' },
    { name: 'selectable', description: 'Columna de casillas.', whenToChoose: 'Acciones en lote: asignar, exportar, descartar.' },
    { name: 'rowAction', description: 'Botón por fila.', whenToChoose: 'Abrir el registro en un Drawer o en su página.' },
    {
      name: 'controlada',
      description: '`selectedIds` + `onSelectionChange`.',
      whenToChoose: 'Cuando la selección sobrevive a filtros o se usa fuera de la tabla.',
    },
  ],
  states: [
    { name: 'hover', description: 'La fila toma `surface-hover`.' },
    { name: 'seleccionada', description: 'Casilla marcada y fondo `surface-hover`.' },
    { name: 'selección parcial', description: '"Seleccionar todas" en estado mixto (guion).' },
    {
      name: 'vacía',
      description:
        'Mensaje en `text-muted`, pegado al inicio visible de la tabla aunque tenga scroll horizontal; "Seleccionar todas" deshabilitada.',
    },
    { name: 'pantalla angosta', description: 'La tabla conserva su ancho y la región se desplaza en horizontal.' },
  ],
  behavior: {
    mouse: [
      'Clic en una casilla alterna la fila y llama a `onSelectionChange` con la lista completa de ids.',
      '"Seleccionar todas" selecciona o quita solo las filas visibles; la selección de filas ocultas por un filtro se conserva.',
      'Clic en la acción llama a `rowAction.onAction(fila)`.',
    ],
    keyboard: [
      { keys: 'Tab', action: 'Enfoca la región (para desplazarla con flechas) y luego casillas y acciones en orden.' },
      { keys: 'Espacio', action: 'Alterna la casilla enfocada.' },
      { keys: 'Enter / Espacio', action: 'Ejecuta la acción de la fila.' },
      { keys: 'Flechas izquierda/derecha', action: 'Con la región enfocada, desplazan la tabla.' },
    ],
  },
  content: [
    'Encabezados cortos en mayúscula inicial: "Empresa", "Última actividad", "Próximo paso".',
    'Sin dato: "—" en `text-muted`, o una frase corta ("Sin próximo paso").',
    'Fechas relativas en la tabla ("Hace 3 días"); montos alineados a la derecha (`align: "end"`) con formato "$120,000".',
    'Vencidos: solo la fecha del próximo paso va en `danger` ("Vencido ayer").',
  ],
  accessibility: {
    role: '`table` dentro de una `region` enfocable.',
    accessibleName: '`caption` (también nombra la región).',
    keyboard: 'Casillas y botones nativos; la región se desplaza con flechas.',
    announcements: 'Las casillas anuncian "Seleccionar {nombre}" y su estado; "Seleccionar todas" anuncia "mixto" en selección parcial.',
    notes: ['Marca con `rowHeader` la columna que identifica la fila para que el lector la repita al navegar por celdas.'],
  },
  colorRules: {
    accent: 'Solo dentro de una celda con SignalBadge (señal de compra), una por fila como máximo.',
    danger: 'Solo en el texto de un próximo paso vencido.',
  },
  tokens: [
    {
      name: 'record-table.edge-padding-start / edge-padding-end',
      description: 'Padding de la primera y última columna (alineado con la tarjeta).',
    },
    { name: 'record-table.cell-padding-x / cell-padding-y / header-padding-y', description: 'Padding de celdas.' },
    { name: 'record-table.border / border-width', description: 'Divisores de fila.' },
    { name: 'record-table.header.* / cell.*', description: 'Tipografía y color.' },
    { name: 'record-table.row-background-hover / row-background-selected', description: 'Fondos de fila.' },
    { name: 'record-table.empty-padding-y', description: 'Alto del estado vacío.' },
  ],
  composition: [
    'Dentro de Card: `CardHeader variant="title"` (con SearchInput y Button) + `FilterTabs` + `RecordTable` + `CardFooter` ("Mostrando 8 de 40").',
    'Celdas con StatusLabel, SignalBadge y Avatar + nombre.',
    'La acción por fila abre un Drawer con el detalle.',
  ],
  doAndDont: [
    { do: 'Pasar `rows` ya filtradas y paginadas.', dont: 'Ocultar filas con CSS: la selección y los conteos se desordenan.' },
    { do: 'Nombrar la acción con el registro: "Abrir Nova Logística".', dont: 'Un "Abrir" repetido en todas las filas.' },
    { do: 'Marcar en `danger` solo lo vencido.', dont: 'Colorear estados normales ("En proceso") para distinguirlos.' },
  ],
  examples: [
    { storyId: 'compuestos-recordtable--default', description: 'Tabla de empresas.' },
    { storyId: 'compuestos-recordtable--selectable', description: 'Selección y "Seleccionar todas".' },
    { storyId: 'compuestos-recordtable--row-action', description: 'Acción por fila.' },
    { storyId: 'compuestos-recordtable--keyboard', description: 'Teclado.' },
    { storyId: 'compuestos-recordtable--empty', description: 'Vacía.' },
    { storyId: 'compuestos-recordtable--empty-with-empty-state', description: 'Vacía con EmptyState.' },
    { storyId: 'compuestos-recordtable--single-row', description: 'Una fila.' },
    { storyId: 'compuestos-recordtable--controlled-with-filter', description: 'Controlada con buscador.' },
  ],
  relatedComponents: ['Checkbox', 'IconButton', 'StatusLabel', 'SignalBadge', 'Avatar', 'EmptyState', 'FilterTabs', 'SearchInput'],
};
