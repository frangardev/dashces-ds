import type { ComponentMeta } from '../../meta/types';

export const iconButtonMeta: ComponentMeta = {
  name: 'IconButton',
  category: 'base',
  status: 'beta',
  summary:
    'Botón circular solo con ícono para acciones compactas: el "+" de un widget, llamar, abrir un documento o un registro desde una fila.',
  whenToUse: [
    'El "+" del encabezado del widget de próximos pasos para agregar una tarea (variante primary).',
    'La acción de cada fila de tareas: llamar a Pago Claro, abrir la propuesta de Nova Logística, responder un WhatsApp.',
    'La acción "abrir" al final de una fila de la tabla de empresas (tamaño sm).',
    'Cerrar un Drawer o un Toast (variante ghost).',
  ],
  whenNotToUse: [
    { situation: 'La acción necesita texto para entenderse ("Enviar propuesta").', use: 'Button' },
    { situation: 'Marcar una tarea como hecha.', use: 'TaskCheck' },
    { situation: 'Elegir entre varias vistas o periodos.', use: 'SegmentedControl' },
    { situation: 'Mostrar las iniciales de una persona.', use: 'Avatar' },
  ],
  anatomy: [
    { part: 'Contenedor', description: 'Círculo de 36, 38 o 44. Su fondo define la variante.' },
    { part: 'Ícono', description: 'Ícono de lucide de 16 con trazo 1.5. Decorativo: el nombre accesible es `label`.' },
    { part: 'Indicador de carga', description: 'Reemplaza al ícono mientras `loading` es verdadero.' },
  ],
  variants: [
    {
      name: 'primary',
      description: 'Fondo `surface-inverse` e ícono `text-inverse`.',
      whenToChoose: 'La acción principal del widget, como el "+" del encabezado. Una por widget.',
    },
    {
      name: 'secondary',
      description: 'Fondo `surface-sunken` e ícono `text-muted`; en hover sube a `surface-raised` e ícono `text`.',
      whenToChoose: 'Acciones de fila. Es la variante por defecto.',
    },
    {
      name: 'ghost',
      description: 'Sin fondo; ícono `text-muted` que pasa a `text` con fondo `surface-hover` en hover.',
      whenToChoose: 'Acciones discretas: cerrar, más opciones.',
    },
    { name: 'sm', description: 'Diámetro 36.', whenToChoose: 'Tablas densas.' },
    { name: 'md', description: 'Diámetro 38.', whenToChoose: 'Filas de tareas (por defecto).' },
    { name: 'lg', description: 'Diámetro 44.', whenToChoose: 'Encabezados de widget y pantallas táctiles.' },
  ],
  states: [
    { name: 'default', description: 'Fondo e ícono de su variante.' },
    { name: 'hover', description: 'El fondo sube un nivel y el ícono pasa a `text` (secondary y ghost).' },
    { name: 'focus', description: 'Anillo `focus-ring` de 2 con separación de 2, solo con teclado.' },
    { name: 'disabled', description: 'Opacidad 0.4, cursor no permitido, sale del orden de tabulación.' },
    { name: 'cargando', description: 'Indicador giratorio en lugar del ícono, `aria-busy`, ignora clics y conserva el foco.' },
  ],
  behavior: {
    mouse: ['Clic dispara `onClick`, salvo en disabled o loading.', 'Al dejar el cursor encima aparece el tooltip nativo con `label`.'],
    keyboard: [
      { keys: 'Tab / Shift+Tab', action: 'Enfoca el botón con anillo visible.' },
      { keys: 'Enter / Espacio', action: 'Activa el botón.' },
    ],
  },
  content: [
    '`label` es la acción en infinitivo y, si aplica, el objeto: "Llamar a Pago Claro", "Abrir propuesta", "Agregar tarea".',
    'Nunca uses solo el nombre del ícono ("Teléfono", "Más").',
    'En filas repetidas incluye el nombre del elemento para que cada botón sea único: "Abrir Nova Logística".',
  ],
  accessibility: {
    role: 'button (elemento <button> nativo).',
    accessibleName: 'La prop `label` (aria-label). El ícono lleva aria-hidden.',
    keyboard: 'Enfocable con Tab; Enter y Espacio lo activan.',
    announcements: 'En loading anuncia "ocupado" (aria-busy).',
  },
  colorRules: {
    accent: 'Nunca.',
    danger: 'Nunca. Si la acción es destructiva, confírmala en un diálogo.',
  },
  tokens: [
    { name: 'icon-button.size.sm / md / lg', description: 'Diámetros.' },
    { name: 'icon-button.icon-size', description: 'Tamaño del ícono.' },
    { name: 'icon-button.icon-stroke-width', description: 'Grosor del trazo.' },
    { name: 'icon-button.radius', description: 'Radio (redondo).' },
    { name: 'icon-button.primary.*', description: 'background, background-hover, icon, icon-hover.' },
    { name: 'icon-button.secondary.*', description: 'background, background-hover, icon, icon-hover.' },
    { name: 'icon-button.ghost.*', description: 'background, background-hover, icon, icon-hover.' },
    { name: 'icon-button.disabled-opacity', description: 'Opacidad en disabled.' },
  ],
  composition: [
    'En el encabezado de una tarjeta, alineado arriba a la derecha junto a la etiqueta (primary, lg).',
    'Al final de una fila de tareas, después de la fecha (secondary, md).',
    'En una celda de acción de tabla (secondary, sm).',
  ],
  doAndDont: [
    { do: '<IconButton icon={Phone} label="Llamar a Pago Claro" />', dont: '<IconButton icon={Phone} label="Teléfono" />' },
    { do: 'Un solo primary por widget (el "+").', dont: 'Todos los íconos de la fila en primary.' },
    { do: 'Button con texto si la acción no es obvia.', dont: 'Un ícono ambiguo sin texto para "Enviar a revisión".' },
  ],
  examples: [
    { storyId: 'base-iconbutton--primary', description: 'El "+" de un widget.' },
    { storyId: 'base-iconbutton--secondary', description: 'Acción de fila.' },
    { storyId: 'base-iconbutton--ghost', description: 'Cerrar.' },
    { storyId: 'base-iconbutton--sizes', description: 'Los tres tamaños.' },
    { storyId: 'base-iconbutton--disabled', description: 'Deshabilitado.' },
    { storyId: 'base-iconbutton--loading', description: 'Cargando.' },
    { storyId: 'base-iconbutton--keyboard', description: 'Teclado y foco.' },
  ],
  relatedComponents: ['Button', 'TaskRow'],
};
