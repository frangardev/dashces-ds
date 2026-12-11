import type { ComponentMeta } from '../../meta/types';

export const taskRowMeta: ComponentMeta = {
  name: 'TaskRow',
  category: 'compuesto',
  status: 'beta',
  summary:
    'Fila de tarea (`TaskRow`: check, título, metadatos, fecha y acción) agrupada por día o estado con `TaskGroup` (Vencidas, Hoy, Lunes 18), como en el widget de próximos pasos.',
  whenToUse: [
    'El widget de próximos pasos del tablero, agrupado en Vencidas, Hoy y los días siguientes.',
    'La lista de pendientes dentro del Drawer de una empresa.',
  ],
  whenNotToUse: [
    { situation: 'Listar empresas o contactos con varias columnas.', use: 'RecordTable' },
    { situation: 'Mostrar lo que ya pasó (llamadas, correos).', use: 'Timeline' },
    { situation: 'Seguir oportunidades por etapa.', use: 'KanbanBoard' },
  ],
  anatomy: [
    {
      part: 'TaskGroup · marcador',
      description: 'Punto de 6: coral (`danger`) en Vencidas, relleno `text` en Hoy, anillo hueco en días futuros.',
    },
    { part: 'TaskGroup · etiqueta', description: 'Encabezado (h3) de 13 semibold en `text-muted`.' },
    { part: 'TaskRow · check', description: 'TaskCheck circular de 22.' },
    { part: 'TaskRow · título', description: 'body-strong (15 semibold) en `text`; tachado en `text-muted` si está hecha.' },
    { part: 'TaskRow · metadatos', description: 'caption (13) en `text-muted`: "Propuesta · $120,000".' },
    {
      part: 'TaskRow · fecha',
      description: '13 semibold. `text` si es de hoy (`dueEmphasis`), `text-muted` en los demás casos; "Hecha" si se completó.',
    },
    { part: 'TaskRow · acción', description: 'IconButton md (38) secondary; ghost (sin fondo) cuando la tarea está hecha.' },
  ],
  variants: [
    { name: 'status="pending"', description: 'Check vacío.', whenToChoose: 'Tarea por hacer.' },
    {
      name: 'status="overdue"',
      description: 'Igual que pendiente; el check se anuncia "vencida".',
      whenToChoose: 'Tareas del grupo Vencidas.',
    },
    {
      name: 'status="done"',
      description: 'Check relleno, título tachado, fecha "Hecha", acción sin fondo.',
      whenToChoose: 'Tarea completada que sigue visible hoy.',
    },
    {
      name: 'TaskGroup tone',
      description: '`overdue`, `today` o `upcoming`.',
      whenToChoose: 'Según el grupo: Vencidas, Hoy o un día futuro.',
    },
  ],
  states: [
    { name: 'hover', description: 'La fila toma `surface-hover` con radio de 16.' },
    { name: 'focus', description: 'Anillo `focus-ring` en el check o en la acción, solo con teclado.' },
    {
      name: 'vencida',
      description:
        'Lo vencido se marca en el encabezado del grupo (punto coral), no en cada fila: la fecha queda en gris, como en la referencia.',
    },
    { name: 'hecha', description: 'Título tachado en `text-muted` (no `text-faint`, que no cumple contraste AA).' },
    { name: 'textos largos', description: 'Título y metadatos se cortan con "…" en una línea; la fecha y la acción no se encogen.' },
  ],
  behavior: {
    mouse: [
      'Clic en el check llama a `onDoneChange(true)` (o `false` si estaba hecha). El padre cambia `status`.',
      'Clic en la acción llama a `action.onClick`.',
    ],
    keyboard: [
      { keys: 'Tab', action: 'Recorre check y acción de cada fila, en orden.' },
      { keys: 'Espacio', action: 'Completa o reabre la tarea (en el check).' },
      { keys: 'Enter / Espacio', action: 'Ejecuta la acción (en el botón).' },
    ],
  },
  content: [
    'Título con verbo en infinitivo y el objeto: "Enviar propuesta a Nova Logística".',
    'Metadatos: tipo · empresa o monto, con "·" como separador: "WhatsApp · Clínica Vértice", "Propuesta · $120,000".',
    'Fecha relativa y corta: "Ayer", "Hace 3 días", "11:30", "Hoy", "Lun 18".',
    'Grupos: "Vencidas", "Hoy" y el día con nombre: "Lunes 18".',
    'El nombre accesible de la acción incluye el objeto: "Llamar a Pago Claro".',
  ],
  accessibility: {
    role: 'TaskGroup: `section` con encabezado y `list`. TaskRow: `listitem`.',
    accessibleName: 'El grupo se nombra con su etiqueta. El check: "Completar: {título}" (+ "(vencida)"). La acción: `action.label`.',
    keyboard: 'Dos paradas por fila como máximo: check y acción.',
    announcements: 'El estado del check (marcado/no marcado). Confirma con Toast si completar dispara algo más.',
    notes: ['El marcador del grupo es decorativo: el significado lo da el texto del encabezado.'],
  },
  colorRules: {
    accent: 'Nunca. En el widget, el único accent es la barra de progreso del HeroPanel; por eso el punto de "Hoy" es `text`.',
    danger: 'Solo en el marcador del grupo Vencidas.',
  },
  tokens: [
    { name: 'task-row.padding-x / padding-y / gap / radius / background-hover', description: 'Caja y hover de la fila.' },
    { name: 'task-row.title.* / meta.* / due.*', description: 'Tipografía y colores (incluye `title.done-text` y `due.emphasis-text`).' },
    { name: 'task-group.padding-* / gap / label.*', description: 'Encabezado del grupo.' },
    {
      name: 'task-group.marker.size / ring-width / overdue / today / upcoming',
      description: 'Marcador. Un tema puede apuntar `today` a accent.',
    },
  ],
  composition: [
    'Dentro de `Card inset="compact"`, debajo del `HeroPanel` y antes del `CardFooter` ("6 de 9 esta semana · Ver todas").',
    'Orden de grupos: Vencidas, Hoy y luego los días siguientes.',
  ],
  doAndDont: [
    { do: 'Marcar lo vencido con el grupo "Vencidas".', dont: 'Pintar de coral cada título, fecha y check vencido.' },
    {
      do: 'Un ícono de acción que diga el canal: teléfono para llamar, documento para propuesta.',
      dont: 'El mismo ícono genérico en todas las filas.',
    },
    { do: 'Dejar la tarea hecha tachada durante el día.', dont: 'Quitarla al instante sin que se vea el avance.' },
  ],
  examples: [
    { storyId: 'compuestos-taskrow--next-steps-widget', description: 'Widget completo, como la referencia, con estado.' },
    { storyId: 'compuestos-taskrow--pending', description: 'Pendiente de hoy.' },
    { storyId: 'compuestos-taskrow--overdue', description: 'Vencida.' },
    { storyId: 'compuestos-taskrow--done', description: 'Hecha.' },
    { storyId: 'compuestos-taskrow--upcoming', description: 'Día futuro.' },
    { storyId: 'compuestos-taskrow--action-keyboard', description: 'Teclado: completar y llamar.' },
    { storyId: 'compuestos-taskrow--long-texts', description: 'Textos largos.' },
    { storyId: 'compuestos-taskrow--minimal-row', description: 'Solo título.' },
  ],
  relatedComponents: ['TaskCheck', 'IconButton', 'HeroPanel', 'Card', 'Timeline'],
};
