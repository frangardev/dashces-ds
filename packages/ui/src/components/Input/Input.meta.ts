import type { ComponentMeta } from '../../meta/types';

export const inputMeta: ComponentMeta = {
  name: 'Input',
  category: 'base',
  status: 'beta',
  summary: 'Campo de texto de una línea con etiqueta, ayuda y error, para capturar datos de una empresa, contacto u oportunidad.',
  whenToUse: [
    'Datos cortos en formularios: nombre de la empresa, correo del contacto, teléfono, monto estimado.',
    'Fechas y horas con `type="date"` o `type="time"` cuando no hace falta un calendario propio.',
  ],
  whenNotToUse: [
    { situation: 'Buscar o filtrar una lista.', use: 'SearchInput' },
    { situation: 'Textos de varias líneas (notas de una llamada).', use: 'Textarea' },
    { situation: 'Elegir entre opciones conocidas (etapa de venta).', use: 'Select' },
    { situation: 'Sí / no.', use: 'Checkbox' },
  ],
  anatomy: [
    { part: 'Etiqueta', description: '`typography.label` en `text-muted`, encima del campo. Puede ocultarse visualmente con `hideLabel`.' },
    { part: 'Campo', description: 'Pill de 44 en `surface-sunken` con borde transparente; ícono opcional al inicio.' },
    { part: 'Ayuda', description: 'Texto `caption` en `text-muted` bajo el campo.' },
    { part: 'Error', description: 'Texto `caption` en `danger` bajo el campo; el borde también usa `danger`.' },
  ],
  variants: [
    { name: 'sin ícono', description: 'Solo texto.', whenToChoose: 'Por defecto.' },
    {
      name: 'con ícono',
      description: 'Ícono decorativo al inicio.',
      whenToChoose: 'Cuando el ícono aclara el dato: correo, teléfono, monto.',
    },
  ],
  states: [
    { name: 'default', description: 'Fondo `surface-sunken`, borde transparente.' },
    { name: 'hover', description: 'Borde `border-strong`.' },
    { name: 'focus', description: 'Borde `border-strong` mientras el campo tiene el foco.' },
    { name: 'error', description: 'Borde `danger`, mensaje en `danger`, `aria-invalid="true"`.' },
    { name: 'disabled', description: 'Opacidad 0.4 en el campo, cursor no permitido.' },
  ],
  behavior: {
    mouse: ['Clic en la etiqueta o en el campo enfoca el campo.'],
    keyboard: [{ keys: 'Tab / Shift+Tab', action: 'Entra y sale del campo.' }],
  },
  content: [
    'Etiqueta: sustantivo corto con mayúscula inicial ("Empresa", "Monto estimado"). Sin dos puntos.',
    'Placeholder: un ejemplo real ("Nova Logística"), nunca la etiqueta repetida ni instrucciones importantes.',
    'Ayuda: una frase que evita errores ("Monto sin IVA, en pesos").',
    'Error: qué pasó y cómo corregirlo ("Escribe un correo válido, como ana@pagoclaro.mx").',
    'Montos en formato de México: $120,000; fechas como "lun 18 nov".',
  ],
  accessibility: {
    role: 'textbox (input nativo).',
    accessibleName: 'La etiqueta, conectada con for/id.',
    keyboard: 'El del input nativo.',
    announcements: 'La ayuda y el error se leen como descripción (aria-describedby). El error marca aria-invalid.',
    notes: ['`hideLabel` mantiene la etiqueta para lectores de pantalla.'],
  },
  colorRules: { accent: 'Nunca.', danger: 'Solo para el estado de error: borde y mensaje.' },
  tokens: [
    { name: 'field.height', description: 'Alto del campo.' },
    { name: 'field.padding-x / gap', description: 'Espaciado interno.' },
    { name: 'field.radius', description: 'Radio (pill).' },
    { name: 'field.background / border / border-hover / border-focus / border-error', description: 'Colores del contenedor.' },
    { name: 'field.text / placeholder / icon', description: 'Colores de texto e ícono.' },
    { name: 'field.typography', description: 'Texto del valor.' },
    { name: 'field.label.* / field.hint.* / field.error.text', description: 'Etiqueta, ayuda y error.' },
    { name: 'field.disabled-opacity', description: 'Opacidad en disabled.' },
  ],
  composition: [
    'En formularios, apilados con `space.4` entre campos.',
    'Dos campos cortos (teléfono y correo) pueden ir lado a lado en pantallas anchas.',
  ],
  doAndDont: [
    { do: 'Etiqueta "Correo del contacto" y placeholder "ana@pagoclaro.mx".', dont: 'Sin etiqueta y con placeholder "Correo".' },
    { do: 'Error "Escribe un monto mayor a $0".', dont: 'Error "Campo inválido".' },
  ],
  examples: [
    { storyId: 'base-input--default', description: 'Campo con etiqueta.' },
    { storyId: 'base-input--with-icon-and-hint', description: 'Con ícono y ayuda.' },
    { storyId: 'base-input--error', description: 'Con error.' },
    { storyId: 'base-input--disabled', description: 'Deshabilitado.' },
    { storyId: 'base-input--typing', description: 'Escritura y foco con teclado.' },
  ],
  relatedComponents: ['SearchInput', 'Select', 'Textarea'],
};
