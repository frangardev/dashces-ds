import type { ComponentMeta } from '../../meta/types';

export const statusLabelMeta: ComponentMeta = {
  name: 'StatusLabel',
  category: 'base',
  status: 'beta',
  summary: 'Punto + texto para el estado comercial de una empresa: sin contacto, con contacto, en proceso, cliente o descartada.',
  whenToUse: ['Columna "Estado" de la tabla de empresas.', 'Encabezado del detalle de una empresa.'],
  whenNotToUse: [
    { situation: 'Una señal de compra que merece atención.', use: 'SignalBadge' },
    { situation: 'La etapa de una oportunidad dentro del embudo.', use: 'StageStepper' },
    { situation: 'Filtrar por estado.', use: 'FilterTabs' },
  ],
  anatomy: [
    { part: 'Punto', description: 'De 8. Su forma cambia por estado.' },
    { part: 'Texto', description: '`typography.label` en `text`.' },
  ],
  variants: [
    {
      name: 'no-contact',
      description: 'Anillo de 1.5 en `text-muted`, sin relleno. Texto "Sin contacto".',
      whenToChoose: 'Empresa a la que aún no se contacta.',
    },
    {
      name: 'contacted',
      description: 'Punto relleno `text-muted`. "Con contacto".',
      whenToChoose: 'Ya hubo contacto, sin oportunidad abierta.',
    },
    { name: 'in-progress', description: 'Punto relleno `text`. "En proceso".', whenToChoose: 'Hay una oportunidad abierta.' },
    { name: 'client', description: 'Punto `text` con halo de 3 en `color.ring`. "Cliente".', whenToChoose: 'Ya compró.' },
    { name: 'discarded', description: 'Punto `border-strong`. "Descartada".', whenToChoose: 'No es prospecto.' },
  ],
  states: [{ name: 'default', description: 'No es interactivo.' }],
  behavior: { mouse: ['No es interactivo.'], keyboard: [{ keys: '—', action: 'No recibe foco.' }] },
  content: ['Usa los textos por defecto para que todo el sistema diga lo mismo.', '`label` permite el plural en encabezados ("Clientes").'],
  accessibility: {
    role: 'Texto.',
    accessibleName: 'El texto visible; el punto es aria-hidden.',
    keyboard: 'No aplica.',
    announcements: 'El estado se lee como texto.',
  },
  colorRules: {
    accent: 'Nunca.',
    danger: 'Nunca. "Descartada" no es negativo urgente: es gris.',
    notes: ['Los estados se distinguen por forma (anillo, relleno, halo) y texto, no por color.'],
  },
  tokens: [
    { name: 'status-label.dot-size / gap / typography / text', description: 'Forma y texto.' },
    { name: 'status-label.ring-width / halo-width', description: 'Grosores del anillo y del halo.' },
    { name: 'status-label.{no-contact,contacted,in-progress,client,discarded}.*', description: 'Colores de cada estado.' },
  ],
  composition: ['En celdas de tabla, alineado a la izquierda.', 'En el encabezado de una empresa, junto al nombre.'],
  doAndDont: [
    { do: '<StatusLabel status="client" />', dont: 'Un SignalBadge ámbar para decir "Cliente".' },
    { do: 'Grises en todos los estados.', dont: 'Verde para clientes y rojo para descartadas.' },
  ],
  examples: [
    { storyId: 'base-statuslabel--all-statuses', description: 'Los cinco estados.' },
    { storyId: 'base-statuslabel--client', description: 'Cliente.' },
    { storyId: 'base-statuslabel--custom-label', description: 'Texto en plural.' },
  ],
  relatedComponents: ['FilterTabs', 'RecordTable', 'SignalBadge'],
};
