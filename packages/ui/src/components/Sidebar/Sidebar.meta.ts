import type { ComponentMeta } from '../../meta/types';

export const sidebarMeta: ComponentMeta = {
  name: 'Sidebar',
  category: 'estructura',
  status: 'beta',
  summary:
    'Barra lateral de navegación principal: marca, grupos de destinos con ícono y conteo, pie con el usuario; se colapsa a solo íconos.',
  whenToUse: [
    'Navegación principal de la app: Inicio, Tareas, Métricas, Empresas, Oportunidades, Ajustes.',
    'Dentro de `AppShell` (prop `sidebar`), que la fija a la izquierda y la lleva a un menú en pantallas angostas.',
  ],
  whenNotToUse: [
    { situation: 'Cambiar entre vistas de una misma tarjeta (Este mes / 3 meses).', use: 'SegmentedControl' },
    { situation: 'Filtrar una lista por estado.', use: 'FilterTabs' },
    { situation: 'Mostrar el detalle de un registro a un lado.', use: 'Drawer' },
    { situation: 'Más de ~10 destinos o niveles anidados.', use: 'Agrupa en secciones; la barra no tiene submenús' },
  ],
  anatomy: [
    {
      part: 'Marca',
      description:
        'Logo (siempre visible) y nombre (se oculta al colapsar), estilo `title`. El logo se centra en una caja del ancho de los círculos de los ítems.',
    },
    { part: 'Sección', description: 'Título opcional en `caption` gris y su lista de destinos.' },
    {
      part: 'Ítem',
      description:
        'Ícono de 16 dentro de un círculo de 44 con fondo `surface-sunken` (como IconButton secondary) + nombre + conteo opcional. Colapsada, el ítem es solo el círculo.',
    },
    { part: 'Pie', description: 'Usuario actual (Avatar + nombre) y el botón circular de colapsar (IconButton secondary de 44).' },
  ],
  variants: [
    { name: 'expandida', description: 'Ancho `size.sidebar` (248), con nombres.', whenToChoose: 'Por defecto.' },
    {
      name: 'colapsada',
      description: 'Ancho `size.sidebar-collapsed` (72), solo íconos; el nombre se ve al pasar el mouse.',
      whenToChoose: 'Vistas densas (tablas anchas, kanban) donde el espacio horizontal importa.',
    },
    { name: 'con enlaces', description: 'Ítems con `href` y `linkAs` (Link de Next.js).', whenToChoose: 'Apps con rutas.' },
    {
      name: 'en menú',
      description: 'Dentro de AppShell en pantallas angostas: sin fondo propio ni botón de colapsar.',
      whenToChoose: 'Automático.',
    },
  ],
  states: [
    { name: 'default', description: 'Ítems en `text-muted`.' },
    { name: 'hover', description: 'El círculo pasa a `surface-raised` y el ícono y el nombre a `text`.' },
    { name: 'focus', description: 'Anillo de foco visible alrededor del ítem.' },
    {
      name: 'actual',
      description:
        '`aria-current="page"`: círculo invertido (`surface-inverse` con ícono `text-inverse`) y nombre en `text` seminegrita. Nunca accent.',
    },
    { name: 'colapsada', description: 'Nombres, títulos y conteos quedan solo para lector de pantalla.' },
  ],
  behavior: {
    mouse: ['Clic en un ítem: llama a `onNavigate(item)` y, si tiene `href`, navega.', 'El botón del pie colapsa o expande.'],
    keyboard: [
      { keys: 'Tab / Shift+Tab', action: 'Recorre los destinos y el botón de colapsar.' },
      { keys: 'Enter', action: 'Elige el destino (enlace o botón).' },
      { keys: 'Espacio', action: 'Elige el destino cuando es botón; colapsa o expande.' },
    ],
  },
  content: [
    'Nombres de una o dos palabras, en mayúscula inicial: "Empresas", "Oportunidades", no "Listado de empresas".',
    'Conteos solo si piden acción (tareas pendientes, leads nuevos); con separador de miles: "1,240".',
    'Títulos de sección cortos: "Ventas", "Cuenta".',
  ],
  accessibility: {
    role: '`complementary` (aside) con `navigation` dentro.',
    accessibleName: 'Navegación: `label` ("Principal"). Cada ítem: su nombre y conteo ("Empresas 40").',
    keyboard: 'Orden natural de tabulación; botón de colapsar con nombre que cambia ("Colapsar menú" / "Expandir menú").',
    announcements: 'El destino actual se anuncia como "página actual" (`aria-current`).',
    notes: ['Colapsada, los nombres siguen disponibles para lector de pantalla y como `title` al pasar el mouse.'],
  },
  colorRules: {
    accent: 'Nunca: el destino actual se marca con el círculo invertido y el peso, no con accent.',
    danger: 'Nunca. Un conteo de vencidas no va en coral aquí; el detalle vive en la vista de tareas.',
  },
  tokens: [
    { name: 'sidebar.width / width-collapsed', description: 'Anchos expandida y colapsada.' },
    { name: 'sidebar.background / radius / padding / gap', description: 'Panel.' },
    { name: 'sidebar.brand.*', description: 'Marca.' },
    { name: 'sidebar.section.*', description: 'Títulos de sección y espacio entre ítems.' },
    { name: 'sidebar.item.* / item.icon-box.* / item.active.* / item.count.*', description: 'Ítems, círculo del ícono, actual y conteo.' },
    { name: 'sidebar.transition-duration / transition-easing', description: 'Animación al colapsar.' },
  ],
  composition: [
    'En `AppShell` como `sidebar`.',
    'Logo de la marca con `Avatar` o una imagen de 34; pie con `Avatar` + nombre del usuario.',
    'Controlada desde el router: `currentId` = ruta actual; `onNavigate` para cerrar paneles o registrar analítica.',
  ],
  doAndDont: [
    { do: 'Marcar la página actual con `currentId`.', dont: 'Pintar el ítem activo de accent.' },
    { do: 'Agrupar destinos en secciones con título.', dont: 'Una lista larga de 15 destinos sin grupos.' },
    { do: 'Usar íconos de lucide con trazo del sistema.', dont: 'Ítems sin ícono: colapsada no se distinguirían.' },
  ],
  examples: [
    { storyId: 'estructura-sidebar--default', description: 'Barra con marca, secciones y pie.' },
    { storyId: 'estructura-sidebar--navigate', description: 'Cambiar de destino con mouse y teclado.' },
    { storyId: 'estructura-sidebar--collapsible', description: 'Colapsar y expandir.' },
    { storyId: 'estructura-sidebar--collapsed', description: 'Colapsada desde el inicio.' },
    { storyId: 'estructura-sidebar--with-links', description: 'Ítems con enlaces.' },
  ],
  relatedComponents: ['AppShell', 'PageHeader', 'Avatar', 'Drawer'],
};
