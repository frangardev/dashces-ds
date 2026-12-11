import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Select } from './index';

const options = [
  { value: 'propuesta', label: 'Propuesta' },
  { value: 'negociacion', label: 'Negociación' },
  { value: 'perdida', label: 'Perdida', disabled: true },
];

describe('Select', () => {
  it('sin placeholder empieza en la primera opción', () => {
    render(<Select label="Etapa" options={options} />);
    expect(screen.getByRole('combobox', { name: 'Etapa' })).toHaveValue('propuesta');
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('con placeholder empieza vacío y la opción vacía está deshabilitada', () => {
    render(<Select label="Etapa" options={options} placeholder="Elige una etapa" />);
    expect(screen.getByRole('combobox')).toHaveValue('');
    expect(screen.getByRole('option', { name: 'Elige una etapa' })).toBeDisabled();
    expect(screen.getByRole('option', { name: 'Perdida' })).toBeDisabled();
  });

  it('respeta defaultValue con placeholder, error y ref', () => {
    const ref = createRef<HTMLSelectElement>();
    render(<Select ref={ref} label="Etapa" options={options} placeholder="Elige" defaultValue="negociacion" error="Requerida" />);
    expect(ref.current).toHaveValue('negociacion');
    expect(ref.current).toHaveAttribute('aria-invalid', 'true');
    expect(ref.current).toHaveAccessibleDescription('Requerida');
  });

  it('cambia de opción y llama a onChange', async () => {
    const onChange = vi.fn();
    render(<Select label="Etapa" options={options} onChange={onChange} />);
    await userEvent.selectOptions(screen.getByRole('combobox'), 'negociacion');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('acepta una lista vacía', () => {
    render(<Select label="Responsable" options={[]} placeholder="Sin personas" />);
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });
});

describe('Select placeholder', () => {
  it('se ve como placeholder hasta elegir, también controlado', async () => {
    const opts = [{ value: 'a', label: 'A' }];
    const { rerender } = render(<Select label="E" options={opts} placeholder="Elige" />);
    const select = screen.getByRole('combobox');
    expect(select).toHaveClass('text-field-placeholder');
    await userEvent.selectOptions(select, 'a');
    expect(select).not.toHaveClass('text-field-placeholder');
    rerender(<Select label="E" options={opts} placeholder="Elige" value="" onChange={() => {}} />);
    expect(screen.getByRole('combobox')).toHaveClass('text-field-placeholder');
  });
});
