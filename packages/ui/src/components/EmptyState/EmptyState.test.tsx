import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { Building2 } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { EmptyState, emptyStateMeta } from './index';

describe('EmptyState', () => {
  it('renderiza con props mínimas', () => {
    const { container } = render(<EmptyState title="Sin actividad registrada" />);
    expect(screen.getByRole('heading', { level: 3, name: 'Sin actividad registrada' })).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeNull();
    expect(container.firstElementChild).toHaveAttribute('data-size', 'md');
    expect(container.firstElementChild?.className).toContain('py-empty-state-padding-y');
  });

  it('acepta todas las props', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <EmptyState
        ref={ref}
        icon={Building2}
        title="Ninguna empresa coincide"
        description="Prueba con otro filtro."
        action={<button type="button">Quitar filtros</button>}
        size="compact"
        headingLevel={2}
        className="extra"
      />,
    );
    expect(ref.current).toHaveAttribute('data-size', 'compact');
    expect(ref.current?.className).toContain('py-empty-state-padding-y-compact');
    expect(ref.current?.className).toContain('extra');
    expect(ref.current?.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
    expect(screen.getByText('Prueba con otro filtro.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Quitar filtros' })).toBeInTheDocument();
  });

  it('la metadata describe EmptyState', () => {
    expect(emptyStateMeta.colorRules.danger).toMatch(/^Nunca/);
  });
});
