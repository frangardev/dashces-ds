import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight } from 'lucide-react';
import { expect, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Card, CardFooter, CardHeader } from '../Card/Card';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { FunnelChart, getFunnelSteps, getLargestDrop, type FunnelStage } from './FunnelChart';

const STAGES = ['Identificadas', 'Con contacto', 'Contactado', 'Conversación', 'Diagnóstico', 'Propuesta', 'Ganada'];
const PERIODS = {
  mes: [14, 10, 8, 4, 3, 2, 1],
  tri: [40, 28, 22, 9, 7, 5, 3],
  ano: [130, 92, 74, 33, 26, 19, 11],
} as const;
type Period = keyof typeof PERIODS;
const stagesOf = (values: readonly number[]): FunnelStage[] => values.map((value, i) => ({ label: STAGES[i]!, value }));
const pct = new Intl.NumberFormat('es-MX', { style: 'percent', maximumFractionDigits: 1 });

/** Embudo en su tarjeta, con los textos calculados como en referencias/direccion-visual.html. */
function SalesFunnelCard({ stages, children }: { stages: FunnelStage[]; children?: React.ReactNode }) {
  const steps = getFunnelSteps(stages);
  const k = getLargestDrop(stages);
  const first = stages[0]!.value;
  const won = stages.at(-1)!.value;
  return (
    <Card>
      <CardHeader
        title="Embudo de ventas"
        value={pct.format(first ? won / first : 0)}
        subtitle={`de las empresas identificadas terminan en venta · ${won} de ${first}`}
        actions={<span className="text-label text-text-muted">% = pasan desde la etapa anterior</span>}
      />
      {children}
      <FunnelChart label="Embudo de ventas por etapa" stages={stages} />
      {k !== null && (
        <CardFooter>
          <p>
            La mayor caída está en <strong className="text-text">{steps[k]!.label}</strong>: solo {steps[k]!.value} de {steps[k - 1]!.value}{' '}
            avanzan ({Math.round(steps[k]!.rate! * 100)}%).
          </p>
          <Button variant="ghost" size="sm" icon={ArrowRight} iconPosition="end">
            Ver {steps[k]!.drop} detenidas en {steps[k - 1]!.label}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}

const meta = {
  title: 'Gráficas/FunnelChart',
  id: 'graficas-funnelchart',
  component: FunnelChart,
  args: { label: 'Embudo de ventas por etapa', stages: stagesOf(PERIODS.tri) },
} satisfies Meta<typeof FunnelChart>;

export default meta;
type Story = StoryObj<typeof meta>;

const drawn = async (canvasElement: HTMLElement) => waitFor(() => expect(canvasElement.querySelector('svg[data-ready]')).not.toBeNull());

export const Ventas: Story = {
  render: (args) => <SalesFunnelCard stages={args.stages} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('region', { name: 'Embudo de ventas' })).toBeInTheDocument();
    await expect(canvas.getByRole('img', { name: 'Embudo de ventas por etapa' })).toBeInTheDocument();
    await drawn(canvasElement);
    // La pill resaltada es la de Conversación (9 de 22 = 41%).
    const key = canvasElement.querySelector('[data-highlight]');
    await expect(key).toHaveTextContent('41%');
    await expect(canvasElement.querySelectorAll('[data-highlight]')).toHaveLength(1);
    const table = canvas.getByRole('table', { name: 'Embudo de ventas por etapa' });
    await expect(within(table).getAllByRole('row')).toHaveLength(8);
    await expect(within(table).getByText('41% (mayor caída)')).toBeInTheDocument();
    await expect(canvas.getByText('Ver 13 detenidas en Contactado')).toBeInTheDocument();
    // Una textura por etapa y la forma dibujada.
    await expect(canvasElement.querySelectorAll('pattern')).toHaveLength(7);
    await expect(canvasElement.querySelector('[data-part="outline"]')?.getAttribute('d')).toMatch(/^M0 /);
  },
};

export const PorPeriodo: Story = {
  render: function Render() {
    const [period, setPeriod] = useState<Period>('tri');
    return (
      <SalesFunnelCard stages={stagesOf(PERIODS[period])}>
        <div className="px-card-inset-default pb-2">
          <SegmentedControl<Period>
            aria-label="Periodo"
            value={period}
            onValueChange={setPeriod}
            options={[
              { value: 'mes', label: 'Este mes' },
              { value: 'tri', label: '3 meses' },
              { value: 'ano', label: 'Este año' },
            ]}
          />
        </div>
      </SalesFunnelCard>
    );
  },
  play: async ({ canvas, userEvent, canvasElement }) => {
    await drawn(canvasElement);
    const before = canvasElement.querySelector('[data-part="outline"]')?.getAttribute('d');
    await userEvent.click(canvas.getByRole('radio', { name: 'Este año' }));
    await expect(canvas.getAllByText('130').length).toBeGreaterThan(0);
    await expect(canvas.getByText('de las empresas identificadas terminan en venta · 11 de 130')).toBeInTheDocument();
    await expect(canvasElement.querySelector('[data-highlight]')).toHaveTextContent('45%');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('radio', { name: '3 meses' })).toBeChecked();
    await expect(canvasElement.querySelector('[data-part="outline"]')?.getAttribute('d')).toBe(before);
  },
};

export const EtapaResaltada: Story = {
  args: { highlight: 6, highlightLabel: 'meta del mes' },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelector('[data-highlight]')).toHaveTextContent('60%');
    await expect(canvas.getByText('60% (meta del mes)')).toBeInTheDocument();
  },
};

export const SinResaltado: Story = {
  args: { highlight: 'none' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-highlight]')).toBeNull();
  },
};

export const EtapasEnCero: Story = {
  args: { stages: stagesOf([12, 5, 0, 0]) },
  play: async ({ canvas, canvasElement }) => {
    await drawn(canvasElement);
    await expect(canvas.getAllByText('—').length).toBeGreaterThan(0);
    // La etapa en cero conserva un grosor mínimo: la forma sigue cerrada.
    await expect(canvasElement.querySelector('[data-part="outline"]')?.getAttribute('d')).toMatch(/Z$/);
  },
};

export const PocasEtapas: Story = {
  args: {
    label: 'Oportunidades por etapa',
    stages: [
      { label: 'Propuesta enviada', value: 18 },
      { label: 'Negociación', value: 9 },
      { label: 'Ganada', value: 6 },
    ],
  },
};

export const Angosto: Story = {
  decorators: [(Story) => <div className="w-column">{Story()}</div>],
  play: async ({ canvas, canvasElement, userEvent }) => {
    await drawn(canvasElement);
    const region = await waitFor(() => canvas.getByRole('region', { name: 'Embudo de ventas por etapa' }));
    await userEvent.tab();
    await expect(region).toHaveFocus();
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
  },
};
