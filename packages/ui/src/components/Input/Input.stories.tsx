import type { Meta, StoryObj } from '@storybook/react-vite';
import { DollarSign, Mail } from 'lucide-react';
import { expect, fn } from 'storybook/test';
import { Input } from './Input';

const meta = {
  title: 'Base/Input',
  component: Input,
  args: { label: 'Empresa', placeholder: 'Nova Logística', onChange: fn() },
  decorators: [(Story) => <div className="max-w-widget">{Story()}</div>],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithIconAndHint: Story = {
  args: { label: 'Monto estimado', icon: DollarSign, placeholder: '120,000', hint: 'Monto sin IVA, en pesos', inputMode: 'decimal' },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Monto estimado')).toHaveAccessibleDescription('Monto sin IVA, en pesos');
  },
};

export const Error: Story = {
  args: {
    label: 'Correo del contacto',
    type: 'email',
    icon: Mail,
    defaultValue: 'ana@',
    error: 'Escribe un correo válido, como ana@pagoclaro.mx',
  },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Correo del contacto');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Escribe un correo válido, como ana@pagoclaro.mx');
  },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Terra Agro' } };

export const Typing: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByLabelText('Empresa');
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.type(input, 'Clínica Vértice');
    await expect(input).toHaveValue('Clínica Vértice');
    await expect(args.onChange).toHaveBeenCalledTimes('Clínica Vértice'.length);
  },
};
