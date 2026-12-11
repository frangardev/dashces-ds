import type { ComponentMeta } from '../../meta/types';

export const progressBarMeta: ComponentMeta = {
  name: 'ProgressBar',
  category: 'base',
  status: 'beta',
  summary: 'Barra de avance con relleno accent y texto opcional: "1 de 6 hechas".',
  whenToUse: ['Avance del día en el widget de próximos pasos.', 'Avance hacia la meta de ventas del mes.'],
  whenNotToUse: [
    { situation: 'Comparar varias categorías o etapas.', use: 'FunnelChart o PieChart' },
    { situation: 'Una carga sin porcentaje conocido.', use: 'Indicador `loading` del botón' },
  ],
  anatomy: [
    { part: 'Pista', description: 'Barra de 6 en `text` con opacidad `opacity.track` (0.1).' },
    { part: 'Relleno', description: '`accent`, de izquierda a derecha, animado con `duration.base`.' },
    { part: 'Texto', description: '`typography.caption` en `text-muted` a la derecha.' },
  ],
  variants: [
    { name: 'con texto', description: 'Barra + texto.', whenToChoose: 'Por defecto.' },
    { name: 'sin texto', description: 'Solo barra; se anuncia el porcentaje.', whenToChoose: 'Cuando el número ya está cerca.' },
  ],
  states: [
    { name: 'vacío (0)', description: 'Solo la pista.' },
    { name: 'parcial', description: 'Relleno proporcional.' },
    { name: 'completo', description: 'Relleno al 100 %.' },
    { name: 'datos inválidos', description: '`max` ≤ 0 o valores no numéricos se muestran como 0 %.' },
  ],
  behavior: { mouse: ['No es interactivo.'], keyboard: [{ keys: '—', action: 'No recibe foco.' }] },
  content: ['Texto con cantidades, no porcentajes: "1 de 6 hechas", "$420,000 de $600,000".'],
  accessibility: {
    role: 'progressbar.',
    accessibleName: '`label` ("Tareas de hoy").',
    keyboard: 'No aplica.',
    announcements: 'aria-valuetext = `valueText` o el porcentaje.',
  },
  colorRules: {
    accent: 'Sí, en el relleno. Es el único accent del widget: si hay ProgressBar, no hay otro accent en esa tarjeta.',
    danger: 'Nunca.',
  },
  tokens: [
    { name: 'progress-bar.height / radius', description: 'Forma.' },
    { name: 'progress-bar.track / track-opacity / fill', description: 'Colores.' },
    { name: 'progress-bar.gap / label.*', description: 'Texto.' },
    { name: 'progress-bar.transition-duration / transition-easing', description: 'Animación.' },
  ],
  composition: ['En el HeroPanel del widget de próximos pasos, debajo del titular.'],
  doAndDont: [
    { do: 'Una ProgressBar como único accent de la tarjeta.', dont: 'ProgressBar + SignalBadge en el mismo widget.' },
    { do: '"1 de 6 hechas".', dont: '"16.6667 %".' },
  ],
  examples: [
    { storyId: 'base-progressbar--default', description: '1 de 6.' },
    { storyId: 'base-progressbar--empty', description: 'En cero.' },
    { storyId: 'base-progressbar--complete', description: 'Completa.' },
    { storyId: 'base-progressbar--without-text', description: 'Sin texto.' },
  ],
  relatedComponents: ['HeroPanel', 'StatCard'],
};
