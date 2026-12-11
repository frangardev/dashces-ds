import type { ComponentMeta } from '../../meta/types';

export const signalBadgeMeta: ComponentMeta = {
  name: 'SignalBadge',
  category: 'base',
  status: 'beta',
  summary: 'Badge en accent que señala una intención de compra: la oportunidad más caliente de una lista.',
  whenToUse: [
    'Junto a la empresa que pidió cotización o abrió la propuesta varias veces.',
    'En la DealCard con la señal más fuerte del tablero.',
  ],
  whenNotToUse: [
    { situation: 'El estado normal de una empresa.', use: 'StatusLabel' },
    { situation: 'Algo vencido o negativo.', use: 'Texto en danger en la fecha o el monto' },
    { situation: 'Etiquetas o categorías.', use: 'Texto en text-muted' },
  ],
  anatomy: [
    { part: 'Contenedor', description: 'Pill de 26 con borde `accent-border` (accent al 40 %).' },
    { part: 'Punto', description: 'De 6 en `accent`.' },
    { part: 'Texto', description: '`typography.micro` (12, semibold) en `accent`.' },
  ],
  variants: [{ name: 'única', description: 'Contorno, punto y texto accent.', whenToChoose: 'Siempre.' }],
  states: [{ name: 'default', description: 'No es interactivo.' }],
  behavior: { mouse: ['No es interactivo.'], keyboard: [{ keys: '—', action: 'No recibe foco.' }] },
  content: [
    'Hecho concreto y corto (2 a 4 palabras): "Pidió cotización", "Abrió la propuesta 3 veces", "Volvió a escribir".',
    'Sin signos de exclamación.',
  ],
  accessibility: {
    role: 'Texto.',
    accessibleName: 'El texto visible; el punto es aria-hidden.',
    keyboard: 'No aplica.',
    announcements: 'Se lee como texto.',
  },
  colorRules: {
    accent: 'Sí: es su propósito. Máximo un SignalBadge por widget o tabla visible; si hay varias señales, marca solo la más fuerte.',
    danger: 'Nunca.',
  },
  tokens: [
    { name: 'signal-badge.height / padding-x / gap / radius / border-width', description: 'Forma.' },
    { name: 'signal-badge.border / text / dot', description: 'Colores (accent).' },
    { name: 'signal-badge.typography / dot-size', description: 'Texto y punto.' },
  ],
  composition: ['Debajo o al lado del nombre de la empresa en una fila; nunca dentro de un botón.'],
  doAndDont: [
    { do: 'Un SignalBadge en la empresa que pidió cotización hoy.', dont: 'Un SignalBadge en cada fila de la tabla.' },
    { do: '"Pidió cotización".', dont: '"¡Oportunidad caliente!".' },
  ],
  examples: [
    { storyId: 'base-signalbadge--default', description: 'Señal.' },
    { storyId: 'base-signalbadge--in-row', description: 'Junto a una empresa.' },
  ],
  relatedComponents: ['StatusLabel', 'DealCard', 'RecordTable'],
};
