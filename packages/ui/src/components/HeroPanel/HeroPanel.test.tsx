import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HeroPanel, heroPanelMeta } from './index';

describe('HeroPanel', () => {
  it('renderiza con props mínimas', () => {
    const { container } = render(<HeroPanel label="Próximos pasos" headline="Sin pendientes para hoy." />);
    expect(screen.getByRole('heading', { level: 2, name: 'Próximos pasos' })).toBeInTheDocument();
    expect(screen.getByText('Sin pendientes para hoy.')).toBeInTheDocument();
    expect(container.querySelector('.text-hero-panel-headline-secondary-text')).toBeNull();
    expect(container.querySelector('.mt-hero-panel-content-gap')).toBeNull();
  });

  it('acepta todas las props', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <HeroPanel
        ref={ref}
        label="Próximos pasos · Viernes 15"
        headline="Hoy tienes 4 pendientes."
        secondary="2 ya vencieron."
        action={<button type="button">Agregar tarea</button>}
        headingLevel={3}
        className="extra"
      >
        <span>progreso</span>
      </HeroPanel>,
    );
    expect(ref.current?.className).toContain('bg-hero-panel-background');
    expect(ref.current?.className).toContain('extra');
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Próximos pasos · Viernes 15');
    expect(screen.getByText('2 ya vencieron.').className).toContain('text-hero-panel-headline-secondary-text');
    expect(screen.getByRole('button', { name: 'Agregar tarea' })).toBeInTheDocument();
    expect(screen.getByText('progreso')).toBeInTheDocument();
  });

  it('la frase y la segunda línea son un solo párrafo', () => {
    render(<HeroPanel label="Hoy" headline="Hoy tienes 4 pendientes." secondary="2 ya vencieron." />);
    expect(screen.getByText('Hoy tienes 4 pendientes.').parentElement).toHaveTextContent('Hoy tienes 4 pendientes.2 ya vencieron.');
  });

  it('la metadata describe HeroPanel', () => {
    expect(heroPanelMeta.name).toBe('HeroPanel');
  });
});
