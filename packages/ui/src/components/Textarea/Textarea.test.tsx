import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Textarea } from './index';

describe('Textarea', () => {
  it('renderiza con 3 filas y etiqueta', () => {
    render(<Textarea label="Notas" />);
    expect(screen.getByRole('textbox', { name: 'Notas' })).toHaveAttribute('rows', '3');
  });

  it('acepta todas las props', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} label="Notas" rows={6} hint="Acuerdos" error="Escribe algo" />);
    expect(ref.current).toHaveAttribute('rows', '6');
    expect(ref.current).toHaveAttribute('aria-invalid', 'true');
    expect(ref.current).toHaveAccessibleDescription('Acuerdos Escribe algo');
  });

  it('acepta saltos de línea', async () => {
    render(<Textarea label="Notas" />);
    await userEvent.type(screen.getByRole('textbox'), 'Uno{Enter}Dos');
    expect(screen.getByRole('textbox')).toHaveValue('Uno\nDos');
  });
});
