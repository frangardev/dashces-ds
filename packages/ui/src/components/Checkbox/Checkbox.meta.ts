import type { ComponentMeta } from '../../meta/types';

export const checkboxMeta: ComponentMeta = {
  name: 'Checkbox',
  category: 'base',
  status: 'beta',
  summary: 'Casilla cuadrada para seleccionar filas de una tabla o activar una opción de un formulario.',
  whenToUse: [
    'Seleccionar empresas en una tabla para una acción en lote ("Asignar a Andrea").',
    'La casilla "seleccionar todas" del encabezado de una tabla, con estado mixto.',
    'Opciones independientes en un formulario: "Enviar copia al contacto".',
  ],
  whenNotToUse: [
    { situation: 'Marcar una tarea como hecha.', use: 'TaskCheck' },
    { situation: 'Elegir una sola opción entre varias.', use: 'SegmentedControl o Select' },
  ],
  anatomy: [
    { part: 'Casilla', description: 'Cuadro de 20 con radio 4 y borde `border-strong` de 1.5.' },
    { part: 'Marca', description: 'Palomita (marcado) o guion (mixto) en `text-inverse` sobre fondo `surface-inverse`.' },
    { part: 'Texto', description: '`typography.label` a la derecha. En tablas se oculta visualmente con `hideLabel`.' },
  ],
  variants: [
    { name: 'con texto', description: 'Casilla + texto visible.', whenToChoose: 'Formularios.' },
    { name: 'solo casilla', description: 'Texto oculto visualmente.', whenToChoose: 'Celdas de tabla.' },
  ],
  states: [
    { name: 'sin marcar', description: 'Borde `border-strong`, fondo transparente.' },
    { name: 'hover', description: 'Borde `text-muted`.' },
    { name: 'marcado', description: 'Fondo `surface-inverse` con palomita.' },
    { name: 'mixto', description: 'Fondo `surface-inverse` con guion; se anuncia como "mixto".' },
    { name: 'focus', description: 'Anillo `focus-ring`, solo con teclado.' },
    { name: 'disabled', description: 'Opacidad 0.4.' },
  ],
  behavior: {
    mouse: ['Clic en la casilla o en el texto alterna el estado y llama a `onCheckedChange(checked)`.'],
    keyboard: [
      { keys: 'Tab', action: 'Enfoca la casilla.' },
      { keys: 'Espacio', action: 'Alterna el estado.' },
    ],
  },
  content: [
    'En tablas, el texto oculto nombra la fila: "Seleccionar Nova Logística".',
    'En formularios, una afirmación en positivo: "Enviar copia al contacto".',
  ],
  accessibility: {
    role: 'checkbox (input nativo).',
    accessibleName: '`label` (visible u oculto).',
    keyboard: 'Espacio alterna.',
    announcements: 'Marcado, no marcado o mixto (indeterminate).',
  },
  colorRules: { accent: 'Nunca.', danger: 'Nunca.' },
  tokens: [
    { name: 'checkbox.size / radius / border-width', description: 'Forma.' },
    { name: 'checkbox.border / border-hover / background', description: 'Colores sin marcar.' },
    { name: 'checkbox.checked-background / checked-icon', description: 'Colores marcado y mixto.' },
    { name: 'checkbox.icon-size / icon-stroke-width', description: 'Marca.' },
    { name: 'checkbox.label.*', description: 'Texto.' },
    { name: 'checkbox.disabled-opacity', description: 'Disabled.' },
  ],
  composition: ['Primera columna de RecordTable; la del encabezado usa `indeterminate` cuando hay selección parcial.'],
  doAndDont: [
    { do: 'TaskCheck (circular) para completar tareas.', dont: 'Checkbox cuadrado en una lista de tareas.' },
    { do: '"Seleccionar Nova Logística" como texto oculto en la fila.', dont: 'Todas las filas con el texto "Seleccionar".' },
  ],
  examples: [
    { storyId: 'base-checkbox--default', description: 'Con texto.' },
    { storyId: 'base-checkbox--checked', description: 'Marcado.' },
    { storyId: 'base-checkbox--indeterminate', description: 'Mixto.' },
    { storyId: 'base-checkbox--hidden-label', description: 'Solo casilla (tabla).' },
    { storyId: 'base-checkbox--disabled', description: 'Deshabilitado.' },
  ],
  relatedComponents: ['TaskCheck', 'RecordTable'],
};
