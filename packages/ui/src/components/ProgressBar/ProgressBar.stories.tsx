import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { ProgressBar } from './ProgressBar';

const meta = {
  title: 'Base/ProgressBar',
  component: ProgressBar,
  args: { label: 'Tareas de hoy', value: 1, max: 6, valueText: '1 de 6 hechas' },
  decorators: [(Story) => <div className="max-w-widget rounded-panel bg-surface-raised p-6">{Story()}</div>],
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Tareas de hoy' });
    await expect(bar).toHaveAttribute('aria-valuenow', '1');
    await expect(bar).toHaveAttribute('aria-valuetext', '1 de 6 hechas');
  },
};
export const Empty: Story = { args: { value: 0, valueText: '0 de 6 hechas' } };
export const Complete: Story = { args: { value: 6, valueText: '6 de 6 hechas' } };
export const WithoutText: Story = {
  args: { label: 'Meta de ventas de noviembre', value: 420000, max: 600000, valueText: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '70 %');
  },
};
