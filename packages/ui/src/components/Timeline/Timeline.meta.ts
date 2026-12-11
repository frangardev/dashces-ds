import type { ComponentMeta } from '../../meta/types';

export const timelineMeta: ComponentMeta = {
  name: 'Timeline',
  category: 'compuesto',
  status: 'beta',
  summary: 'Historial de actividad de un registro: llamadas, correos, propuestas y cambios de etapa, del más reciente al más antiguo.',
  whenToUse: ['La pestaña de actividad en el detalle de una empresa u oportunidad.', 'Ver qué se hizo antes de llamar a un cliente.'],
  whenNotToUse: [
    { situation: 'Lo que falta por hacer.', use: 'TaskGroup + TaskRow' },
    { situation: 'Comparar registros en columnas.', use: 'RecordTable' },
    { situation: 'Ver en qué etapa va una oportunidad.', use: 'StageStepper' },
  ],
  anatomy: [
    { part: 'Marcador', description: 'Círculo `surface-sunken` de 38 con el ícono del tipo de evento.' },
    { part: 'Línea', description: 'Une los marcadores; no aparece después del último.' },
    { part: 'Título', description: 'Qué pasó, 14 en `text`.' },
    { part: 'Hora', description: 'A la derecha del título, caption en `text-muted`, en un `<time>`.' },
    { part: 'Descripción', description: 'Opcional, caption en `text-muted`.' },
  ],
  variants: [
    { name: 'tone="default"', description: 'Ícono en `text-muted`.', whenToChoose: 'Casi todos los eventos.' },
    { name: 'tone="danger"', description: 'Ícono en `danger`.', whenToChoose: 'Seguimiento vencido, oportunidad perdida.' },
  ],
  states: [
    { name: 'varios eventos', description: 'Unidos por la línea.' },
    { name: 'un evento', description: 'Sin línea.' },
    { name: 'vacío', description: 'Texto "Sin actividad registrada." en `text-muted`.' },
    { name: 'textos largos', description: 'El título se ajusta; la hora baja a la siguiente línea si no cabe.' },
  ],
  behavior: {
    mouse: ['No es interactivo.'],
    keyboard: [{ keys: '—', action: 'Sin paradas; se recorre como lista.' }],
  },
  content: [
    'Título en pasado con el objeto: "Llamada con Andrea Ruiz", "Pasó a Propuesta".',
    'Hora relativa reciente ("Hoy · 11:30", "Ayer") y fecha corta para lo antiguo ("8 dic").',
    'Pasa `dateTime` en ISO para que la fecha sea legible por máquinas.',
  ],
  accessibility: {
    role: '`list` ordenada.',
    accessibleName: '`label` ("Actividad de Nova Logística").',
    keyboard: 'Sin paradas.',
    announcements: 'Ninguno; los íconos son decorativos, el título dice qué pasó.',
  },
  colorRules: {
    accent: 'Nunca.',
    danger: 'Solo en el ícono de eventos negativos (`tone="danger"`); el texto queda en gris.',
  },
  tokens: [
    { name: 'timeline.gap / item-gap', description: 'Espaciado.' },
    { name: 'timeline.marker-* / icon-*', description: 'Marcador e ícono (incluye `marker-icon-danger`).' },
    { name: 'timeline.line / line-width', description: 'Línea que une los eventos.' },
    { name: 'timeline.title.* / description.* / time.*', description: 'Tipografía y color.' },
  ],
  composition: [
    'En el Drawer de una empresa, debajo del StageStepper.',
    'Dentro de una Card con `CardHeader variant="title"` "Actividad".',
  ],
  doAndDont: [
    { do: 'El evento más reciente arriba.', dont: 'Mezclar órdenes entre vistas.' },
    { do: 'Un ícono por tipo de evento (teléfono, correo, documento).', dont: 'El mismo punto para todo.' },
  ],
  examples: [
    { storyId: 'compuestos-timeline--default', description: 'Historial de una empresa.' },
    { storyId: 'compuestos-timeline--single-event', description: 'Un evento.' },
    { storyId: 'compuestos-timeline--empty', description: 'Vacío.' },
    { storyId: 'compuestos-timeline--long-texts', description: 'Textos largos.' },
  ],
  relatedComponents: ['Drawer', 'StageStepper', 'TaskRow', 'EmptyState'],
};
