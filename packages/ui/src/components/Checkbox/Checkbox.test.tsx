import { createRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from './index';

describe('Checkbox', () => {
  it('renderiza sin marcar con su texto', () => {
    render(<Checkbox label="Enviar copia" />);
    expect(screen.getByRole('checkbox', { name: 'Enviar copia' })).not.toBeChecked();
    expect(screen.getByText('Enviar copia')).not.toHaveClass('sr-only');
  });

  it('alterna con clic y Espacio y llama a onCheckedChange', async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Enviar copia" onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByText('Enviar copia'));
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard(' ');
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it('mixto: marca indeterminate y lo actualiza', () => {
    function Parent() {
      const [mixed, setMixed] = useState(true);
      return (
        <>
          <Checkbox label="Todas" indeterminate={mixed} />
          <button type="button" onClick={() => setMixed(false)}>
            quitar
          </button>
        </>
      );
    }
    render(<Parent />);
    const box = screen.getByRole('checkbox', { name: 'Todas' });
    expect(box).toBePartiallyChecked();
    screen.getByRole('button').click();
    return vi.waitFor(() => expect(box).not.toBePartiallyChecked());
  });

  it('acepta ref de objeto y de función, etiqueta oculta y disabled', async () => {
    const ref = createRef<HTMLInputElement>();
    const fnRef = vi.fn();
    const onCheckedChange = vi.fn();
    const { rerender } = render(<Checkbox ref={ref} label="Seleccionar Orbe" hideLabel disabled onCheckedChange={onCheckedChange} />);
    expect(ref.current).toBe(screen.getByRole('checkbox', { name: 'Seleccionar Orbe' }));
    expect(screen.getByText('Seleccionar Orbe')).toHaveClass('sr-only');
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onCheckedChange).not.toHaveBeenCalled();
    rerender(<Checkbox ref={fnRef} label="Seleccionar Orbe" />);
    expect(fnRef).toHaveBeenCalled();
  });
});
