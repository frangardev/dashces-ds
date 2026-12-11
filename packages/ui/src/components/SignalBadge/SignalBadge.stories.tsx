import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Avatar } from '../Avatar';
import { SignalBadge } from './SignalBadge';

const meta = {
  title: 'Base/SignalBadge',
  component: SignalBadge,
  args: { children: 'Pidió cotización' },
} satisfies Meta<typeof SignalBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Pidió cotización')).toBeInTheDocument();
  },
};

export const InRow: Story = {
  render: (args) => (
    <div className="flex max-w-widget items-center gap-3 rounded-card bg-surface p-4">
      <Avatar name="Pago Claro" decorative />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-body text-text">Pago Claro</span>
        <span className="text-caption text-text-muted">Fintech · CDMX</span>
      </div>
      <SignalBadge {...args}>Abrió la propuesta 3 veces</SignalBadge>
    </div>
  ),
};
