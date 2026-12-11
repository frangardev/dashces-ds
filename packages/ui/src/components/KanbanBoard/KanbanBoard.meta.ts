import type { ComponentMeta } from '../../meta/types';

export const kanbanBoardMeta: ComponentMeta = {
  name: 'KanbanBoard',
  category: 'compuesto',
  status: 'beta',
  summary:
    'Tablero de oportunidades por etapa (`KanbanBoard`) con tarjetas de oportunidad (`DealCard`) que se mueven arrastrando o con Alt + flechas.',
  whenToUse: [
    'Seguir el pipeline de ventas: cuántas oportunidades y cuánto dinero hay en cada etapa.',
    'Mover una oportunidad a la siguiente etapa después de una llamada o una propuesta.',
  ],
  whenNotToUse: [
    { situation: 'Comparar muchas oportunidades por columnas (monto, fecha, responsable).', use: 'RecordTable' },
    { situation: 'Ver la conversión entre etapas.', use: 'FunnelChart (paso 4)' },
    { situation: 'Ver la etapa de una sola oportunidad.', use: 'StageStepper' },
  ],
  anatomy: [
    { part: 'Región con scroll', description: 'Contenedor con nombre; se desplaza en horizontal.' },
    { part: 'Columna', description: 'Caja `surface` de 288 de ancho con radio de tarjeta: título de etapa y meta ("3 · $245,000").' },
    { part: 'DealCard', description: 'Fondo `surface-raised`, radio 16: nombre, empresa, señal, próximo paso, monto y responsable.' },
    { part: 'Columna vacía', description: '"Sin oportunidades" en `text-muted`.' },
    { part: 'Avisos', description: 'Región `status` oculta que anuncia los movimientos.' },
  ],
  variants: [
    { name: 'solo lectura', description: 'Sin `onMoveDeal` ni `onOpenDeal`: tarjetas sin botones.', whenToChoose: 'Reportes.' },
    {
      name: 'con apertura',
      description: '`onOpenDeal`: el nombre de cada tarjeta es un botón que la cubre.',
      whenToChoose: 'Abrir el detalle en un Drawer.',
    },
    { name: 'movible', description: '`onMoveDeal`: arrastrar y soltar o Alt + flechas.', whenToChoose: 'Gestión diaria del pipeline.' },
    { name: 'DealCard suelta', description: 'La tarjeta sin tablero.', whenToChoose: 'Destacar una oportunidad en otra vista.' },
  ],
  states: [
    {
      name: 'hover / foco',
      description:
        'Con `onOpen`, el cursor es de enlace en toda la tarjeta; con teclado aparece el anillo `focus-ring` alrededor de la tarjeta.',
    },
    { name: 'arrastrando', description: 'La tarjeta baja a opacidad 0.4 y la columna de destino toma `surface-hover`.' },
    { name: 'próximo paso vencido', description: 'La fecha dice "Vencido: Ayer" en `danger`.' },
    { name: 'columna vacía', description: 'Texto "Sin oportunidades".' },
  ],
  behavior: {
    mouse: [
      'Arrastrar una tarjeta a otra columna llama a `onMoveDeal(id, etapa)`. El padre actualiza `deals`.',
      'Clic en la tarjeta (en cualquier parte) llama a `onOpenDeal(id)`.',
    ],
    keyboard: [
      { keys: 'Tab', action: 'Enfoca la región y luego cada tarjeta.' },
      { keys: 'Enter / Espacio', action: 'Abre la oportunidad.' },
      {
        keys: 'Alt + →  /  Alt + ←',
        action: 'Mueve la tarjeta a la etapa siguiente o anterior; el foco la sigue y se anuncia "Pago Claro pasó a Propuesta."',
      },
    ],
  },
  content: [
    'Nombre de la oportunidad = qué se vende ("Portal de clientes"); la empresa va abajo.',
    'Montos sin decimales en pesos: "$120,000". La meta de la columna suma los montos: "3 · $245,000".',
    'Próximo paso en infinitivo con fecha corta: "Enviar propuesta · Ayer".',
  ],
  accessibility: {
    role: 'Región con nombre; cada columna es una `region` con encabezado h3; las tarjetas son `article` en una lista.',
    accessibleName: '`label` para el tablero; el título de etapa para cada columna; el nombre de la oportunidad para su botón.',
    keyboard: 'Mover no depende del mouse: Alt + flechas en el botón de la tarjeta.',
    announcements: 'Cada movimiento se anuncia en una región `status`. Las instrucciones se leen como descripción del botón.',
  },
  colorRules: {
    accent: 'Solo en la señal de compra (SignalBadge) de una tarjeta, máximo una por tarjeta.',
    danger: 'Solo en la fecha de un próximo paso vencido.',
  },
  tokens: [
    { name: 'kanban-board.gap / column-width / column-background / column-radius / column-padding / column-gap', description: 'Columnas.' },
    { name: 'kanban-board.header-* / empty.*', description: 'Encabezado y vacío de columna.' },
    { name: 'kanban-board.drop-background', description: 'Columna de destino al arrastrar.' },
    { name: 'deal-card.background / radius / padding / gap', description: 'Caja de la tarjeta.' },
    { name: 'deal-card.title.* / company.* / amount.* / due.*', description: 'Tipografía y color (incluye `due.overdue-text`).' },
    { name: 'deal-card.dragging-opacity', description: 'Opacidad mientras se arrastra.' },
  ],
  composition: [
    'A pantalla completa en la vista de pipeline, debajo de un PageHeader con SegmentedControl de periodo.',
    '`onOpenDeal` abre un Drawer con StageStepper y Timeline.',
    'Avatar del responsable y SignalBadge dentro de la tarjeta.',
  ],
  doAndDont: [
    { do: 'Actualizar `deals` en `onMoveDeal` para que la tarjeta cambie de columna.', dont: 'Mover la tarjeta en el DOM a mano.' },
    { do: 'Usar las mismas etapas que el embudo.', dont: 'Columnas con nombres distintos a los del resto del CRM.' },
    { do: 'Una señal por tarjeta.', dont: 'Varias SignalBadge o un fondo ámbar en la tarjeta.' },
  ],
  examples: [
    { storyId: 'compuestos-kanbanboard--read-only', description: 'Solo lectura, con columna vacía y vencido.' },
    { storyId: 'compuestos-kanbanboard--keyboard-move', description: 'Mover con Alt + flechas y abrir con Enter.' },
    { storyId: 'compuestos-kanbanboard--open-with-mouse', description: 'Abrir con clic en la tarjeta.' },
    { storyId: 'compuestos-kanbanboard--many-deals', description: 'Muchas tarjetas.' },
    { storyId: 'compuestos-kanbanboard--single-deal-card', description: 'DealCard suelta con textos largos.' },
  ],
  relatedComponents: ['StageStepper', 'Avatar', 'SignalBadge', 'Drawer', 'RecordTable'],
};
