import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { Card, CardFooter, CardHeader } from '../Card/Card';
import { ChartLegend, PieChart, type PieSlice } from './PieChart';

const SOURCES = ['Contacto directo', 'Contenido en LinkedIn', 'Referido', 'Alianza', 'Plataforma', 'Sitio web'];
const LEADS = [11, 7, 5, 3, 1, 1];
const WON = [1, 0, 2, 0, 0, 0];
const data: PieSlice[] = SOURCES.map((label, i) => ({ label, value: LEADS[i]! }));
const rates = LEADS.map((v, i) => (v ? Math.round((WON[i]! / v) * 100) : null));
const best = rates.reduce<number>((b, r, i) => ((r ?? -1) > (rates[b] ?? -1) ? i : b), 0);

const meta = {
  title: 'Gráficas/PieChart',
  id: 'graficas-piechart',
  component: PieChart,
  subcomponents: { ChartLegend },
  args: { label: 'Leads por fuente', data },
  decorators: [(Story) => <div className="max-w-widget">{Story()}</div>],
} satisfies Meta<typeof PieChart>;

export default meta;
type Story = StoryObj<typeof meta>;

const drawn = async (el: HTMLElement) => waitFor(() => expect(el.querySelector('[role="img"] svg')).not.toBeNull());

const legend = (
  <ChartLegend
    labelHeader="Fuente"
    valueHeaders={['Leads', 'Cierre']}
    items={SOURCES.map((label, i) => ({ label, values: [String(LEADS[i]), rates[i] === null ? '—' : `${rates[i]}%`] }))}
    highlight={{ row: best, column: 1 }}
  />
);

export const LeadsPorFuente: Story = {
  args: { legend, dataTable: false },
  render: (args) => (
    <Card>
      <CardHeader title="Leads por fuente" value="28" subtitle="leads nuevos" />
      <PieChart {...args} />
      <CardFooter>
        <p>
          <strong className="text-text">Referido</strong> cierra 40% de sus leads, 4.4 veces más que contacto directo.
        </p>
      </CardFooter>
    </Card>
  ),
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Leads por fuente' })).toBeInTheDocument();
    await expect(canvasElement.querySelectorAll('[data-slice]')).toHaveLength(6);
    // La leyenda es la única tabla (dataTable=false) y repite una textura por fila.
    const table = canvas.getByRole('table');
    await expect(within(table).getAllByRole('row')).toHaveLength(7);
    await expect(table.querySelectorAll('svg pattern')).toHaveLength(6);
    await expect(within(table).getByRole('rowheader', { name: 'Referido' })).toBeInTheDocument();
    const key = table.querySelector('[data-highlight]');
    await expect(key).toHaveTextContent('40%');
    await expect(table.querySelectorAll('[data-highlight]')).toHaveLength(1);
  },
};

export const SinLeyenda: Story = {
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement);
    const table = canvas.getByRole('table', { name: 'Leads por fuente' });
    await expect(within(table).getByRole('row', { name: /Contacto directo 11 39%/ })).toBeInTheDocument();
  },
};

export const UnaCategoria: Story = {
  args: { label: 'Leads por fuente', data: [{ label: 'Referido', value: 4 }] },
  play: async ({ canvasElement }) => {
    await drawn(canvasElement);
    await expect(canvasElement.querySelector('circle[data-slice="0"]')).not.toBeNull();
  },
};

export const SinDatos: Story = {
  args: { data: SOURCES.map((label) => ({ label, value: 0 })) },
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement);
    await expect(canvasElement.querySelector('[data-empty]')).not.toBeNull();
    await expect(canvas.getAllByText('—')).toHaveLength(6);
  },
};

export const Angosto: Story = {
  args: { legend, dataTable: false },
  decorators: [(Story) => <div className="w-column">{Story()}</div>],
};

export const LeyendaSola: Story = {
  render: () => (
    <ChartLegend
      caption="Oportunidades por industria"
      labelHeader="Industria"
      valueHeaders={['Oportunidades', 'Monto']}
      items={[
        { label: 'Salud', values: ['8', '$1,240,000'] },
        { label: 'Fintech', values: ['6', '$2,380,000'] },
        { label: 'Logística', values: ['4', '$760,000'] },
        { label: 'Educación', values: ['2', '$310,000'] },
      ]}
      highlight={{ row: 1, column: 1 }}
    />
  ),
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Oportunidades por industria' });
    await expect(
      within(table)
        .getAllByRole('columnheader')
        .map((h) => h.textContent),
    ).toEqual(['Industria', 'Oportunidades', 'Monto']);
    await expect(within(table).getByText('$2,380,000')).toHaveAttribute('data-highlight', 'true');
  },
};
