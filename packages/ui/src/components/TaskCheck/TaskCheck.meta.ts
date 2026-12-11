import type { ComponentMeta } from '../../meta/types';

export const taskCheckMeta: ComponentMeta = {
  name: 'TaskCheck',
  category: 'base',
  status: 'beta',
  summary: 'Check circular para completar una tarea; distingue pendiente, vencida y completada.',
  whenToUse: [
    'Al inicio de cada fila de tareas del widget de próximos pasos.',
    'En una lista de pendientes dentro del detalle de una empresa.',
  ],
  whenNotToUse: [
    { situation: 'Seleccionar filas de una tabla.', use: 'Checkbox' },
    { situation: 'Activar una opción de un formulario.', use: 'Checkbox' },
  ],
  anatomy: [
    { part: 'Círculo', description: 'De 22, borde `border-strong` de 1.5.' },
    { part: 'Palomita', description: 'En `text-inverse` sobre fondo `surface-inverse` cuando la tarea está hecha.' },
  ],
  variants: [
    { name: 'pending', description: 'Círculo vacío.', whenToChoose: 'Tarea por hacer.' },
    {
      name: 'overdue',
      description:
        'Círculo vacío igual al pendiente (como en la referencia); el nombre accesible agrega "vencida". Lo vencido se marca en el grupo (punto `danger` de "Vencidas") y en la fecha, no en el check.',
      whenToChoose: 'Tarea con fecha pasada.',
    },
    {
      name: 'done',
      description: 'Círculo relleno con palomita.',
      whenToChoose: 'Tarea completada; el título de la fila va tachado en `text-faint`.',
    },
  ],
  states: [
    { name: 'hover', description: 'Borde `text-muted`.' },
    { name: 'focus', description: 'Anillo `focus-ring`, solo con teclado.' },
    { name: 'disabled', description: 'Opacidad 0.4 (tareas de otra persona).' },
  ],
  behavior: {
    mouse: [
      'Clic llama a `onDoneChange(true)` si está pendiente o vencida, y `onDoneChange(false)` si estaba hecha. El estado lo controla el padre con `status`.',
    ],
    keyboard: [
      { keys: 'Tab', action: 'Enfoca el check.' },
      { keys: 'Espacio', action: 'Completa o reabre la tarea.' },
    ],
  },
  content: ['`task` es el título de la tarea tal como se ve en la fila: "Enviar propuesta a Nova Logística".'],
  accessibility: {
    role: 'checkbox (input nativo).',
    accessibleName: '"Completar: {task}", y "(vencida)" al final si está vencida.',
    keyboard: 'Espacio alterna.',
    announcements: 'Marcado = hecha. Anuncia el resultado ("Tarea completada") con Toast si hace falta.',
  },
  colorRules: { accent: 'Nunca.', danger: 'No en el check: lo vencido se marca en el encabezado del grupo y en la fecha de la fila.' },
  tokens: [
    { name: 'task-check.size / radius / border-width', description: 'Forma.' },
    {
      name: 'task-check.border / border-hover / overdue-border / background',
      description: 'Colores sin completar. `overdue-border` permite a un tema distinguir las vencidas.',
    },
    { name: 'task-check.done-background / done-icon', description: 'Completada.' },
    { name: 'task-check.icon-size / icon-stroke-width', description: 'Palomita.' },
    { name: 'task-check.disabled-opacity', description: 'Disabled.' },
  ],
  composition: ['Primera columna de TaskRow, alineado con el título de la tarea.'],
  doAndDont: [
    {
      do: 'Usar el punto coral del grupo "Vencidas" para señalar lo vencido.',
      dont: 'Pintar cada check vencido de coral además del grupo.',
    },
    { do: 'Tachar el título cuando la tarea está hecha.', dont: 'Ocultar la tarea al completarla sin confirmación.' },
  ],
  examples: [
    { storyId: 'base-taskcheck--pending', description: 'Pendiente.' },
    { storyId: 'base-taskcheck--overdue', description: 'Vencida.' },
    { storyId: 'base-taskcheck--done', description: 'Completada.' },
    { storyId: 'base-taskcheck--toggle', description: 'Completar y reabrir con mouse y teclado.' },
    { storyId: 'base-taskcheck--disabled', description: 'Deshabilitado.' },
  ],
  relatedComponents: ['TaskRow', 'TaskGroup', 'Checkbox'],
};
