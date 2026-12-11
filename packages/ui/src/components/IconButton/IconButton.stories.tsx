import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileText, MessageCircle, Phone, Plus, Search, X } from 'lucide-react';
import { expect, fn } from 'storybook/test';
import { IconButton } from './IconButton';

const icons = { Plus, Phone, FileText, MessageCircle, Search, X };

const meta = {
  title: 'Base/IconButton',
  component: IconButton,
  args: { icon: Phone, label: 'Llamar a Pago Claro', onClick: fn() },
  argTypes: {
    icon: { options: Object.keys(icons), mapping: icons, control: { type: 'select' } },
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { variant: 'primary', icon: Plus, label: 'Agregar tarea', size: 'lg' },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button', { name: 'Agregar tarea' });
    await expect(button).toHaveAttribute('title', 'Agregar tarea');
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Secondary: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Llamar a Pago Claro' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Ghost: Story = { args: { variant: 'ghost', icon: X, label: 'Cerrar' } };

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <IconButton {...args} size="sm" icon={FileText} label="Abrir propuesta de Nova Logística" />
      <IconButton {...args} size="md" icon={MessageCircle} label="Responder a Andrea Ruiz" />
      <IconButton {...args} size="lg" variant="primary" icon={Plus} label="Agregar tarea" />
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button');
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button', { name: 'Llamar a Pago Claro' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Keyboard: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button');
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(button).toHaveStyle({ outlineStyle: 'solid' });
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};
