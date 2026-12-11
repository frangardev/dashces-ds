import type { ComponentMeta } from '../../meta/types';

export const drawerMeta: ComponentMeta = {
  name: 'Drawer',
  category: 'compuesto',
  status: 'beta',
  summary: 'Panel lateral modal para ver o editar un registro sin salir de la vista: detalle de una empresa, formulario de oportunidad.',
  whenToUse: [
    'Abrir el detalle de una empresa desde la tabla o una oportunidad desde el Kanban.',
    'Un formulario corto (crear oportunidad, registrar llamada) que no merece una página.',
  ],
  whenNotToUse: [
    { situation: 'Confirmar el resultado de una acción.', use: 'Toast' },
    { situation: 'Un flujo largo de varios pasos o una vista que se comparte por URL.', use: 'Una página propia' },
    { situation: 'Mostrar información siempre visible.', use: 'Card dentro de la vista' },
  ],
  anatomy: [
    { part: 'Velo', description: '`scrim` sobre la vista; clic en él cierra.' },
    { part: 'Panel', description: '`surface`, radio de tarjeta, hasta 480 de ancho, separado 8 de los bordes, sombra `overlay`.' },
    { part: 'Encabezado', description: 'Título (h2, 20 semibold), descripción en `text-muted` y botón de cerrar (IconButton ghost sm).' },
    { part: 'Cuerpo', description: 'Se desplaza si no cabe.' },
    { part: 'Pie', description: 'Opcional, con divisor: "Cancelar" (secondary) y "Guardar" (primary) a la derecha.' },
  ],
  variants: [
    { name: 'detalle', description: 'Sin pie.', whenToChoose: 'Consultar un registro.' },
    { name: 'formulario', description: 'Con pie de acciones.', whenToChoose: 'Crear o editar.' },
    {
      name: 'side="start"',
      description: 'Sale desde la izquierda.',
      whenToChoose: 'Navegación en pantallas angostas (lo usa AppShell). Para detalle y formularios, el lado por defecto (derecha).',
    },
  ],
  states: [
    { name: 'cerrado', description: 'No se ve ni ocupa espacio.' },
    {
      name: 'abierto',
      description: 'Entra desde su lado, derecha por defecto (duración `slow`, curva `emphasized`; sin animación con movimiento reducido).',
    },
    { name: 'contenido largo', description: 'Solo el cuerpo se desplaza; encabezado y pie quedan fijos.' },
  ],
  behavior: {
    mouse: ['El botón de cerrar y el clic en el velo llaman a `onOpenChange(false)`.', 'Los clics dentro del panel no lo cierran.'],
    keyboard: [
      { keys: 'Escape', action: 'Llama a `onOpenChange(false)`.' },
      { keys: 'Tab / Mayús + Tab', action: 'El foco queda dentro del panel.' },
      { keys: '—', action: 'Al abrir, el foco va al primer elemento enfocable; al cerrar, vuelve al botón que lo abrió.' },
    ],
  },
  content: [
    'Título = el registro o la acción: "Nova Logística", "Nueva oportunidad".',
    'Descripción con contexto breve: "Logística · Monterrey".',
    'Botones del pie con verbo: "Guardar", "Cancelar".',
  ],
  accessibility: {
    role: '`dialog` modal (elemento `<dialog>` nativo con `showModal`): el resto de la página queda inerte.',
    accessibleName: 'El título (aria-labelledby). La descripción se asocia con aria-describedby.',
    keyboard: 'Foco atrapado, Escape cierra, el foco vuelve al disparador.',
    announcements: 'Al abrir, el lector anuncia el diálogo con su título y descripción.',
  },
  colorRules: { accent: 'Nunca en el panel.', danger: 'Nunca en el panel; solo en el contenido vencido que muestre.' },
  tokens: [
    { name: 'drawer.width / offset / radius / padding / background / shadow', description: 'El panel.' },
    { name: 'drawer.scrim', description: 'Velo detrás del panel.' },
    { name: 'drawer.header-* / body-* / gap', description: 'Espaciado.' },
    { name: 'drawer.title.* / description.*', description: 'Tipografía y color.' },
    { name: 'drawer.footer-border / footer-border-width', description: 'Divisor del pie.' },
    { name: 'drawer.transition-duration / transition-easing', description: 'Entrada.' },
  ],
  composition: [
    'Detalle de empresa: StatusLabel + StageStepper + TaskGroup + Timeline.',
    'Formulario: Input, Select, Textarea; Button secondary y primary en el pie.',
  ],
  doAndDont: [
    { do: 'Un Drawer a la vez.', dont: 'Abrir un Drawer encima de otro.' },
    { do: 'Guardar y cerrar con un solo botón primary.', dont: 'Cerrar al guardar sin confirmar con un Toast.' },
  ],
  examples: [
    { storyId: 'compuestos-drawer--default', description: 'Abrir, Escape y foco de vuelta.' },
    { storyId: 'compuestos-drawer--with-form', description: 'Formulario con pie y foco atrapado.' },
    { storyId: 'compuestos-drawer--close-button', description: 'Cerrar con el botón.' },
    { storyId: 'compuestos-drawer--open-by-default', description: 'Abierto, con título largo.' },
    { storyId: 'compuestos-drawer--from-start', description: 'Desde la izquierda.' },
  ],
  relatedComponents: ['Toast', 'StageStepper', 'Timeline', 'Button', 'IconButton', 'AppShell'],
};
