import type { ComponentMeta } from '../../meta/types';

export const toastMeta: ComponentMeta = {
  name: 'Toast',
  category: 'compuesto',
  status: 'beta',
  summary:
    'Aviso breve y temporal del resultado de una acción ("Tarea completada"), con acción opcional ("Deshacer"). Se muestra con `useToast()` dentro de `ToastProvider`.',
  whenToUse: [
    'Confirmar una acción que no tiene otro reflejo visible: "Propuesta enviada".',
    'Ofrecer deshacer: "Tarea completada · Deshacer".',
    'Informar un error al guardar (`tone="danger"`).',
  ],
  whenNotToUse: [
    { situation: 'Un error de un campo del formulario.', use: 'La prop `error` del campo (Input, Select)' },
    { situation: 'Una lista o vista sin datos.', use: 'EmptyState' },
    { situation: 'Información que la persona necesita para decidir.', use: 'Texto en la vista o un Drawer' },
  ],
  anatomy: [
    { part: 'Ícono', description: 'Info (default), check (success) en `text-muted`; alerta en `danger` (danger).' },
    { part: 'Título', description: '14 semibold en `text`.' },
    { part: 'Descripción', description: 'Opcional, caption en `text`.' },
    { part: 'Acción', description: 'Opcional, Button ghost sm.' },
    { part: 'Cerrar', description: 'IconButton ghost sm "Cerrar aviso".' },
    { part: 'Pila (ToastProvider)', description: 'Esquina inferior derecha, separada 24; máximo 3 avisos.' },
  ],
  variants: [
    { name: 'default', description: 'Ícono de información.', whenToChoose: 'Avisos neutros: "Recordatorio creado".' },
    { name: 'success', description: 'Ícono de check, sin verde.', whenToChoose: 'Una acción salió bien.' },
    { name: 'danger', description: 'Ícono `danger`, rol `alert`, no se cierra solo.', whenToChoose: 'Algo falló.' },
  ],
  states: [
    { name: 'entrando', description: 'Aparece desde abajo con opacidad (duración `base`).' },
    { name: 'pausado', description: 'Con el mouse o el foco encima, el tiempo se detiene.' },
    { name: 'cerrándose solo', description: 'A los 5 s (prop `duration`); los `danger` esperan a que se cierren.' },
  ],
  behavior: {
    mouse: [
      'La acción ejecuta `onClick` y cierra el aviso.',
      'El botón de cerrar lo quita.',
      'Pasar el mouse sobre la pila pausa el cierre automático.',
    ],
    keyboard: [
      { keys: 'Tab', action: 'Llega a la acción y al botón de cerrar.' },
      { keys: 'Escape', action: 'Con el foco dentro de un aviso, lo cierra.' },
    ],
  },
  content: [
    'Título en pasado y corto: "Tarea completada", "No se pudo guardar".',
    'Descripción con el objeto: "Llamada de diagnóstico · Pago Claro".',
    'Errores con el siguiente paso: "Revisa tu conexión e inténtalo de nuevo."',
    'Acción con un verbo: "Deshacer", "Ver tarea".',
  ],
  accessibility: {
    role: '`status` (default y success) o `alert` (danger), dentro de una región "Notificaciones" con `aria-live="polite"`.',
    accessibleName: 'La región se llama "Notificaciones" (prop `label`).',
    keyboard: 'Escape cierra el aviso enfocado. No roba el foco al aparecer.',
    announcements: 'Los avisos normales se anuncian sin interrumpir; los de error, de inmediato.',
    notes: ['El tiempo se pausa con foco o mouse (WCAG 2.2.1). Los errores no se cierran solos.'],
  },
  colorRules: { accent: 'Nunca.', danger: 'Solo en el ícono de un aviso `danger`.' },
  tokens: [
    {
      name: 'toast.background / border / border-width / radius / padding-x / padding-y / gap / shadow / max-width',
      description: 'La caja: `surface` con borde `border-strong` para verse sobre canvas y sobre tarjetas.',
    },
    { name: 'toast.offset / stack-gap', description: 'Posición de la pila.' },
    { name: 'toast.title.* / description.*', description: 'Tipografía y color.' },
    { name: 'toast.icon / icon-danger / icon-size / icon-stroke-width', description: 'Ícono.' },
    { name: 'toast.transition-duration / transition-easing', description: 'Entrada.' },
  ],
  composition: [
    '`ToastProvider` una vez cerca de la raíz; `useToast().toast({...})` en los manejadores.',
    'Tras completar una TaskRow: "Tarea completada" con "Deshacer".',
    'Tras guardar en un Drawer: cerrar el Drawer y mostrar el aviso.',
  ],
  doAndDont: [
    { do: 'Un aviso por acción.', dont: 'Un aviso por cada fila de una acción en lote: usa uno con el conteo.' },
    { do: 'Dejar abiertos los errores hasta que se cierren.', dont: 'Errores que desaparecen antes de leerlos.' },
  ],
  examples: [
    { storyId: 'compuestos-toast--success', description: 'Éxito.' },
    { storyId: 'compuestos-toast--info', description: 'Informativo.' },
    { storyId: 'compuestos-toast--danger', description: 'Error.' },
    { storyId: 'compuestos-toast--with-undo', description: 'Con "Deshacer".' },
    { storyId: 'compuestos-toast--long-text', description: 'Textos largos.' },
    { storyId: 'compuestos-toast--with-provider', description: 'Provider: aparecer, deshacer, Escape y cierre automático.' },
  ],
  relatedComponents: ['Drawer', 'Button', 'IconButton', 'TaskRow'],
};
