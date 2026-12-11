import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar, getInitials } from './index';

describe('getInitials', () => {
  it.each([
    ['Andrea Ruiz', 'AR'],
    ['Clínica Vértice', 'CV'],
    ['Orbe', 'OR'],
    ['  ñandú  azul ', 'ÑA'],
    ['Pago Claro, S.A. de C.V.', 'PC'],
    ['', '?'],
    ['— —', '?'],
    ['A', 'A'],
  ])('%s → %s', (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });
});

describe('Avatar', () => {
  it('renderiza como imagen con nombre accesible', () => {
    render(<Avatar name="Andrea Ruiz" />);
    const img = screen.getByRole('img', { name: 'Andrea Ruiz' });
    expect(img).toHaveTextContent('AR');
    expect(img.className).toContain('size-avatar-size-md');
  });

  it('decorativo y grande', () => {
    const { container } = render(<Avatar name="Terra Agro" decorative size="lg" className="x" />);
    expect(screen.queryByRole('img')).toBeNull();
    const span = container.firstElementChild!;
    expect(span).toHaveAttribute('aria-hidden', 'true');
    expect(span.className).toContain('size-avatar-size-lg');
  });
});
