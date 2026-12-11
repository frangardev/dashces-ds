import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FilterTabs, formatCount } from './index';

const tabs = [
  { value: 'todas', label: 'Todas', count: 1248 },
  { value: 'clientes', label: 'Clientes', count: 0 },
  { value: 'sin', label: 'Sin conteo' },
];

describe('formatCount', () => {
  it('usa separador de miles de México', () => {
    expect(formatCount(1248)).toBe('1,248');
    expect(formatCount(0)).toBe('0');
    expect(formatCount(1000000)).toBe('1,000,000');
  });
});

describe('FilterTabs', () => {
  it('la primera está activa por defecto, con conteos formateados', () => {
    render(<FilterTabs aria-label="Filtrar por estado" tabs={tabs} />);
    expect(screen.getByRole('group', { name: 'Filtrar por estado' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Todas 1,248' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Clientes 0' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Sin conteo' })).toBeInTheDocument();
  });

  it('no controlado: cambia y llama solo si cambió', async () => {
    const onValueChange = vi.fn();
    render(<FilterTabs aria-label="f" tabs={tabs} defaultValue="clientes" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clientes 0' }));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Sin conteo' }));
    expect(onValueChange).toHaveBeenCalledWith('sin');
    expect(screen.getByRole('button', { name: 'Sin conteo' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('controlado: no cambia sin el padre', async () => {
    const onValueChange = vi.fn();
    render(<FilterTabs aria-label="f" tabs={tabs} value="todas" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clientes 0' }));
    expect(onValueChange).toHaveBeenCalledWith('clientes');
    expect(screen.getByRole('button', { name: 'Todas 1,248' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('acepta una lista vacía', () => {
    render(<FilterTabs aria-label="f" tabs={[]} />);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
});
