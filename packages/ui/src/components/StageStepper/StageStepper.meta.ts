import type { ComponentMeta } from '../../meta/types';

export const stageStepperMeta: ComponentMeta = {
  name: 'StageStepper',
  category: 'compuesto',
  status: 'beta',
  summary: 'Muestra en qué etapa de venta va una oportunidad: un segmento por etapa, con la actual resaltada.',
  whenToUse: [
    'En el detalle de una oportunidad (Drawer) para ver dónde está y cuánto falta.',
    'En versión compacta dentro de una tarjeta angosta o una fila.',
  ],
  whenNotToUse: [
    { situation: 'Comparar cuántas empresas hay en cada etapa.', use: 'FunnelChart (paso 4)' },
    { situation: 'Mover oportunidades entre etapas.', use: 'KanbanBoard' },
    { situation: 'Avance numérico hacia una meta.', use: 'ProgressBar' },
  ],
  anatomy: [
    {
      part: 'Segmento',
      description: 'Barra de 6 por etapa: completada en `text-muted`, actual en `surface-inverse`, pendiente en `surface-raised`.',
    },
    { part: 'Etiqueta', description: 'Bajo cada segmento: caption en `text-muted`; la actual en 13 semibold `text`.' },
  ],
  variants: [
    { name: 'default', description: 'Todas las etiquetas visibles.', whenToChoose: 'Espacios de 480 o más.' },
    {
      name: 'compact',
      description: 'Solo la etiqueta actual visible; las demás quedan para lectores.',
      whenToChoose: 'Tarjetas angostas, columnas de Kanban.',
    },
  ],
  states: [
    { name: 'en curso', description: 'Completadas, actual y pendientes.' },
    { name: 'primera etapa', description: 'Solo la primera resaltada.' },
    { name: 'ganada', description: 'La última es la actual y todas las anteriores están completadas.' },
    { name: 'sin etapa', description: 'Si `current` no coincide, todas se ven pendientes.' },
  ],
  behavior: {
    mouse: ['No es interactivo.'],
    keyboard: [{ keys: '—', action: 'No recibe foco; los lectores la recorren como lista.' }],
  },
  content: [
    'Nombres de etapa cortos y en orden del proceso: "Identificada", "Conversación", "Diagnóstico", "Propuesta", "Ganada".',
    'Usa los mismos nombres que el embudo y el Kanban.',
  ],
  accessibility: {
    role: '`list` ordenada; la etapa actual lleva `aria-current="step"`.',
    accessibleName: '`label` (por defecto "Etapas de venta").',
    keyboard: 'Sin paradas.',
    announcements: 'Cada etapa se lee con su estado: "Diagnóstico, etapa actual", "Identificada, completada".',
  },
  colorRules: {
    accent: 'Nunca: la etapa actual se distingue por contraste.',
    danger: 'Nunca. Una oportunidad perdida se indica con texto junto al stepper.',
  },
  tokens: [
    { name: 'stage-stepper.segment-height / segment-radius / gap / label-gap', description: 'Forma y espaciado.' },
    { name: 'stage-stepper.segment.complete / current / upcoming', description: 'Colores de los segmentos.' },
    { name: 'stage-stepper.label.*', description: 'Tipografía y color de las etiquetas (normal y actual).' },
  ],
  composition: ['En el Drawer de una oportunidad, bajo su estado (StatusLabel).', 'Compacto dentro de una tarjeta angosta.'],
  doAndDont: [
    { do: 'Pasar todas las etapas del proceso, aunque falten muchas.', dont: 'Mostrar solo las etapas ya recorridas.' },
    { do: 'Usar `compact` cuando las etiquetas no caben.', dont: 'Dejar que las etiquetas se encimen.' },
  ],
  examples: [
    { storyId: 'compuestos-stagestepper--in-progress', description: 'En Diagnóstico.' },
    { storyId: 'compuestos-stagestepper--first-stage', description: 'Primera etapa.' },
    { storyId: 'compuestos-stagestepper--won', description: 'Ganada.' },
    { storyId: 'compuestos-stagestepper--compact', description: 'Compacto.' },
    { storyId: 'compuestos-stagestepper--three-stages', description: 'Proceso corto.' },
    { storyId: 'compuestos-stagestepper--no-current', description: 'Sin etapa actual.' },
  ],
  relatedComponents: ['KanbanBoard', 'Drawer', 'StatusLabel', 'ProgressBar'],
};
