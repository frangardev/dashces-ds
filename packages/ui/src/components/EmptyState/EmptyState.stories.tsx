import type { Meta, StoryObj } from '@storybook/react-vite';
import { Building2, CalendarCheck, Plus } from 'lucide-react';
import { expect, fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { EmptyState } from './EmptyState';

const onAction = fn();

const meta = {
  title: 'Compuestos/EmptyState',
  component: EmptyState,
  args: {
    icon: Building2,
    title: 'Ninguna empresa coincide',
    description: 'Prueba con otro filtro o agrega una empresa nueva.',
  },
  argTypes: { size: { control: 'inline-radio', options: ['md', 'compact'] }, icon: { control: false } },
  decorators: [(Story) => <div className="max-w-widget rounded-card bg-surface">{Story()}</div>],
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithAction: Story = {
  args: {
    action: (
      <Button icon={Plus} onClick={onAction}>
        Agregar empresa
      </Button>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    onAction.mockClear();
    await expect(canvas.getByRole('heading', { level: 3, name: 'Ninguna empresa coincide' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Agregar empresa' }));
    await expect(onAction).toHaveBeenCalledOnce();
  },
};

export const NoTasks: Story = {
  args: { icon: CalendarCheck, title: 'Sin tareas para hoy', description: 'Las próximas aparecerán aquí.' },
};

export const Compact: Story = {
  args: { size: 'compact', icon: undefined, description: undefined, title: 'Sin oportunidades en esta etapa' },
};

export const TitleOnly: Story = {
  args: { icon: undefined, description: undefined, title: 'Sin actividad registrada' },
};
