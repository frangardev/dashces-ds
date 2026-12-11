import type { ComponentMeta } from '../../meta/types';

export const segmentedControlMeta: ComponentMeta = {
  name: 'SegmentedControl',
  category: 'base',
  status: 'beta',
  summary: 'Elige una opción entre 2 y 5 excluyentes, siempre visibles: el periodo de una gráfica o la vista de una lista.',
  whenToUse: ['Periodo de un reporte: "Este mes", "3 meses", "Este año".', 'Cambiar entre vista de tabla y de tablero.'],
  whenNotToUse: [
    { situation: 'Filtrar una lista mostrando conteos por estado.', use: 'FilterTabs' },
    { situation: 'Más de 5 opciones.', use: 'Select' },
    { situation: 'Una acción (no una selección).', use: 'Button' },
  ],
  anatomy: [
    { part: 'Contenedor', description: 'Pill en `surface` con padding y separación de 4.' },
    { part: 'Segmento', description: 'Botón de 36 de alto, `typography.label-sm` en `text-muted`.' },
    { part: 'Segmento activo', description: 'Fondo `surface-raised`, texto `text` en semibold.' },
  ],
  variants: [{ name: 'única', description: 'Pill con segmentos.', whenToChoose: 'Siempre.' }],
  states: [
    { name: 'activo', description: '`surface-raised` + `text` semibold.' },
    { name: 'hover', description: 'Texto `text` en segmentos inactivos.' },
    { name: 'focus', description: 'Anillo `focus-ring` en el segmento enfocado.' },
    { name: 'disabled', description: 'Segmento con opacidad 0.4; las flechas lo saltan.' },
  ],
  behavior: {
    mouse: ['Clic elige el segmento y llama a `onValueChange(value)` si cambió.'],
    keyboard: [
      { keys: 'Tab', action: 'Entra al segmento elegido (un solo punto de tabulación para todo el grupo).' },
      { keys: 'Flecha derecha / abajo', action: 'Elige el siguiente (vuelve al inicio al final).' },
      { keys: 'Flecha izquierda / arriba', action: 'Elige el anterior.' },
      { keys: 'Inicio / Fin', action: 'Elige el primero / el último.' },
    ],
  },
  content: ['Etiquetas de 1 a 2 palabras, del mismo tipo y en orden natural ("Este mes", "3 meses", "Este año").'],
  accessibility: {
    role: 'radiogroup con radios.',
    accessibleName: '`aria-label` del grupo ("Periodo"); cada segmento, su texto.',
    keyboard: 'Foco itinerante con flechas.',
    announcements: 'El segmento elegido se anuncia como "seleccionado".',
  },
  colorRules: { accent: 'Nunca.', danger: 'Nunca.' },
  tokens: [
    { name: 'segmented-control.background / padding / gap / radius', description: 'Contenedor.' },
    { name: 'segmented-control.item.*', description: 'height, padding-x, text, text-hover, typography.' },
    { name: 'segmented-control.active.*', description: 'background, text, typography.' },
  ],
  composition: ['En el encabezado de una tarjeta de gráfica, alineado a la derecha.'],
  doAndDont: [
    { do: 'Tres periodos excluyentes.', dont: 'Un segmento "Exportar" junto a los periodos.' },
    { do: 'Segmento activo en gris claro.', dont: 'Segmento activo en accent.' },
  ],
  examples: [
    { storyId: 'base-segmentedcontrol--default', description: 'Periodos.' },
    { storyId: 'base-segmentedcontrol--keyboard', description: 'Flechas, Inicio y Fin.' },
    { storyId: 'base-segmentedcontrol--with-disabled', description: 'Con un segmento deshabilitado.' },
  ],
  relatedComponents: ['FilterTabs', 'Select'],
};
