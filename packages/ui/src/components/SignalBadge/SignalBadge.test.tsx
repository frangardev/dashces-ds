import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SignalBadge } from './index';

describe('SignalBadge', () => {
  it('muestra el texto con punto decorativo y colores accent de componente', () => {
    render(<SignalBadge className="x">Pidió cotización</SignalBadge>);
    const badge = screen.getByText('Pidió cotización').parentElement!;
    expect(badge.className).toContain('text-signal-badge-text');
    expect(badge.className).toContain('x');
    expect(badge.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('no parte textos largos', () => {
    render(<SignalBadge>Abrió la propuesta 3 veces esta semana</SignalBadge>);
    expect(screen.getByText('Abrió la propuesta 3 veces esta semana').className).toContain('truncate');
  });
});
