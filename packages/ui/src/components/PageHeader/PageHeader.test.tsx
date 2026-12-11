import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageHeader, pageHeaderMeta } from './index';

describe('PageHeader', () => {
  it('renderiza con props mínimas: un h1', () => {
    const { container } = render(<PageHeader title="Ajustes" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Ajustes' })).toBeInTheDocument();
    expect(container.querySelector('p')).toBeNull();
  });

  it('acepta todas las props', () => {
    render(
      <PageHeader
        title="Empresas"
        description="40 empresas · 15 en proceso"
        actions={<button type="button">Agregar empresa</button>}
        headingLevel={2}
        className="extra"
        data-testid="raiz"
      />,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Empresas' })).toBeInTheDocument();
    expect(screen.getByText('40 empresas · 15 en proceso')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Agregar empresa' })).toBeInTheDocument();
    expect(screen.getByTestId('raiz').className).toContain('extra');
  });

  it('título largo', () => {
    const long = 'Seguimiento de oportunidades de consultoría para el sector salud';
    render(<PageHeader title={long} />);
    expect(screen.getByRole('heading', { name: long })).toBeInTheDocument();
  });

  it('la metadata describe PageHeader', () => {
    expect(pageHeaderMeta.category).toBe('estructura');
  });
});
