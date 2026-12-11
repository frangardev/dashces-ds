import type { Meta, StoryObj } from '@storybook/react-vite';
import { Plus } from 'lucide-react';
import { expect, fn } from 'storybook/test';
import { Card } from '../Card/Card';
import { IconButton } from '../IconButton/IconButton';
import { ProgressBar } from '../ProgressBar/ProgressBar';
import { HeroPanel } from './HeroPanel';

const onAdd = fn();

const meta = {
  title: 'Compuestos/HeroPanel',
  component: HeroPanel,
  args: {
    label: 'Próximos pasos · Viernes 15',
    headline: 'Hoy tienes 4 pendientes.',
    secondary: '2 ya vencieron.',
  },
  // Siempre vive dentro de una tarjeta.
  decorators: [
    (Story) => (
      <Card as="div" className="max-w-widget">
        {Story()}
      </Card>
    ),
  ],
} satisfies Meta<typeof HeroPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithProgress: Story = {
  args: {
    action: <IconButton icon={Plus} label="Agregar tarea" variant="primary" size="lg" onClick={onAdd} />,
    children: <ProgressBar label="Tareas de hoy" value={1} max={6} valueText="1 de 6 hechas" />,
  },
  play: async ({ canvas, userEvent }) => {
    onAdd.mockClear();
    await expect(canvas.getByRole('heading', { name: 'Próximos pasos · Viernes 15' })).toBeInTheDocument();
    await expect(canvas.getByRole('progressbar', { name: 'Tareas de hoy' })).toHaveAttribute('aria-valuetext', '1 de 6 hechas');
    await userEvent.click(canvas.getByRole('button', { name: 'Agregar tarea' }));
    await expect(onAdd).toHaveBeenCalledOnce();
  },
};

export const HeadlineOnly: Story = {
  args: { secondary: undefined, headline: 'Sin pendientes para hoy.' },
};

export const AllDone: Story = {
  args: {
    headline: 'Terminaste las 6 tareas de hoy.',
    secondary: 'Mañana tienes 3.',
    children: <ProgressBar label="Tareas de hoy" value={6} max={6} valueText="6 de 6 hechas" />,
  },
};

export const LongHeadline: Story = {
  args: {
    label: 'Seguimiento de propuestas · Semana 46 del trimestre comercial',
    headline: 'Tienes 12 propuestas enviadas esperando respuesta de sus clientes.',
    secondary: '5 llevan más de dos semanas sin contestar.',
    action: <IconButton icon={Plus} label="Agregar seguimiento" variant="primary" size="lg" />,
  },
};
