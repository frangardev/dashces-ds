import type { ComponentMeta } from '../../meta/types';

export const textareaMeta: ComponentMeta = {
  name: 'Textarea',
  category: 'base',
  status: 'beta',
  summary: 'Campo de varias líneas para notas de una llamada, descripción de una oportunidad o comentarios.',
  whenToUse: ['Notas después de una llamada de diagnóstico.', 'Descripción del alcance de una propuesta.'],
  whenNotToUse: [
    { situation: 'Un dato corto (nombre, monto).', use: 'Input' },
    { situation: 'Elegir entre opciones.', use: 'Select' },
  ],
  anatomy: [
    { part: 'Etiqueta', description: 'Igual que Input.' },
    { part: 'Campo', description: 'Rectángulo con radio `radius.row` (16) en `surface-sunken`, 3 filas por defecto, crece hacia abajo.' },
    { part: 'Ayuda / error', description: 'Igual que Input.' },
  ],
  variants: [{ name: 'única', description: 'Multilínea redimensionable verticalmente.', whenToChoose: 'Siempre.' }],
  states: [
    { name: 'default', description: 'Fondo `surface-sunken`.' },
    { name: 'focus', description: 'Borde `border-strong`.' },
    { name: 'error', description: 'Borde y mensaje `danger`.' },
    { name: 'disabled', description: 'Opacidad 0.4.' },
  ],
  behavior: {
    mouse: ['Arrastrar la esquina cambia el alto.'],
    keyboard: [
      { keys: 'Enter', action: 'Nueva línea (no envía el formulario).' },
      { keys: 'Tab', action: 'Sale del campo.' },
    ],
  },
  content: ['La ayuda dice qué escribir: "Lo que acordaron y siguientes pasos".'],
  accessibility: {
    role: 'textbox multilínea.',
    accessibleName: 'La etiqueta.',
    keyboard: 'El del textarea nativo.',
    announcements: 'Ayuda y error por aria-describedby.',
  },
  colorRules: { accent: 'Nunca.', danger: 'Solo en error.' },
  tokens: [
    { name: 'field.radius-multiline', description: 'Radio del campo multilínea.' },
    { name: 'field.padding-y-multiline', description: 'Padding vertical.' },
    { name: 'field.*', description: 'El resto se comparte con Input.' },
  ],
  composition: ['Al final de un formulario, antes de los botones.'],
  doAndDont: [
    { do: 'Ayuda "Lo que acordaron y siguientes pasos".', dont: 'Placeholder largo con instrucciones que desaparecen al escribir.' },
  ],
  examples: [
    { storyId: 'base-textarea--default', description: 'Con ayuda.' },
    { storyId: 'base-textarea--error', description: 'Con error.' },
    { storyId: 'base-textarea--disabled', description: 'Deshabilitado.' },
    { storyId: 'base-textarea--typing', description: 'Escritura con varias líneas.' },
  ],
  relatedComponents: ['Input'],
};
