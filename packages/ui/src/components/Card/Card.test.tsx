import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card, CardFooter, CardHeader, cardMeta } from './index';

describe('Card', () => {
  it('renderiza con props mínimas como section sin nombre', () => {
    const { container } = render(<Card>Contenido</Card>);
    const card = container.firstElementChild!;
    expect(card.tagName).toBe('SECTION');
    expect(card).not.toHaveAttribute('aria-labelledby');
    expect(card.className).toContain('bg-card-background');
  });

  it('el título de CardHeader nombra la tarjeta', () => {
    render(
      <Card>
        <CardHeader title="Embudo de ventas" value="7.5%" subtitle="de las empresas identificadas terminan en venta" />
      </Card>,
    );
    const region = screen.getByRole('region', { name: 'Embudo de ventas' });
    expect(screen.getByRole('heading', { level: 2, name: 'Embudo de ventas' })).toBeInTheDocument();
    expect(region).toHaveTextContent('7.5%');
    expect(screen.getByText('7.5%').className).toContain('tabular-nums');
  });

  it('acepta todas las props', () => {
    const ref = createRef<HTMLElement>();
    const headerRef = createRef<HTMLDivElement>();
    const footerRef = createRef<HTMLDivElement>();
    render(
      <Card as="article" inset="compact" ref={ref} className="extra" data-id="w">
        <CardHeader
          ref={headerRef}
          variant="title"
          headingLevel={3}
          title="Empresas"
          meta="40 empresas"
          actions={<button type="button">Agregar empresa</button>}
        />
        <CardFooter ref={footerRef}>6 de 9 esta semana</CardFooter>
      </Card>,
    );
    const article = screen.getByRole('article', { name: 'Empresas' });
    expect(ref.current).toBe(article);
    expect(article).toHaveAttribute('data-id', 'w');
    expect(article.className).toContain('extra');
    expect(screen.getByRole('heading', { level: 3 }).className).toContain('text-card-header-title-typography');
    expect(screen.getByText('40 empresas')).toBeInTheDocument();
    expect(headerRef.current?.className).toContain('px-card-inset-compact');
    expect(footerRef.current?.className).toContain('px-card-inset-compact');
    expect(screen.getByRole('button', { name: 'Agregar empresa' })).toBeInTheDocument();
  });

  it('un aria-label explícito gana sobre el título', () => {
    render(
      <Card aria-label="Resumen de ventas">
        <CardHeader title="Ventas" />
      </Card>,
    );
    expect(screen.getByRole('region', { name: 'Resumen de ventas' })).not.toHaveAttribute('aria-labelledby');
  });

  it('con as="div" no se vuelve región', () => {
    const { container } = render(
      <Card as="div">
        <CardHeader title="Ventas" />
      </Card>,
    );
    expect(container.firstElementChild).not.toHaveAttribute('aria-labelledby');
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('pierde el nombre si se quita el encabezado', () => {
    const { rerender } = render(
      <Card>
        <CardHeader title="Ventas" />
      </Card>,
    );
    expect(screen.getByRole('region', { name: 'Ventas' })).toBeInTheDocument();
    rerender(<Card>Sin encabezado</Card>);
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('CardHeader y CardFooter funcionan fuera de Card con la sangría por defecto', () => {
    const { container } = render(
      <>
        <CardHeader title="Suelto" value={0} />
        <CardFooter>Pie</CardFooter>
      </>,
    );
    expect(screen.getByRole('heading', { name: 'Suelto' })).toHaveAttribute('id');
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(container.querySelectorAll('.px-card-inset-default')).toHaveLength(2);
  });

  it('sin valor ni subtítulo no deja el bloque del valor', () => {
    const { container } = render(<CardHeader title="Solo título" />);
    expect(container.querySelector('.mt-card-header-value-gap')).toBeNull();
  });

  it('muestra solo el subtítulo si no hay valor', () => {
    render(<CardHeader title="Leads" subtitle="Sin datos este mes" />);
    expect(screen.getByText('Sin datos este mes')).toBeInTheDocument();
  });

  it('la metadata describe Card', () => {
    expect(cardMeta.name).toBe('Card');
    expect(cardMeta.category).toBe('compuesto');
  });
});
