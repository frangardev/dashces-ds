import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Avatar } from './Avatar';

const meta = {
  title: 'Base/Avatar',
  component: Avatar,
  args: { name: 'Andrea Ruiz' },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Andrea Ruiz' })).toHaveTextContent('AR');
  },
};

export const Company: Story = { args: { name: 'Clínica Vértice' } };

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Orbe Salud" />
      <Avatar name="Orbe Salud" size="lg" />
    </div>
  ),
};

export const WithName: Story = {
  render: () => (
    <div className="flex items-center gap-3 text-label text-text">
      <Avatar name="Terra Agro" decorative />
      Terra Agro
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).toBeNull();
  },
};
