import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight, FileText, Plus, Send } from 'lucide-react';
import { expect, fn } from 'storybook/test';
import { Button } from './Button';

const icons = { ninguno: undefined, Plus, Send, FileText, ArrowRight };

const meta = {
  title: 'Base/Button',
  component: Button,
  args: { children: 'Agregar tarea', onClick: fn() },
  argTypes: {
    icon: { options: Object.keys(icons), mapping: icons, control: { type: 'select' } },
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    iconPosition: { control: 'inline-radio', options: ['start', 'end'] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { variant: 'primary', icon: Plus },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button', { name: 'Agregar tarea' });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const Secondary: Story = {
  args: { variant: 'secondary', children: 'Exportar' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Exportar' }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const Ghost: Story = {
  args: { variant: 'ghost', children: 'Ver todas', icon: ArrowRight, iconPosition: 'end' },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Ver todas' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Small: Story = {
  args: { size: 'sm', variant: 'secondary', children: 'Filtrar' },
};

export const WithIcon: Story = {
  args: { icon: Send, children: 'Enviar propuesta' },
};

export const Disabled: Story = {
  args: { disabled: true, children: 'Guardar oportunidad' },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button', { name: 'Guardar oportunidad' });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await userEvent.tab();
    await expect(button).not.toHaveFocus();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Loading: Story = {
  args: { loading: true, icon: Send, children: 'Enviando…' },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button', { name: 'Enviando…' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    // Sigue siendo enfocable (no usa disabled).
    await expect(button).toHaveFocus();
  },
};

export const Keyboard: Story = {
  args: { children: 'Agendar llamada' },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button', { name: 'Agendar llamada' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(button).toHaveStyle({ outlineStyle: 'solid' });
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

export const FormFooter: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      <Button variant="secondary" onClick={args.onClick}>
        Cancelar
      </Button>
      <Button onClick={args.onClick}>Guardar oportunidad</Button>
    </div>
  ),
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Cancelar' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar oportunidad' }));
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

export const LongText: Story = {
  args: { variant: 'secondary', children: 'Enviar cotización actualizada a Clínica Vértice' },
};
