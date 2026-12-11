import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Mail } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { Input } from './index';

describe('Input', () => {
  it('renderiza con props mínimas y etiqueta conectada', () => {
    render(<Input label="Empresa" />);
    const input = screen.getByRole('textbox', { name: 'Empresa' });
    expect(input).toHaveAttribute('type', 'text');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('acepta todas las props: ícono, ayuda, error, id, ref y etiqueta oculta', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Input
        ref={ref}
        id="correo"
        label="Correo"
        hideLabel
        type="email"
        icon={Mail}
        hint="Correo de trabajo"
        error="Escribe un correo válido"
        className="extra"
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Correo' });
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('id', 'correo');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'correo-hint correo-error');
    expect(input).toHaveAccessibleDescription('Correo de trabajo Escribe un correo válido');
    expect(screen.getByText('Correo')).toHaveClass('sr-only');
    expect(input.parentElement?.className).toContain('border-field-border-error');
    expect(input.parentElement?.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('escribe y llama a onChange', async () => {
    const onChange = vi.fn();
    render(<Input label="Empresa" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'Orbe');
    expect(screen.getByRole('textbox')).toHaveValue('Orbe');
    expect(onChange).toHaveBeenCalledTimes(4);
  });

  it('soporta valores largos', () => {
    const long = 'Servicios Integrales de Logística y Distribución del Norte, S.A. de C.V.';
    render(<Input label="Razón social" defaultValue={long} />);
    expect(screen.getByRole('textbox')).toHaveValue(long);
  });
});
