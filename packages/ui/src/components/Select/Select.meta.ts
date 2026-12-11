import type { ComponentMeta } from '../../meta/types';

export const selectMeta: ComponentMeta = {
  name: 'Select',
  category: 'base',
  status: 'beta',
  summary: 'Lista desplegable nativa para elegir una opción entre muchas: etapa de venta, responsable, origen del contacto.',
  whenToUse: [
    'Elegir la etapa de una oportunidad (Prospecto, Diagnóstico, Propuesta, Negociación, Ganada).',
    'Asignar un responsable entre el equipo.',
    'Cualquier lista de 6 o más opciones.',
  ],
  whenNotToUse: [
    { situation: 'Entre 2 y 5 opciones visibles a la vez (periodo).', use: 'SegmentedControl' },
    { situation: 'Filtrar una lista por estado con conteos.', use: 'FilterTabs' },
    { situation: 'Texto libre.', use: 'Input' },
  ],
  anatomy: [
    { part: 'Etiqueta', description: 'Igual que Input.' },
    { part: 'Campo', description: 'Pill de 44 con el valor elegido y una flecha al final.' },
    { part: 'Opción vacía', description: 'Con `placeholder`, primera opción deshabilitada que invita a elegir.' },
  ],
  variants: [
    { name: 'con placeholder', description: 'Empieza vacío.', whenToChoose: 'Cuando no hay un valor por defecto sensato.' },
    {
      name: 'con valor',
      description: 'Empieza con una opción elegida.',
      whenToChoose: 'Cuando existe un valor por defecto (etapa inicial).',
    },
  ],
  states: [
    { name: 'default', description: 'Como Input.' },
    { name: 'focus', description: 'Borde `border-strong`.' },
    { name: 'error', description: 'Borde y mensaje `danger`.' },
    { name: 'disabled', description: 'Opacidad 0.4.' },
  ],
  behavior: {
    mouse: ['Clic abre la lista del sistema operativo.'],
    keyboard: [
      { keys: 'Flechas', action: 'Cambian la opción.' },
      { keys: 'Espacio / Alt+Flecha abajo', action: 'Abren la lista.' },
      { keys: 'Letras', action: 'Saltan a la opción que empieza así.' },
    ],
  },
  content: [
    'Opciones con mayúscula inicial y en el orden natural (etapas en orden del embudo, personas en orden alfabético).',
    'Placeholder "Elige una etapa", no "Seleccione…".',
  ],
  accessibility: {
    role: 'combobox (select nativo).',
    accessibleName: 'La etiqueta.',
    keyboard: 'El del select nativo.',
    announcements: 'Ayuda y error por aria-describedby.',
  },
  colorRules: { accent: 'Nunca.', danger: 'Solo en error.' },
  tokens: [{ name: 'field.*', description: 'Comparte los tokens de los campos.' }],
  composition: ['En formularios junto a Input y Textarea, con `space.4` entre campos.'],
  doAndDont: [
    { do: 'Etapas en el orden del embudo.', dont: 'Etapas en orden alfabético.' },
    { do: 'SegmentedControl para "Este mes / 3 meses / Este año".', dont: 'Un Select con tres periodos.' },
  ],
  examples: [
    { storyId: 'base-select--default', description: 'Con placeholder.' },
    { storyId: 'base-select--with-value', description: 'Con valor inicial.' },
    { storyId: 'base-select--error', description: 'Con error.' },
    { storyId: 'base-select--disabled', description: 'Deshabilitado.' },
    { storyId: 'base-select--keyboard', description: 'Selección con teclado.' },
  ],
  relatedComponents: ['Input', 'SegmentedControl', 'StageStepper'],
};
