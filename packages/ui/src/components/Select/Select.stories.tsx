import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Select } from './Select';

const stages = [
  { value: 'prospecto', label: 'Prospecto' },
  { value: 'diagnostico', label: 'Diagnóstico' },
  { value: 'propuesta', label: 'Propuesta' },
  { value: 'negociacion', label: 'Negociación' },
  { value: 'ganada', label: 'Ganada' },
  { value: 'perdida', label: 'Perdida', disabled: true },
];

const meta = {
  title: 'Base/Select',
  component: Select,
  args: { label: 'Etapa', options: stages, placeholder: 'Elige una etapa', onChange: fn() },
  decorators: [(Story) => <div className="max-w-widget">{Story()}</div>],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Etapa' })).toHaveValue('');
  },
};

export const WithValue: Story = { args: { defaultValue: 'propuesta', placeholder: undefined } };

export const Error: Story = { args: { error: 'Elige la etapa antes de guardar' } };

export const Disabled: Story = { args: { disabled: true, defaultValue: 'diagnostico' } };

export const Keyboard: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const select = canvas.getByRole('combobox', { name: 'Etapa' });
    await userEvent.selectOptions(select, 'negociacion');
    await expect(select).toHaveValue('negociacion');
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
};
