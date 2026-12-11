import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowUpRight } from 'lucide-react';
import { expect, fn } from 'storybook/test';
import { IconButton } from '../IconButton/IconButton';
import { StatCard } from './StatCard';

const onOpen = fn();

const meta = {
  title: 'Compuestos/StatCard',
  component: StatCard,
  args: {
    label: 'Ventas del trimestre',
    value: '$1,240,000',
    subtitle: 'de $1,500,000 de meta',
    trend: { direction: 'up', label: '+12% vs. trimestre anterior' },
  },
  decorators: [(Story) => <div className="max-w-widget">{Story()}</div>],
} satisfies Meta<typeof StatCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TrendUp: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Ventas del trimestre' })).toBeInTheDocument();
    await expect(canvas.getByText('+12% vs. trimestre anterior')).toHaveAttribute('data-sentiment', 'positive');
  },
};

export const TrendDown: Story = {
  args: {
    label: 'Tasa de cierre',
    value: '7.5%',
    subtitle: '3 de 40 empresas',
    trend: { direction: 'down', label: '−2.1 puntos vs. mes anterior' },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('−2.1 puntos vs. mes anterior')).toHaveAttribute('data-sentiment', 'negative');
  },
};

export const DownIsGood: Story = {
  args: {
    label: 'Tareas vencidas',
    value: '2',
    subtitle: 'de 9 esta semana',
    trend: { direction: 'down', label: '3 menos que la semana pasada', sentiment: 'positive' },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('3 menos que la semana pasada')).toHaveAttribute('data-sentiment', 'positive');
  },
};

export const Flat: Story = {
  args: { label: 'Leads nuevos', value: '28', subtitle: 'este mes', trend: { direction: 'flat', label: 'Igual que el mes anterior' } },
};

export const Highlighted: Story = {
  args: { label: 'Ingreso esperado', value: '$3,480,000', subtitle: 'ponderado por etapa', highlight: true, trend: undefined },
};

export const WithActionAndFooter: Story = {
  args: {
    actions: <IconButton icon={ArrowUpRight} label="Ver detalle de ventas" size="sm" onClick={onOpen} />,
    footer: <span>Actualizado hoy a las 9:00</span>,
  },
  play: async ({ canvas, userEvent }) => {
    onOpen.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Ver detalle de ventas' }));
    await expect(onOpen).toHaveBeenCalledOnce();
  },
};

export const ZeroValue: Story = {
  args: { label: 'Oportunidades ganadas', value: '0', subtitle: 'este mes', trend: undefined },
};
