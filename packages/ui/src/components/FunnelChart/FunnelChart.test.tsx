import { render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FunnelChart, funnelChartMeta, getFunnelSteps, getLargestDrop, type FunnelStage } from './index';

const stages = (values: number[]): FunnelStage[] =>
  values.map((value, i) => ({
    label: ['Identificadas', 'Con contacto', 'Contactado', 'Conversación', 'Diagnóstico', 'Propuesta', 'Ganada'][i]!,
    value,
  }));
const SALES = stages([40, 28, 22, 9, 7, 5, 3]);

// Sin el CSS de Tailwind, el área no tiene alto: se le da uno para dibujar.
const sized = { style: { height: '300px', width: '700px' } } as const;

describe('getFunnelSteps', () => {
  it('calcula la conversión desde la etapa anterior y lo que se queda', () => {
    const s = getFunnelSteps(SALES);
    expect(s[0]).toMatchObject({ rate: 1, drop: 0 });
    expect(s[1]).toMatchObject({ rate: 0.7, drop: 12 });
    expect(s[3]!.rate).toBeCloseTo(9 / 22);
    expect(s[3]!.drop).toBe(13);
  });

  it('sin etapa anterior con datos, la conversión es null', () => {
    const s = getFunnelSteps(stages([0, 0, 3]));
    expect(s.map((x) => x.rate)).toEqual([null, null, null]);
    expect(getFunnelSteps([])).toEqual([]);
  });
});

describe('getLargestDrop', () => {
  it('encuentra la etapa de menor conversión', () => {
    expect(getLargestDrop(SALES)).toBe(3);
  });
  it('en empate gana la primera', () => {
    expect(getLargestDrop(stages([100, 50, 25]))).toBe(1);
  });
  it('null con una etapa, sin etapas o sin conversiones', () => {
    expect(getLargestDrop(stages([10]))).toBeNull();
    expect(getLargestDrop([])).toBeNull();
    expect(getLargestDrop(stages([0, 0]))).toBeNull();
  });
});

