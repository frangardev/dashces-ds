import type { ComponentMeta } from '../../meta/types';

export const searchInputMeta: ComponentMeta = {
  name: 'SearchInput',
  category: 'base',
  status: 'beta',
  summary: 'Buscador en forma de pill con lupa y botón para limpiar, para filtrar listas y tablas mientras se escribe.',
  whenToUse: [
    'La barra de herramientas de una tabla de empresas: "Buscar empresa o contacto".',
    'Filtrar una lista larga de oportunidades o tareas.',
  ],
  whenNotToUse: [
    { situation: 'Capturar un dato de un formulario.', use: 'Input' },
    { situation: 'Filtrar por pocas categorías fijas (estado).', use: 'FilterTabs' },
  ],
  anatomy: [
    { part: 'Lupa', description: 'Ícono decorativo al inicio en `text-muted`.' },
    { part: 'Campo', description: 'Pill de 44 en `surface-sunken`; el borde pasa a `border-strong` con el foco.' },
    { part: 'Botón limpiar', description: 'Aparece cuando hay texto; borra y regresa el foco al campo.' },
    { part: 'Etiqueta', description: 'Oculta visualmente por defecto ("Buscar"); queda para lectores de pantalla.' },
  ],
  variants: [{ name: 'única', description: 'Pill con lupa.', whenToChoose: 'Siempre.' }],
  states: [
    { name: 'vacío', description: 'Placeholder en `text-muted`, sin botón limpiar.' },
    { name: 'con texto', description: 'Muestra el botón limpiar.' },
    { name: 'focus', description: 'Borde `border-strong`.' },
    { name: 'disabled', description: 'Opacidad 0.4; no muestra el botón limpiar.' },
  ],
  behavior: {
    mouse: ['Escribir llama a `onValueChange` con cada cambio.', 'Clic en limpiar borra el texto y enfoca el campo.'],
    keyboard: [
      { keys: 'Escape', action: 'Borra el texto si hay alguno.' },
      { keys: 'Tab', action: 'Pasa del campo al botón limpiar (si está visible).' },
    ],
  },
  content: [
    'Placeholder que diga qué se busca: "Buscar empresa o contacto".',
    'El estado sin resultados lo muestra la lista o tabla (EmptyState), no el buscador.',
  ],
  accessibility: {
    role: 'searchbox.',
    accessibleName: '`label` ("Buscar" por defecto), oculta visualmente.',
    keyboard: 'Escape limpia; el botón limpiar es enfocable.',
    announcements: 'Anuncia el número de resultados desde la lista con una región aria-live, no desde el buscador.',
  },
  colorRules: { accent: 'Nunca.', danger: 'Solo si hay `error`.' },
  tokens: [{ name: 'field.*', description: 'Comparte los tokens de los campos (alto, fondo, borde, radio, texto, ícono).' }],
  composition: [
    'En la barra de una tabla, a la izquierda; botones de acción a la derecha.',
    'Junto a FilterTabs para combinar texto y estado.',
  ],
  doAndDont: [
    { do: 'Filtrar mientras se escribe.', dont: 'Pedir un botón "Buscar" aparte para listas pequeñas.' },
    { do: 'Placeholder "Buscar empresa o contacto".', dont: 'Placeholder "Escribe aquí".' },
  ],
  examples: [
    { storyId: 'base-searchinput--default', description: 'Vacío.' },
    { storyId: 'base-searchinput--with-value', description: 'Con texto y botón limpiar.' },
    { storyId: 'base-searchinput--clear-with-escape', description: 'Escape y botón limpiar.' },
    { storyId: 'base-searchinput--disabled', description: 'Deshabilitado.' },
  ],
  relatedComponents: ['Input', 'FilterTabs', 'RecordTable'],
};
