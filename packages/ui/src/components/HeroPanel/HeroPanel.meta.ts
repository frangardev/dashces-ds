import type { ComponentMeta } from '../../meta/types';

export const heroPanelMeta: ComponentMeta = {
  name: 'HeroPanel',
  category: 'compuesto',
  status: 'beta',
  summary: 'Bloque destacado `surface-raised` dentro de una tarjeta que resume el estado del widget en una frase grande.',
  whenToUse: [
    'Arriba del widget de próximos pasos: "Hoy tienes 4 pendientes. 2 ya vencieron."',
    'Resumen de una vista de seguimiento: "Tienes 12 propuestas esperando respuesta."',
  ],
  whenNotToUse: [
    { situation: 'Mostrar un número con su tendencia.', use: 'StatCard' },
    { situation: 'Encabezar una tarjeta con un valor grande.', use: 'CardHeader con `value`' },
    { situation: 'Un aviso temporal tras una acción.', use: 'Toast' },
  ],
  anatomy: [
    { part: 'Etiqueta', description: 'Encabezado de 14 en `text-muted`: "Próximos pasos · Viernes 15".' },
    { part: 'Acción', description: 'A la derecha de la etiqueta, normalmente IconButton primary lg "Agregar tarea".' },
    { part: 'Frase', description: 'Headline (32 bold) en `text`.' },
    { part: 'Segunda línea', description: 'Misma tipografía en `text-muted`: matiza la frase.' },
    { part: 'Contenido', description: 'Debajo, normalmente un ProgressBar.' },
  ],
  variants: [
    { name: 'con progreso', description: 'Frase + barra de progreso.', whenToChoose: 'Cuando hay una meta del día o de la semana.' },
    {
      name: 'solo frase',
      description: 'Sin contenido debajo.',
      whenToChoose: 'Cuando la frase lo dice todo ("Sin pendientes para hoy.").',
    },
  ],
  states: [
    { name: 'default', description: 'Fondo `surface-raised`, radio de panel (22) y padding de 22.' },
    { name: 'textos largos', description: 'La frase se ajusta en varias líneas; la acción se queda arriba a la derecha.' },
  ],
  behavior: {
    mouse: ['El bloque no es interactivo; solo su acción.'],
    keyboard: [{ keys: 'Tab', action: 'Llega a la acción y luego al contenido.' }],
  },
  content: [
    'La frase habla de tú y en presente: "Hoy tienes 4 pendientes."',
    'La segunda línea agrega un matiz, no repite: "2 ya vencieron." Concordancia en singular: "1 ya venció."',
    'La etiqueta dice qué es y cuándo: "Próximos pasos · Viernes 15".',
  ],
  accessibility: {
    role: 'Sin rol propio; la etiqueta es un encabezado (h2 por defecto).',
    accessibleName: 'No aplica; la etiqueta funciona como título de la sección.',
    keyboard: 'Sin paradas propias.',
    announcements: 'Ninguno. Si la frase cambia al completar una tarea, el cambio lo comunica el Toast de la acción.',
  },
  colorRules: {
    accent: 'Nunca en el bloque. Su ProgressBar usa accent y es el único accent del widget.',
    danger: 'Nunca: lo vencido se dice en la segunda línea y se marca en el grupo de tareas.',
  },
  tokens: [
    { name: 'hero-panel.background / radius / padding', description: 'La caja.' },
    { name: 'hero-panel.header-gap / content-gap', description: 'Separaciones entre etiqueta, frase y contenido.' },
    { name: 'hero-panel.label.* / headline.*', description: 'Tipografía y color de etiqueta, frase y segunda línea.' },
  ],
  composition: [
    'Primer hijo de `Card inset="compact"` en el widget de próximos pasos, seguido de los TaskGroup.',
    'Contenido habitual: `ProgressBar` con `valueText` ("1 de 6 hechas").',
  ],
  doAndDont: [
    { do: '"Hoy tienes 4 pendientes." + "2 ya vencieron."', dont: 'Una frase de tres líneas con todos los datos del widget.' },
    { do: 'Un HeroPanel por tarjeta, al inicio.', dont: 'Apilar varios HeroPanel o usarlo fuera de una tarjeta.' },
  ],
  examples: [
    { storyId: 'compuestos-heropanel--with-progress', description: 'Frase, acción y progreso.' },
    { storyId: 'compuestos-heropanel--headline-only', description: 'Solo frase.' },
    { storyId: 'compuestos-heropanel--all-done', description: 'Todo hecho.' },
    { storyId: 'compuestos-heropanel--long-headline', description: 'Textos largos.' },
  ],
  relatedComponents: ['Card', 'ProgressBar', 'IconButton', 'TaskGroup'],
};
