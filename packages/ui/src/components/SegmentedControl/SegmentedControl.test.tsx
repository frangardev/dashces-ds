import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SegmentedControl, type SegmentedOption } from './index';
import { nextEnabledIndex } from './SegmentedControl';

const periods: SegmentedOption[] = [
  { value: 'mes', label: 'Este mes' },
  { value: 'tri', label: '3 meses' },
  { value: 'ano', label: 'Este año' },
];

describe('nextEnabledIndex', () => {
  const opts = [{}, { disabled: true }, {}];
  it('salta deshabilitadas y da la vuelta', () => {
    expect(nextEnabledIndex(opts, 0, 1)).toBe(2);
    expect(nextEnabledIndex(opts, 2, 1)).toBe(0);
    expect(nextEnabledIndex(opts, 0, -1)).toBe(2);
  });
  it('si todas están deshabilitadas se queda donde está', () => {
    expect(nextEnabledIndex([{ disabled: true }, { disabled: true }], 1, 1)).toBe(1);
  });
});

describe('SegmentedControl', () => {
  it('por defecto elige la primera habilitada y solo ella es tabulable', () => {
    render(<SegmentedControl aria-label="Periodo" options={[{ value: 'a', label: 'A', disabled: true }, ...periods]} />);
    expect(screen.getByRole('radiogroup', { name: 'Periodo' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Este mes' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Este mes' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('radio', { name: '3 meses' })).toHaveAttribute('tabindex', '-1');
  });

  it('flechas, Inicio y Fin cambian la selección; otras teclas no', async () => {
    const onValueChange = vi.fn();
    render(<SegmentedControl aria-label="Periodo" options={periods} defaultValue="tri" onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(onValueChange).toHaveBeenLastCalledWith('ano');
    await userEvent.keyboard('{ArrowUp}');
    expect(onValueChange).toHaveBeenLastCalledWith('tri');
    await userEvent.keyboard('{Home}');
    expect(onValueChange).toHaveBeenLastCalledWith('mes');
    await userEvent.keyboard('{End}');
    expect(onValueChange).toHaveBeenLastCalledWith('ano');
    onValueChange.mockClear();
    await userEvent.keyboard('a');
    await userEvent.click(screen.getByRole('radio', { name: 'Este año' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('controlado: no cambia sin el padre', async () => {
    const onValueChange = vi.fn();
    render(<SegmentedControl aria-label="Periodo" options={periods} value="mes" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Este año' }));
    expect(onValueChange).toHaveBeenCalledWith('ano');
    expect(screen.getByRole('radio', { name: 'Este mes' })).toBeChecked();
  });

  it('controlado con estado del padre', async () => {
    function Parent() {
      const [v, setV] = useState('mes');
      return <SegmentedControl aria-label="Periodo" options={periods} value={v} onValueChange={setV} />;
    }
    render(<Parent />);
    await userEvent.click(screen.getByRole('radio', { name: '3 meses' }));
    expect(screen.getByRole('radio', { name: '3 meses' })).toBeChecked();
  });

  it('un valor que no existe deja tabulable la primera habilitada', () => {
    render(<SegmentedControl aria-label="Periodo" options={periods} value="otro" />);
    expect(screen.getByRole('radio', { name: 'Este mes' })).toHaveAttribute('tabindex', '0');
    expect(screen.getAllByRole('radio').filter((r) => (r as HTMLInputElement).getAttribute('aria-checked') === 'true')).toHaveLength(0);
  });

  it('una opción deshabilitada no se puede elegir con clic', async () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        aria-label="Vista"
        options={[periods[0]!, { value: 'x', label: 'X', disabled: true }]}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'X' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