describe('FunnelChart', () => {
  it('renderiza con props mínimas: imagen con nombre y tabla de datos', () => {
    render(<FunnelChart label="Embudo de ventas por etapa" stages={SALES} />);
    expect(screen.getByRole('img', { name: 'Embudo de ventas por etapa' })).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Embudo de ventas por etapa' });
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((h) => h.textContent),
    ).toEqual(['Etapa', 'Cantidad', 'Conversión desde la etapa anterior']);
    expect(within(table).getByRole('row', { name: 'Conversación 9 41% (mayor caída)' })).toBeInTheDocument();
    expect(within(table).getByRole('row', { name: 'Identificadas 40 100%' })).toBeInTheDocument();
  });

  it('resalta la mayor caída con accent, una sola vez', () => {
    const { container } = render(<FunnelChart label="Embudo" stages={SALES} />);
    const keys = container.querySelectorAll('[data-highlight]');
    expect(keys).toHaveLength(1);
    expect(keys[0]).toHaveTextContent('41%');
    expect(keys[0]!.className).toContain('bg-funnel-chart-pill-highlight-background');
  });

  it('resalta una etapa por índice con su propio anuncio, o ninguna', () => {
    const { container, rerender } = render(<FunnelChart label="Embudo" stages={SALES} highlight={6} highlightLabel="meta del mes" />);
    expect(container.querySelector('[data-highlight]')).toHaveTextContent('60%');
    expect(screen.getByText('60% (meta del mes)')).toBeInTheDocument();
    rerender(<FunnelChart label="Embudo" stages={SALES} highlight={5} />);
    expect(screen.getByText('71% (destacada)')).toBeInTheDocument();
    rerender(<FunnelChart label="Embudo" stages={SALES} highlight="none" />);
    expect(container.querySelector('[data-highlight]')).toBeNull();
  });

  it('dibuja una forma cerrada, una textura por etapa y divisores', async () => {
    const { container } = render(<FunnelChart label="Embudo" stages={SALES} />);
    const plot = screen.getByRole('img');
    Object.assign(plot.style, sized.style);
    await waitFor(() => expect(container.querySelector('svg[data-ready]')).not.toBeNull());
    expect(container.querySelectorAll('pattern')).toHaveLength(7);
    expect(container.querySelectorAll('rect[data-stage]')).toHaveLength(7);
    const d = container.querySelector('[data-part="outline"]')!.getAttribute('d')!;
    expect(d).toMatch(/^M0 [\d.]+ H/);
    expect(d).toMatch(/ H0 Z$/);
    expect(container.querySelector('rect[data-stage="0"]')!.getAttribute('fill')).toMatch(/-texture-1\)$/);
  });

  it('etapas en cero conservan grosor mínimo y conversión sin dato', async () => {
    const { container } = render(<FunnelChart label="Embudo" stages={stages([0, 0, 0])} />);
    Object.assign(screen.getByRole('img').style, sized.style);
    await waitFor(() => expect(container.querySelector('svg[data-ready]')).not.toBeNull());
    const outline = () => container.querySelector('[data-part="outline"]')!.getAttribute('d')!;
    // Medio grosor mínimo de 3: la forma va de cy-3 (147) a cy+3 (153).
    await waitFor(() => expect(outline()).toMatch(/^M0 147 /));
    expect(outline()).toContain(' V153 ');
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
  });

  it('una sola etapa', async () => {
    const { container } = render(<FunnelChart label="Embudo" stages={stages([12])} />);
    Object.assign(screen.getByRole('img').style, sized.style);
    await waitFor(() => expect(container.querySelector('svg[data-ready]')).not.toBeNull());
    expect(container.querySelector('[data-part="outline"]')!.getAttribute('d')).toMatch(/Z$/);
  });

  it('sin etapas no dibuja nada', () => {
    const { container } = render(<FunnelChart label="Embudo" stages={[]} />);
    expect(container.querySelector('svg[data-ready]')).toBeNull();
    expect(screen.getAllByRole('row')).toHaveLength(1);
  });

  it('nombres largos se recortan y conservan el nombre completo', () => {
    const long = 'Diagnóstico de necesidades del cliente con su equipo directivo';
    render(
      <FunnelChart
        label="Embudo"
        stages={[
          { label: long, value: 4 },
          { label: 'Ganada', value: 1 },
        ]}
      />,
    );
    const visible = screen.getAllByText(long).find((el) => el.hasAttribute('title'))!;
    expect(visible).toHaveAttribute('title', long);
    expect(visible.className).toContain('truncate');
  });

  it('formatea cantidades en es-MX y acepta encabezados propios', () => {
    render(
      <FunnelChart
        label="Embudo anual"
        stages={[
          { label: 'Identificadas', value: 1240 },
          { label: 'Ganada', value: 31 },
        ]}
        tableHeaders={{ stage: 'Fase', value: 'Empresas', rate: 'Avance' }}
        className="extra"
        data-testid="raiz"
      />,
    );
    expect(screen.getAllByText('1,240')).toHaveLength(2);
    expect(screen.getByRole('columnheader', { name: 'Fase' })).toBeInTheDocument();
    expect(screen.getByTestId('raiz').className).toContain('extra');
  });

  it('en un contenedor angosto se vuelve una región enfocable', async () => {
    render(
      <div style={{ width: 200 }}>
        <FunnelChart label="Embudo angosto" stages={SALES} />
      </div>,
    );
    // Sin Tailwind no hay ancho mínimo: se fuerza para que haga scroll.
    Object.assign(screen.getByRole('img').style, { minWidth: '680px', height: '300px' });
    window.dispatchEvent(new Event('resize'));
    const region = await waitFor(() => screen.getByRole('region', { name: 'Embudo angosto' }));
    expect(region).toHaveAttribute('tabindex', '0');
  });

  it('la metadata describe FunnelChart', () => {
    expect(funnelChartMeta.colorRules.accent).toMatch(/UNA etapa/);
  });
});
