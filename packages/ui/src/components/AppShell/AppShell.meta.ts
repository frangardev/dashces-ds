import type { ComponentMeta } from '../../meta/types';

export const appShellMeta: ComponentMeta = {
  name: 'AppShell',
  category: 'estructura',
  status: 'beta',
  summary:
    'Estructura de una vista: barra lateral fija, contenido centrado con ancho máximo y, en pantallas angostas, barra superior con menú.',
  whenToUse: [
    'La raíz de cada vista de una app de gestión: tablero de métricas, lista de empresas, tareas.',
    'Cuando la app tiene navegación principal persistente (`Sidebar`).',
  ],
  whenNotToUse: [
    { situation: 'Una pantalla sin navegación (inicio de sesión, error).', use: 'Un contenedor propio con `bg-canvas`' },
    { situation: 'Un panel lateral de detalle.', use: 'Drawer' },
    { situation: 'Agrupar contenido dentro de una vista.', use: 'Card' },
  ],
  anatomy: [
    { part: 'Enlace "Saltar al contenido"', description: 'Oculto hasta recibir foco; lleva el foco al contenido.' },
    { part: 'Barra lateral', description: 'El `sidebar`, fijo a la izquierda desde md, con margen de 8.' },
    { part: 'Barra superior', description: 'Solo en pantallas angostas: botón de menú y marca.' },
    { part: 'Menú', description: 'Drawer desde la izquierda con la misma `Sidebar`; se cierra al navegar.' },
    { part: 'Contenido', description: '`main`, centrado, ancho máximo `size.content` (1240), bloques separados por 16.' },
  ],
  variants: [
    { name: 'ancha (md en adelante)', description: 'Barra lateral fija y contenido a la derecha.', whenToChoose: 'Automático.' },
    { name: 'angosta', description: 'Barra superior y menú en panel.', whenToChoose: 'Automático por debajo de md.' },
  ],
  states: [
    { name: 'default', description: 'Fondo `canvas`, barra y contenido.' },
    { name: 'menú abierto', description: 'Panel modal con la navegación; el resto queda inerte.' },
    { name: 'foco en el salto', description: 'El enlace aparece arriba a la izquierda, en `surface-inverse`.' },
  ],
  behavior: {
    mouse: ['Botón de menú (angosta): abre la navegación; elegir un destino la cierra.', 'Clic fuera del menú lo cierra.'],
    keyboard: [
      { keys: 'Tab (primero)', action: 'Enfoca "Saltar al contenido"; Enter lleva el foco al contenido.' },
      { keys: 'Escape', action: 'Cierra el menú y devuelve el foco al botón.' },
    ],
  },
  content: [
    'La marca de la barra superior es corta: logo y nombre ("Estudio Norte").',
    'El título de la vista va en `PageHeader`, no en la barra.',
  ],
  accessibility: {
    role: '`main` para el contenido; `navigation` dentro de la barra; `dialog` para el menú.',
    accessibleName: 'Botón de menú: `menuLabel` ("Abrir menú"). Menú: `menuTitle` ("Menú").',
    keyboard: 'Enlace de salto como primera parada; menú modal con foco atrapado.',
    announcements: 'El menú se anuncia como diálogo con su título.',
  },
  colorRules: { accent: 'Nunca en la estructura.', danger: 'Nunca en la estructura.' },
  tokens: [
    { name: 'app-shell.background', description: 'Fondo de la página.' },
    { name: 'app-shell.sidebar-inset', description: 'Margen alrededor de la barra lateral.' },
    { name: 'app-shell.content-max-width / padding-x / padding-x-wide / padding-top / padding-bottom / gap', description: 'Contenido.' },
    { name: 'app-shell.topbar.*', description: 'Barra superior de pantallas angostas.' },
    { name: 'app-shell.skip-link.*', description: 'Enlace "Saltar al contenido".' },
  ],
  composition: [
    '`<AppShell sidebar={<Sidebar … />} brand={…}>` con `PageHeader` y filas de `Card` como hijos.',
    'Filas con rejilla: `grid gap-4 md:grid-cols-3` para tres StatCard; embudo y pastel con `lg:grid-cols-3` y el embudo en `lg:col-span-2` (2/3 + 1/3).',
    'El tablero completo está en Storybook, en Patrones/Tablero.',
  ],
  doAndDont: [
    { do: 'Una sola AppShell por vista, en la raíz.', dont: 'Anidar AppShell dentro de una tarjeta.' },
    { do: 'Dejar que AppShell lleve la Sidebar al menú en móvil.', dont: 'Renderizar otra navegación para móvil.' },
  ],
  examples: [
    { storyId: 'estructura-appshell--default', description: 'Vista con barra, encabezado y tarjetas.' },
    { storyId: 'estructura-appshell--mobile-menu', description: 'Menú en pantallas angostas.' },
    { storyId: 'estructura-appshell--skip-link', description: 'Saltar al contenido con teclado.' },
  ],
  relatedComponents: ['Sidebar', 'PageHeader', 'Drawer', 'Card'],
};
