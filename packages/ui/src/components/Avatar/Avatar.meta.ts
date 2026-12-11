import type { ComponentMeta } from '../../meta/types';

export const avatarMeta: ComponentMeta = {
  name: 'Avatar',
  category: 'base',
  status: 'beta',
  summary: 'Círculo con las iniciales de una persona o empresa, para reconocerla de un vistazo en listas y tablas.',
  whenToUse: [
    'Primera columna de la tabla de empresas, junto al nombre.',
    'Responsable de una oportunidad en una DealCard.',
    'Encabezado del detalle de un contacto (tamaño lg).',
  ],
  whenNotToUse: [
    { situation: 'Una acción con ícono.', use: 'IconButton' },
    { situation: 'Un estado.', use: 'StatusLabel' },
  ],
  anatomy: [
    { part: 'Círculo', description: '34 (md) o 44 (lg) en `surface-sunken`.' },
    { part: 'Iniciales', description: '`typography.micro` (12, semibold) en `text-muted`.' },
  ],
  variants: [
    { name: 'md', description: 'Diámetro 34.', whenToChoose: 'Tablas y listas.' },
    { name: 'lg', description: 'Diámetro 44.', whenToChoose: 'Encabezados de registro.' },
  ],
  states: [{ name: 'default', description: 'Sin estados interactivos.' }],
  behavior: { mouse: ['No es interactivo.'], keyboard: [{ keys: '—', action: 'No recibe foco.' }] },
  content: [
    'Iniciales: primera letra de las dos primeras palabras ("Andrea Ruiz" → AR, "Clínica Vértice" → CV); con una sola palabra, sus dos primeras letras ("Orbe" → OR).',
    'Se conservan acentos y ñ. Sin nombre se muestra "?".',
  ],
  accessibility: {
    role: 'img con aria-label = nombre, o aria-hidden si es decorativo.',
    accessibleName: '`name`.',
    keyboard: 'No aplica.',
    announcements: 'Usa `decorative` cuando el nombre ya está escrito al lado, para no repetirlo.',
  },
  colorRules: { accent: 'Nunca.', danger: 'Nunca.' },
  tokens: [
    { name: 'avatar.size.md / lg', description: 'Diámetros.' },
    { name: 'avatar.radius', description: 'Radio.' },
    { name: 'avatar.background / text / typography', description: 'Fondo e iniciales.' },
  ],
  composition: ['A la izquierda del nombre, separados por `space.3`, con el avatar `decorative`.'],
  doAndDont: [
    {
      do: '<Avatar name="Terra Agro" decorative /> junto al texto "Terra Agro".',
      dont: 'Avatar con nombre accesible y el mismo texto al lado (se lee dos veces).',
    },
    { do: 'Todos los avatares en gris.', dont: 'Un color distinto por persona.' },
  ],
  examples: [
    { storyId: 'base-avatar--default', description: 'Persona.' },
    { storyId: 'base-avatar--company', description: 'Empresa.' },
    { storyId: 'base-avatar--sizes', description: 'Tamaños.' },
    { storyId: 'base-avatar--with-name', description: 'Decorativo junto al nombre.' },
  ],
  relatedComponents: ['RecordTable', 'DealCard'],
};
