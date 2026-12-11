import type { ComponentMeta } from '../../meta/types';

export const pageHeaderMeta: ComponentMeta = {
  name: 'PageHeader',
  category: 'estructura',
  status: 'beta',
  summary: 'Encabezado de una vista: título grande (h1), descripción del alcance de los datos y acciones de la página.',
  whenToUse: [
    'Arriba de cada vista dentro de AppShell: "Métricas", "Empresas", "Tareas".',
    'Para los controles que afectan a toda la vista: periodo (SegmentedControl), "Agregar empresa".',
  ],
  whenNotToUse: [
    { situation: 'El título de un widget o tarjeta.', use: 'CardHeader' },
    { situation: 'Un dato grande con su explicación.', use: 'StatCard o el valor de CardHeader' },
    { situation: 'El título de un panel lateral.', use: 'El `title` de Drawer' },
  ],
  anatomy: [
    { part: 'Título', description: '`headline` (32 bold en dashces-dark). Es el `h1` de la página.' },
    { part: 'Descripción', description: '`label` en `text-muted`: periodo, alcance o fuente de los datos.' },
    { part: 'Acciones', description: 'A la derecha, alineadas abajo; bajan de línea si no caben.' },
  ],
  variants: [
    { name: 'con periodo', description: 'SegmentedControl en acciones.', whenToChoose: 'Tableros que cambian de periodo.' },
    { name: 'con acción principal', description: 'Un Button primary.', whenToChoose: 'Listas donde se crea un registro.' },
    { name: 'solo título', description: 'Sin descripción ni acciones.', whenToChoose: 'Ajustes y vistas simples.' },
  ],
  states: [
    { name: 'default', description: 'Título y descripción a la izquierda, acciones a la derecha.' },
    { name: 'título largo', description: 'El título se parte en varias líneas; las acciones bajan.' },
  ],
  behavior: {
    mouse: ['No es interactivo; solo sus acciones.'],
    keyboard: [{ keys: 'Tab', action: 'Llega a las acciones.' }],
  },
  content: [
    'Título de una a tres palabras, sustantivo: "Métricas", "Empresas".',
    'Descripción que diga qué se ve: "Datos de los últimos 3 meses.", "40 empresas · 15 en proceso".',
    'Máximo una acción primaria.',
  ],
  accessibility: {
    role: '`header` dentro de `main` (sin rol de banner), con un encabezado `h1`.',
    accessibleName: 'El título es el encabezado principal de la página.',
    keyboard: 'Sin paradas propias.',
    announcements: 'Ninguno.',
    notes: ['Usa `headingLevel={2}` solo si la vista ya tiene otro h1.'],
  },
  colorRules: { accent: 'Nunca.', danger: 'Nunca.' },
  tokens: [
    { name: 'page-header.title.* / description.*', description: 'Tipografía y color.' },
    { name: 'page-header.gap-x / gap-y / padding-* / description.gap', description: 'Espaciado.' },
  ],
  composition: ['Primer hijo de AppShell.', 'Acciones: SegmentedControl, Button, SearchInput.'],
  doAndDont: [
    { do: 'Un PageHeader por vista con un solo h1.', dont: 'Repetir el título de la vista en la primera tarjeta.' },
    { do: 'Poner el periodo en las acciones.', dont: 'Poner filtros de una sola tarjeta en el encabezado de la página.' },
  ],
  examples: [
    { storyId: 'estructura-pageheader--default', description: 'Título y descripción.' },
    { storyId: 'estructura-pageheader--with-period', description: 'Con periodo.' },
    { storyId: 'estructura-pageheader--with-primary-action', description: 'Con acción primaria.' },
    { storyId: 'estructura-pageheader--title-only', description: 'Solo título.' },
    { storyId: 'estructura-pageheader--long-title', description: 'Título largo.' },
  ],
  relatedComponents: ['AppShell', 'Sidebar', 'CardHeader', 'SegmentedControl'],
};
