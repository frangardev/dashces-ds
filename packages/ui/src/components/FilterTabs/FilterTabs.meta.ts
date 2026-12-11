import type { ComponentMeta } from '../../meta/types';

export const filterTabsMeta: ComponentMeta = {
  name: 'FilterTabs',
  category: 'base',
  status: 'beta',
  summary: 'Pestañas de filtro con conteo para listas y tablas: "Todas 48", "En proceso 12", "Clientes 9".',
  whenToUse: ['Filtrar la tabla de empresas por estado.', 'Filtrar tareas: "Todas", "Vencidas", "Hoy".'],
  whenNotToUse: [
    { situation: 'Cambiar el periodo o la vista sin conteos.', use: 'SegmentedControl' },
    { situation: 'Navegar entre secciones de una página.', use: 'Navegación de Sidebar o enlaces' },
  ],
  anatomy: [
    { part: 'Pestaña', description: 'Pill de 36 con borde `border`, `typography.label-sm` en `text-muted`.' },
    { part: 'Conteo', description: 'Número en `text-muted` con cifras tabulares, formato es-MX (1,234).' },
    { part: 'Pestaña activa', description: 'Fondo y borde `surface-raised`, texto `text`.' },
  ],
  variants: [
    { name: 'con conteo', description: 'Texto + número.', whenToChoose: 'Por defecto: el conteo ayuda a decidir.' },
    { name: 'sin conteo', description: 'Solo texto.', whenToChoose: 'Cuando el conteo es caro de calcular.' },
  ],
  states: [
    { name: 'activa', description: '`surface-raised` + texto `text`.' },
    { name: 'hover', description: 'Fondo `surface-hover` y texto `text`.' },
    { name: 'focus', description: 'Anillo `focus-ring`.' },
    { name: 'conteo en cero', description: 'Se muestra "0"; la pestaña sigue disponible.' },
  ],
  behavior: {
    mouse: ['Clic activa la pestaña y llama a `onValueChange(value)` si cambió.'],
    keyboard: [
      { keys: 'Tab', action: 'Recorre las pestañas.' },
      { keys: 'Enter / Espacio', action: 'Activa la pestaña.' },
    ],
  },
  content: [
    'Primera pestaña "Todas" o "Todos".',
    'Estados en plural: "Clientes", "Descartadas".',
    'Conteos con separador de miles de México: 1,248.',
  ],
  accessibility: {
    role: 'group de botones con aria-pressed.',
    accessibleName: '`aria-label` del grupo ("Filtrar por estado"); cada botón, su texto y conteo ("En proceso 12").',
    keyboard: 'Tab entre pestañas; Enter o Espacio activan.',
    announcements: 'La activa se anuncia como "presionado". Anuncia los resultados desde la tabla con aria-live.',
  },
  colorRules: { accent: 'Nunca.', danger: 'Nunca; "Vencidas" sigue en gris (el coral va en las filas).' },
  tokens: [
    { name: 'filter-tabs.gap', description: 'Separación entre pestañas.' },
    {
      name: 'filter-tabs.tab.*',
      description:
        'height, padding-x, gap, radius, border-width, border, background, background-hover, text, text-hover, typography, count.',
    },
    { name: 'filter-tabs.active.*', description: 'background, border, text, count.' },
  ],
  composition: ['Debajo del encabezado de una tabla, junto al SearchInput.'],
  doAndDont: [
    { do: '"En proceso 12".', dont: '"En proceso (12)".' },
    { do: 'Conteo en gris.', dont: 'Conteo en accent para "llamar la atención".' },
  ],
  examples: [
    { storyId: 'base-filtertabs--default', description: 'Estados con conteo.' },
    { storyId: 'base-filtertabs--large-counts', description: 'Conteos grandes y en cero.' },
    { storyId: 'base-filtertabs--keyboard', description: 'Teclado.' },
  ],
  relatedComponents: ['SegmentedControl', 'StatusLabel', 'RecordTable'],
};
