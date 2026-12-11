import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { FilterTabs } from './FilterTabs';

const tabs = [
  { value: 'todas', label: 'Todas', count: 48 },
  { value: 'sin-contacto', label: 'Sin contacto', count: 14 },
  { value: 'en-proceso', label: 'En proceso', count: 12 },
  { value: 'clientes', label: 'Clientes', count: 9 },
  { value: 'descartadas', label: 'Descartadas', count: 13 },
];

const meta = {
  title: 'Base/FilterTabs',
  component: FilterTabs,
  args: { 'aria-label': 'Filtrar por estado', tabs, onValueChange: fn() },
  // Viven dentro de una tarjeta: el activo (surface-raised) se distingue sobre surface.
  decorators: [(Story) => <div className="rounded-card bg-surface p-4">{Story()}</div>],
} satisfies Meta<typeof FilterTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const clientes = canvas.getByRole('button', { name: 'Clientes 9' });
    await userEvent.click(clientes);
    await expect(clientes).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: 'Todas 48' })).toHaveAttribute('aria-pressed', 'false');
    await expect(args.onValueChange).toHaveBeenCalledWith('clientes');
    await userEvent.click(clientes);
    await expect(args.onValueChange).toHaveBeenCalledOnce();
  },
};

export const LargeCounts: Story = {
  args: {
    tabs: [
      { value: 'todas', label: 'Todas', count: 12480 },
      { value: 'vencidas', label: 'Vencidas', count: 0 },
      { value: 'hoy', label: 'Hoy', count: 1248 },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Todas 12,480' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Vencidas 0' })).toBeInTheDocument();
  },
};

export const Keyboard: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    await userEvent.tab();
    const tab = canvas.getByRole('button', { name: 'Sin contacto 14' });
    await expect(tab).toHaveFocus();
    await expect(tab).toHaveStyle({ outlineStyle: 'solid' });
    await userEvent.keyboard('{Enter}');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('sin-contacto');
  },
};
