import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Phone, Plus } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from './index';

describe('IconButton', () => {
  it('renderiza con props mínimas: secondary, md, con nombre y tooltip', () => {
    render(<IconButton icon={Phone} label="Llamar a Pago Claro" />);
    const button = screen.getByRole('button', { name: 'Llamar a Pago Claro' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('title', 'Llamar a Pago Claro');
    expect(button.className).toContain('bg-icon-button-secondary-background');
    expect(button.className).toContain('size-icon-button-size-md');
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('acepta todas las props', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <IconButton
        ref={ref}
        icon={Plus}
        label="Agregar tarea"
        variant="primary"
        size="lg"
        showTooltip={false}
        type="submit"
        className="x"
      />,
    );
    const button = screen.getByRole('button', { name: 'Agregar tarea' });
    expect(ref.current).toBe(button);
    expect(button).not.toHaveAttribute('title');
    expect(button).toHaveAttribute('type', 'submit');
    expect(button.className).toContain('bg-icon-button-primary-background');
    expect(button.className).toContain('size-icon-button-size-lg');
  });

  it.each(['primary', 'secondary', 'ghost'] as const)('variante %s', (variant) => {
    render(<IconButton icon={Plus} label="x" variant={variant} />);
    expect(screen.getByRole('button').className).toContain(`bg-icon-button-${variant}-background`);
  });

  it('llama a onClick y respeta disabled y loading', async () => {
    const onClick = vi.fn();
    const { rerender } = render(<IconButton icon={Plus} label="Agregar" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<IconButton icon={Plus} label="Agregar" onClick={onClick} disabled />);
    await userEvent.click(screen.getByRole('button'));
    rerender(<IconButton icon={Plus} label="Agregar" onClick={onClick} loading />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByTestId('icon-button-spinner')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
