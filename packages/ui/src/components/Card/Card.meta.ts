import type { ComponentMeta } from '../../meta/types';

export const cardMeta: ComponentMeta = {
  name: 'Card',
  category: 'compuesto',
  status: 'beta',
  summary:
    'Contenedor de un widget del tablero (`Card`), con encabezado opcional (`CardHeader`: etiqueta o título, valor grande, subtítulo y acciones) y pie (`CardFooter`: nota y enlace).',
  whenToUse: [
    'Cada widget de un tablero: embudo de ventas, leads por fuente, próximos pasos, tabla de empresas.',
    'Agrupar un indicador con su explicación: "7.5% de las empresas identificadas terminan en venta".',
    'Dar a una tabla o lista un título con su conteo ("Empresas · 40 empresas") y sus acciones ("Agregar empresa").',
  ],
  whenNotToUse: [
    { situation: 'Un solo indicador con tendencia.', use: 'StatCard (ya arma Card + CardHeader + tendencia)' },
    { situation: 'Un bloque destacado dentro de otra tarjeta.', use: 'HeroPanel' },
    { situation: 'Una oportunidad dentro de un tablero por etapas.', use: 'DealCard dentro de KanbanBoard' },
    { situation: 'Un panel con el detalle de un registro sobre la vista.', use: 'Drawer' },
  ],
  anatomy: [
    {
      part: 'Card',
      description: 'Caja `surface` con radio de tarjeta (28) y padding interno de 8. Es `section` por defecto; su título la nombra.',
    },
    {
      part: 'CardHeader · título',
      description: 'Encabezado (`h2` por defecto). `label`: 14 en `text`; `title`: 20 semibold en `text`.',
    },
    { part: 'CardHeader · meta', description: 'Dato junto al título en gris: "40 empresas".' },
    {
      part: 'CardHeader · valor',
      description: 'Número protagonista en `display` (44 bold) con cifras tabulares; baja a `headline` (32) en tarjetas angostas.',
    },
    { part: 'CardHeader · subtítulo', description: 'Explica el valor, alineado a su línea base: "leads nuevos".' },
    { part: 'CardHeader · acciones', description: 'A la derecha: IconButton, Button, SegmentedControl o SearchInput.' },
    { part: 'Cuerpo', description: 'Lo que va entre encabezado y pie: HeroPanel, TaskGroup, gráfica, RecordTable.' },
    { part: 'CardFooter', description: 'Divisor superior, nota en `text-muted` a la izquierda y acción a la derecha. Se pega al fondo.' },
  ],
  variants: [
    {
      name: 'CardHeader variant="label"',
      description: 'Etiqueta pequeña en `text` sobre un valor grande.',
      whenToChoose: 'Widgets de indicadores y gráficas.',
    },
    {
      name: 'CardHeader variant="title"',
      description: 'Título de 20 semibold con meta al lado.',
      whenToChoose: 'Tablas y listas largas ("Empresas").',
    },
    { name: 'inset="default"', description: 'Sangría de 20 en encabezado y pie.', whenToChoose: 'Tarjetas con gráficas o tablas.' },
    {
      name: 'inset="compact"',
      description: 'Sangría de 14, la misma que el padding de TaskRow.',
      whenToChoose: 'Tarjetas cuyo contenido son filas, como el widget de próximos pasos.',
    },
    {
      name: 'as',
      description: '`section` (por defecto), `article` o `div`.',
      whenToChoose: '`div` cuando la tarjeta solo agrupa visualmente y no debe ser una región con nombre.',
    },
  ],
  states: [
    { name: 'default', description: 'Fondo `surface` sobre `canvas`, sin borde ni sombra en dashces-dark.' },
    { name: 'sin encabezado', description: 'La tarjeta no tiene nombre accesible; usa `as="div"` o pasa `aria-label`.' },
    { name: 'textos largos', description: 'El título y el subtítulo se ajustan en varias líneas; las acciones bajan si no caben.' },
    {
      name: 'tarjeta angosta',
      description:
        'Si el bloque de texto mide menos de 288, el valor pasa de `display` a `headline` para no salirse. Depende del ancho de la tarjeta, no de la pantalla.',
    },
  ],
  behavior: {
    mouse: ['La tarjeta no es interactiva. Sus acciones (IconButton, Button) sí lo son.'],
    keyboard: [{ keys: 'Tab', action: 'Recorre las acciones del encabezado, el contenido y la acción del pie, en ese orden.' }],
  },
  content: [
    'Título en mayúscula inicial y sin punto: "Embudo de ventas", "Leads por fuente".',
    'El valor va ya formateado para México: "$1,240,000", "7.5%".',
    'El subtítulo explica el valor con la base: "de las empresas identificadas terminan en venta · 3 de 40".',
    'Título de hasta 4 o 5 palabras y subtítulo de una idea. Si necesitas más contexto, ponlo en la nota del pie.',
    'La nota del pie es una conclusión, no una repetición del valor: "La mayor caída está en Conversación".',
  ],
  accessibility: {
    role: '`region` (section) o `article`; con `as="div"` no tiene rol.',
    accessibleName: 'El título de CardHeader (aria-labelledby automático). Sin CardHeader, pasa `aria-label` o usa `as="div"`.',
    keyboard: 'No agrega paradas de tabulación propias.',
    announcements: 'Ninguno.',
    notes: ['Ajusta `headingLevel` para respetar la jerarquía de la página (h2 en un tablero, h3 dentro de un Drawer).'],
  },
  colorRules: {
    accent: 'Nunca en la tarjeta. Su contenido puede tener un solo accent (barra de progreso, dato clave de una gráfica).',
    danger: 'Nunca en la tarjeta; solo en el contenido que marque algo vencido.',
  },
  tokens: [
    { name: 'card.background / radius / inner-padding / shadow', description: 'La caja.' },
    { name: 'card.inset.default / inset.compact', description: 'Sangría horizontal de encabezado y pie.' },
    { name: 'card.header.padding-top / padding-bottom / gap / value-gap / subtitle-gap', description: 'Espaciado del encabezado.' },
    {
      name: 'card.header.label.* / title.* / meta.* / value.* / subtitle.*',
      description: 'Tipografía y color de cada texto del encabezado.',
    },
    { name: 'card.footer.*', description: 'Padding, divisor (color y grosor), tipografía y color del pie.' },
  ],
  composition: [
    'Widget de próximos pasos: `Card inset="compact"` > `HeroPanel` + `TaskGroup` + `CardFooter`.',
    'Tarjeta con gráfica: `CardHeader` (título, valor, subtítulo) + gráfica + `CardFooter` con la conclusión.',
    'Tabla: `CardHeader variant="title"` con `SearchInput` y `Button`, `FilterTabs`, `RecordTable` y `CardFooter` con "Mostrando 8 de 40".',
  ],
  doAndDont: [
    {
      do: 'Un CardHeader por tarjeta, con un título que diga qué muestra.',
      dont: 'Poner dos títulos o dejar la tarjeta sin título y sin `aria-label`.',
    },
    { do: 'Una sola acción primaria por tarjeta.', dont: 'Llenar el encabezado de botones primarios.' },
    {
      do: 'Usar `inset="compact"` cuando el contenido son filas de TaskRow.',
      dont: 'Desalinear el pie de las filas con la sangría por defecto.',
    },
  ],
  examples: [
    { storyId: 'compuestos-card--kpi-header', description: 'Etiqueta, valor grande, subtítulo, acción y pie.' },
    { storyId: 'compuestos-card--title-header', description: 'Título de tabla con conteo y botón.' },
    { storyId: 'compuestos-card--with-footer-action', description: 'Sangría compacta y acción en el pie.' },
    { storyId: 'compuestos-card--without-header', description: 'Tarjeta que solo agrupa.' },
    { storyId: 'compuestos-card--long-texts', description: 'Textos largos.' },
    { storyId: 'compuestos-card--narrow', description: 'Tarjeta angosta con un monto largo y un botón de texto largo.' },
  ],
  relatedComponents: ['StatCard', 'HeroPanel', 'TaskGroup', 'RecordTable', 'Button', 'IconButton'],
};
