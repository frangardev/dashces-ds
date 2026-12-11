import type { ComponentMeta } from '../../meta/types';

export const emptyStateMeta: ComponentMeta = {
  name: 'EmptyState',
  category: 'compuesto',
  status: 'beta',
  summary: 'Mensaje para una lista, tabla o vista sin datos: dice qué pasa, por qué y qué hacer.',
  whenToUse: [
    'Una tabla filtrada sin resultados: "Ninguna empresa coincide".',
    'Una lista de tareas vacía: "Sin tareas para hoy".',
    'Una vista nueva sin registros, con la acción para crear el primero.',
  ],
  whenNotToUse: [
    { situation: 'Un error al cargar o guardar.', use: 'Toast tone="danger"' },
    { situation: 'Datos que todavía se están cargando.', use: 'El estado loading del componente que carga' },
    { situation: 'Una celda sin dato dentro de una fila.', use: 'Una raya "—" en `text-muted`' },
  ],
  anatomy: [
    { part: 'Ícono', description: 'Opcional, en un círculo `surface-sunken` de 44. Decorativo.' },
    { part: 'Título', description: 'Encabezado (`h3` por defecto) en body-strong.' },
    { part: 'Descripción', description: 'Opcional, en `text-muted`.' },
    { part: 'Acción', description: 'Opcional: Button para salir del vacío.' },
  ],
  variants: [
    { name: 'md', description: 'Padding vertical de 40.', whenToChoose: 'Vistas y tarjetas completas.' },
    { name: 'compact', description: 'Padding vertical de 24.', whenToChoose: 'Dentro de tablas, columnas de Kanban o listas.' },
  ],
  states: [
    { name: 'sin filtro', description: 'Invita a crear: "Agregar empresa".' },
    { name: 'con filtro', description: 'Invita a cambiar el filtro: "Quitar filtros".' },
  ],
  behavior: {
    mouse: ['Solo la acción es interactiva.'],
    keyboard: [{ keys: 'Tab', action: 'Llega a la acción.' }],
  },
  content: [
    'Título breve y concreto, sin culpas: "Ninguna empresa coincide", no "Error: 0 resultados".',
    'La descripción sugiere el siguiente paso: "Prueba con otro filtro o agrega una empresa nueva."',
    'Botón con verbo: "Agregar empresa", "Quitar filtros".',
  ],
  accessibility: {
    role: 'Sin rol; el título es un encabezado.',
    accessibleName: 'No aplica.',
    keyboard: 'Sin paradas propias.',
    announcements:
      'Si aparece al filtrar, el cambio lo anuncia el conteo de resultados de la vista ("Mostrando 0 de 40") en una región `status`.',
  },
  colorRules: { accent: 'Nunca.', danger: 'Nunca: un vacío no es un error.' },
  tokens: [
    { name: 'empty-state.padding-y / padding-y-compact / padding-x / gap', description: 'Espaciado.' },
    { name: 'empty-state.icon-*', description: 'Círculo, color, tamaño y trazo del ícono.' },
    { name: 'empty-state.title.* / description.*', description: 'Tipografía y color.' },
  ],
  composition: ['En `RecordTable` con la prop `empty` y `size="compact"`.', 'Dentro de una Card cuando la vista no tiene datos todavía.'],
  doAndDont: [
    { do: 'Explicar por qué está vacío y qué hacer.', dont: 'Dejar una tabla en blanco sin mensaje.' },
    { do: 'Una sola acción.', dont: 'Tres botones que compiten.' },
  ],
  examples: [
    { storyId: 'compuestos-emptystate--with-action', description: 'Con ícono, descripción y acción.' },
    { storyId: 'compuestos-emptystate--no-tasks', description: 'Lista de tareas vacía.' },
    { storyId: 'compuestos-emptystate--compact', description: 'Compacto.' },
    { storyId: 'compuestos-emptystate--title-only', description: 'Solo título.' },
  ],
  relatedComponents: ['RecordTable', 'KanbanBoard', 'Timeline', 'Button'],
};
