import { render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChartLegend, PieChart, getPieArcs, pieChartMeta, type PieSlice } from './index';

const DATA: PieSlice[] = [
  { label: 'Contacto directo', value: 11 },
  { label: 'Contenido en LinkedIn', value: 7 },
  { label: 'Referido', value: 5 },
  { label: 'Alianza', value: 3 },
  { label: 'Plataforma', value: 1 },
  { label: 'Sitio web', value: 1 },
];

const drawn = (container: HTMLElement) => waitFor(() => expect(container.querySelector('[role="img"] svg')).not.toBeNull());

describe('getPieArcs', () => {
  it('reparte la vuelta completa en orden, desde las 12', () => {
    const arcs = getPieArcs(DATA);
    expect(arcs).toHaveLength(6);
    expect(arcs[0]!.start).toBe(0);
    expect(arcs[0]!.share).toBeCloseTo(11 / 28);
    expect(arcs.at(-1)!.end).toBeCloseTo(Math.PI * 2);
  });

  it('omite valores en cero o negativos y devuelve [] sin total', () => {
    expect(
      getPieArcs([
        { label: 'A', value: 0 },
        { label: 'B', value: 2 },
        { label: 'C', value: -1 },
      ]).map((a) => a.index),
    ).toEqual([1]);
    expect(getPieArcs([{ label: 'A', value: 0 }])).toEqual([]);
    expect(getPieArcs([])).toEqual([]);
  });
});

describe('PieChart', () => {
  it('renderiza con props mínimas: imagen con nombre, rebanadas y tabla de datos', async () => {
    const { container } = render(<PieChart label="Leads por fuente" data={DATA} />);
    expect(screen.getByRole('img', { name: 'Leads por fuente' })).toBeInTheDocument();
    await drawn(container);
    expect(container.querySelectorAll('path[data-slice]')).toHaveLength(6);
    expect(container.querySelectorAll('pattern')).toHaveLength(6);
    expect(container.querySelector('path[data-slice="2"]')!.getAttribute('fill')).toMatch(/-texture-3\)$/);
    const table = screen.getByRole('table', { name: 'Leads por fuente' });
    expect(within(table).getByRole('row', { name: 'Contacto directo 11 39%' })).toBeInTheDocument();
  });

  it('una rebanada mayor que media vuelta usa el arco largo', async () => {
    const { container } = render(
      <PieChart
        label="Leads"
        data={[
          { label: 'A', value: 3 },
          { label: 'B', value: 1 },
        ]}
      />,
    );
    await drawn(container);
    expect(container.querySelector('path[data-slice="0"]')!.getAttribute('d')).toMatch(/ 0 1 1 /);
    expect(container.querySelector('path[data-slice="1"]')!.getAttribute('d')).toMatch(/ 0 0 1 /);
  });

  it('una sola categoría es un círculo completo con su textura propia', async () => {
    const { container } = render(<PieChart label="Leads" data={[{ label: 'Referido', value: 4, texture: 5 }]} />);
    await drawn(container);
    const circle = container.querySelector('circle[data-slice="0"]')!;
    expect(circle.getAttribute('fill')).toMatch(/-texture-5\)$/);
  });

  it('sin datos muestra el círculo vacío y porcentajes sin dato', async () => {
    const { container } = render(<PieChart label="Leads" data={[{ label: 'Referido', value: 0 }]} />);
    await drawn(container);
    expect(container.querySelector('[data-empty]')).not.toBeNull();
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('acepta leyenda, oculta la tabla de datos y usa encabezados propios', () => {
    const { rerender } = render(
      <PieChart
        label="Leads"
        data={DATA}
        dataTable={false}
        legend={<ChartLegend labelHeader="Fuente" items={DATA.map((d) => ({ label: d.label }))} />}
        className="extra"
        data-testid="raiz"
      />,
    );
    expect(screen.getAllByRole('table')).toHaveLength(1);
    expect(screen.getByRole('columnheader', { name: 'Fuente' })).toBeInTheDocument();
    expect(screen.getByTestId('raiz').className).toContain('extra');
    rerender(<PieChart label="Leads" data={DATA} tableHeaders={{ category: 'Fuente', value: 'Leads', share: 'Parte' }} />);
    expect(screen.getByRole('columnheader', { name: 'Parte' })).toBeInTheDocument();
  });

  it('la metadata describe PieChart', () => {
    expect(pieChartMeta.colorRules.accent).toMatch(/ChartLegend/);
  });
});

describe('ChartLegend', () => {
  const items = [
    { label: 'Contacto directo', values: ['11', '9%'] },
    { label: 'Referido', values: ['5', '40%'] },
    { label: 'Plataforma', values: ['0', '—'], texture: 6 },
  ];

  it('es una tabla con encabezados, una muestra por fila y valores alineados', () => {
    const { container } = render(
      <ChartLegend caption="Leads por fuente" labelHeader="Fuente" valueHeaders={['Leads', 'Cierre']} items={items} />,
    );
    const table = screen.getByRole('table', { name: 'Leads por fuente' });
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((h) => h.textContent),
    ).toEqual(['Fuente', 'Leads', 'Cierre']);
    expect(
      within(table)
        .getAllByRole('rowheader')
        .map((h) => h.textContent),
    ).toEqual(['Contacto directo', 'Referido', 'Plataforma']);
    expect(container.querySelectorAll('tbody svg')).toHaveLength(3);
    expect(container.querySelector('tbody tr:nth-child(3) rect[fill]')!.getAttribute('fill')).toMatch(/-texture-6\)$/);
    expect(container.querySelector('[data-highlight]')).toBeNull();
  });

  it('resalta una sola celda con accent', () => {
    render(<ChartLegend labelHeader="Fuente" valueHeaders={['Leads', 'Cierre']} items={items} highlight={{ row: 1, column: 1 }} />);
    const cell = screen.getByText('40%');
    expect(cell).toHaveAttribute('data-highlight', 'true');
    expect(cell.className).toContain('text-chart-legend-highlight-text');
    expect(cell.className).not.toContain('text-chart-legend-cell-text');
    expect(screen.getByText('9%')).not.toHaveAttribute('data-highlight');
  });

  it('funciona sin valores ni caption y con lista vacía', () => {
    const { container, rerender } = render(<ChartLegend labelHeader="Fuente" items={[{ label: 'Referido' }]} />);
    expect(screen.getAllByRole('columnheader')).toHaveLength(1);
    expect(container.querySelector('caption')).toBeNull();
    rerender(<ChartLegend labelHeader="Fuente" items={[]} />);
    expect(screen.queryAllByRole('rowheader')).toHaveLength(0);
  });
});
