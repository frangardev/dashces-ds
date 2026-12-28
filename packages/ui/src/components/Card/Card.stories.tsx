import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight, Plus, SlidersHorizontal } from 'lucide-react';
import { expect, fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { ProgressBar } from '../ProgressBar/ProgressBar';
import { Card, CardFooter, CardHeader } from './Card';

const meta = {
  title: 'Compuestos/Card',
  component: Card,
  subcomponents: { CardHeader, CardFooter },
  args: { children: null },
  argTypes: {
    as: { control: 'inline-radio', options: ['section', 'article', 'div'] },
    inset: { control: 'inline-radio', options: ['default', 'compact'] },
  },
  decorators: [(Story) => <div className="max-w-widget">{Story()}</div>],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const KpiHeader: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader
        title="Embudo de ventas"
        value="7.5%"
        subtitle="de las empresas identificadas terminan en venta · 3 de 40"
        actions={<IconButton icon={SlidersHorizontal} label="Ajustar periodo" size="sm" />}
      />
      <div className="px-card-inset-default py-4">
        <ProgressBar label="Meta del trimestre" value={3} max={5} valueText="3 de 5 ventas" />
      </div>
      <CardFooter>
        <span>La mayor caída está en Conversación: solo 9 de 22 avanzan (41%).</span>
      </CardFooter>
    </Card>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Embudo de ventas' })).toBeInTheDocument();
    await expect(canvas.getByRole('heading', { level: 2, name: 'Embudo de ventas' })).toBeInTheDocument();
    await expect(canvas.getByText('7.5%')).toBeVisible();
  },
};

export const TitleHeader: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader variant="title" title="Empresas" meta="40 empresas" actions={<Button icon={Plus}>Agregar empresa</Button>} />
      <p className="px-card-inset-default py-6 text-label text-text-muted">Aquí va la tabla de empresas.</p>
    </Card>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Empresas' })).toBeInTheDocument();
    await expect(canvas.getByText('40 empresas')).toBeVisible();
  },
};

const onSeeAll = fn();

export const WithFooterAction: Story = {
  args: { inset: 'compact' },
  render: (args) => (
    <Card {...args}>
      <CardHeader title="Próximos pasos" />
      <p className="px-card-inset-compact py-6 text-label text-text-muted">Aquí van las filas de tareas.</p>
      <CardFooter>
        <span>6 de 9 esta semana</span>
        <Button variant="ghost" size="sm" icon={ArrowRight} iconPosition="end" onClick={onSeeAll}>
          Ver todas
        </Button>
      </CardFooter>
    </Card>
  ),
  play: async ({ canvas, userEvent }) => {
    onSeeAll.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Ver todas' }));
    await expect(onSeeAll).toHaveBeenCalledOnce();
  },
};

export const WithoutHeader: Story = {
  args: { as: 'div' },
  render: (args) => (
    <Card {...args}>
      <p className="p-4 text-label text-text-muted">Una tarjeta sin encabezado solo agrupa contenido.</p>
    </Card>
  ),
};

export const LongTexts: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader
        title="Oportunidades abiertas de empresas de logística y transporte en Monterrey"
        value="$12,480,000"
        subtitle="en 38 oportunidades, 14 de ellas con propuesta enviada y en espera de respuesta"
        actions={<IconButton icon={SlidersHorizontal} label="Ajustar filtros" size="sm" />}
      />
      <CardFooter>
        <span>Actualizado hace 5 minutos con los datos del CRM y las cotizaciones aprobadas.</span>
      </CardFooter>
    </Card>
  ),
};

export const Narrow: Story = {
  decorators: [(Story) => <div className="w-column">{Story()}</div>],
  render: (args) => (
    <Card {...args}>
      <CardHeader title="Oportunidades abiertas" value="$12,480,000" subtitle="en 38 oportunidades" />
      <CardFooter>
        <span>14 con propuesta enviada.</span>
        <Button variant="ghost" size="sm" icon={ArrowRight} iconPosition="end">
          Ver las 38 oportunidades abiertas
        </Button>
      </CardFooter>
    </Card>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByRole('region', { name: 'Oportunidades abiertas' });
    const { right } = card.getBoundingClientRect();
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
    await expect(canvas.getByText('$12,480,000').getBoundingClientRect().right).toBeLessThanOrEqual(right);
    // El monto se lee en una sola línea.
    const amount = canvas.getByText('$12,480,000');
    await expect(amount.offsetHeight).toBeLessThan(2 * parseFloat(getComputedStyle(amount).fontSize));
    await expect(canvas.getByRole('button').getBoundingClientRect().right).toBeLessThanOrEqual(right);
  },
};
