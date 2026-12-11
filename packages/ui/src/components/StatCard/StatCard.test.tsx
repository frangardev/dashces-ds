import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatCard, statCardMeta } from './index';

describe('StatCard', () => {
  it('renderiza con props mínimas', () => {
    render(<StatCard label="Leads nuevos" value="28" />);
    expect(screen.getByRole('region', { name: 'Leads nuevos' })).toHaveTextContent('28');
    expect(screen.queryByText(/vs\./)).toBeNull();
  });

  it.each([
    ['up', undefined, 'positive', 'text-stat-card-trend-positive'],
    ['down', undefined, 'negative', 'text-stat-card-trend-negative'],
    ['flat', undefined, 'neutral', 'text-stat-card-trend-flat'],
    ['down', 'positive', 'positive', 'text-stat-card-trend-positive'],
    ['up', 'negative', 'negative', 'text-stat-card-trend-negative'],
  ] as const)('tendencia %s con sentimiento %s → %s', (direction, sentiment, expected, cls) => {
    render(<StatCard label="Tasa" value="7.5%" trend={{ direction, label: 'Cambio', sentiment }} />);
    const trend = screen.getByText('Cambio');
    expect(trend).toHaveAttribute('data-sentiment', expected);
    expect(trend.className).toContain(cls);
    expect(trend.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('acepta todas las props', () => {
    render(
      <StatCard
        label="Ingreso esperado"
        value="$3,480,000"
        subtitle="ponderado por etapa"
        highlight
        actions={<button type="button">Ver detalle</button>}
        footer="Actualizado hoy"
        headingLevel={3}
        className="extra"
      />,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Ingreso esperado' })).toBeInTheDocument();
    expect(screen.getByText('$3,480,000').className).toContain('text-stat-card-value-accent');
    expect(screen.getByText('ponderado por etapa')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver detalle' })).toBeInTheDocument();
    expect(screen.getByText('Actualizado hoy')).toBeInTheDocument();
    expect(screen.getByRole('region').className).toContain('extra');
  });

  it('muestra un valor en cero', () => {
    render(<StatCard label="Oportunidades ganadas" value={0} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('la metadata describe StatCard', () => {
    expect(statCardMeta.colorRules.danger).toMatch(/negativa/);
  });
});
