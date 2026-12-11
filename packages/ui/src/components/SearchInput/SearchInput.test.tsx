import { createRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchInput } from './index';

describe('SearchInput', () => {
  it('renderiza un searchbox con etiqueta oculta "Buscar"', () => {
    render(<SearchInput />);
    expect(screen.getByRole('searchbox', { name: 'Buscar' })).toHaveValue('');
    expect(screen.getByText('Buscar')).toHaveClass('sr-only');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('no controlado: escribe, limpia con botón y con Escape', async () => {
    const onValueChange = vi.fn();
    const onKeyDown = vi.fn();
    render(<SearchInput defaultValue="Nova" onValueChange={onValueChange} onKeyDown={onKeyDown} clearLabel="Borrar" />);
    const box = screen.getByRole('searchbox');
    await userEvent.click(screen.getByRole('button', { name: 'Borrar' }));
    expect(box).toHaveValue('');
    expect(box).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith('');
    await userEvent.type(box, 'Aula');
    expect(onValueChange).toHaveBeenLastCalledWith('Aula');
    await userEvent.keyboard('{Escape}');
    expect(box).toHaveValue('');
    expect(onKeyDown).toHaveBeenCalled();
    onValueChange.mockClear();
    await userEvent.keyboard('{Escape}');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('controlado: el valor lo decide el padre', async () => {
    function Controlled() {
      const [v, setV] = useState('Pago');
      return <SearchInput value={v} onValueChange={(next) => setV(next.toUpperCase())} />;
    }
    render(<Controlled />);
    await userEvent.type(screen.getByRole('searchbox'), 'x');
    expect(screen.getByRole('searchbox')).toHaveValue('PAGOX');
  });

  it('acepta ref de objeto y de función, etiqueta visible y disabled sin botón limpiar', () => {
    const ref = createRef<HTMLInputElement>();
    const fnRef = vi.fn();
    const { rerender } = render(<SearchInput ref={ref} label="Buscar tareas" hideLabel={false} defaultValue="x" disabled />);
    expect(ref.current).toBe(screen.getByRole('searchbox', { name: 'Buscar tareas' }));
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<SearchInput ref={fnRef} label="Buscar tareas" />);
    expect(fnRef).toHaveBeenCalled();
  });
});
