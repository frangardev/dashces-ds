import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Building2, ChartColumn, CircleHelp, Handshake, House, ListChecks, Settings } from 'lucide-react';
import { expect, fn } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { Sidebar, type SidebarProps, type SidebarSection } from './Sidebar';

const sections: SidebarSection[] = [
  {
    id: 'principal',
    items: [
      { id: 'inicio', label: 'Inicio', icon: House },
      { id: 'tareas', label: 'Tareas', icon: ListChecks, count: 4 },
      { id: 'metricas', label: 'Métricas', icon: ChartColumn },
    ],
  },
  {
    id: 'ventas',
    label: 'Ventas',
    items: [
      { id: 'empresas', label: 'Empresas', icon: Building2, count: 40 },
      { id: 'oportunidades', label: 'Oportunidades', icon: Handshake, count: 12 },
    ],
  },
  {
    id: 'cuenta',
    label: 'Cuenta',
    items: [
      { id: 'ajustes', label: 'Ajustes', icon: Settings },
      { id: 'ayuda', label: 'Ayuda', icon: CircleHelp },
    ],
  },
];

const brand = { name: 'Estudio Norte', logo: <Avatar name="Estudio Norte" size="lg" decorative /> };
const footer: SidebarProps['footer'] = ({ collapsed }) => (
  <div className="flex items-center gap-3">
    <Avatar name="Mariana López" size="lg" decorative />
    {!collapsed && <span className="truncate text-label">Mariana López</span>}
  </div>
);
const onNavigate = fn();
const onCollapsedChange = fn();

const meta = {
  title: 'Estructura/Sidebar',
  id: 'estructura-sidebar',
  component: Sidebar,
  args: { sections, brand, footer, currentId: 'metricas' },
  decorators: [(Story) => <div className="flex h-dvh max-h-full">{Story()}</div>],
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Principal' });
    await expect(nav).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Métricas' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('button', { name: 'Empresas 40' })).not.toHaveAttribute('aria-current');
    await expect(canvas.getByRole('heading', { name: 'Ventas' })).toBeInTheDocument();
  },
};

export const Navigate: Story = {
  render: function Render(args) {
    const [current, setCurrent] = useState('inicio');
    return (
      <Sidebar
        {...args}
        currentId={current}
        onNavigate={(item, event) => {
          setCurrent(item.id);
          onNavigate(item.id, event.type);
        }}
      />
    );
  },
  play: async ({ canvas, userEvent }) => {
    onNavigate.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Empresas 40' }));
    await expect(onNavigate).toHaveBeenCalledWith('empresas', 'click');
    await expect(canvas.getByRole('button', { name: 'Empresas 40' })).toHaveAttribute('aria-current', 'page');
    // Teclado: Tab llega al siguiente destino y Enter lo elige.
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Oportunidades 12' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('button', { name: 'Oportunidades 12' })).toHaveAttribute('aria-current', 'page');
  },
};

export const Collapsible: Story = {
  args: { onCollapsedChange },
  play: async ({ canvas, canvasElement, userEvent }) => {
    onCollapsedChange.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Colapsar menú' }));
    await expect(onCollapsedChange).toHaveBeenCalledWith(true);
    await expect(canvasElement.querySelector('aside')).toHaveAttribute('data-collapsed', 'true');
    // Colapsada conserva los nombres accesibles y muestra el nombre al pasar el mouse.
    await expect(canvas.getByRole('button', { name: 'Métricas' })).toHaveAttribute('title', 'Métricas');
    const expand = canvas.getByRole('button', { name: 'Expandir menú' });
    expand.focus();
    await userEvent.keyboard(' ');
    await expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
    await expect(canvas.getByRole('button', { name: 'Colapsar menú' })).toHaveFocus();
  },
};

export const Collapsed: Story = {
  args: { defaultCollapsed: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Expandir menú' })).toBeInTheDocument();
    await expect(canvas.getByText('Estudio Norte')).toHaveClass('sr-only');
  },
};

export const WithLinks: Story = {
  args: {
    collapsible: false,
    currentId: 'empresas',
    sections: [
      {
        id: 'principal',
        items: [
          { id: 'inicio', label: 'Inicio', icon: House, href: '#inicio' },
          { id: 'empresas', label: 'Empresas', icon: Building2, href: '#empresas', count: 1240 },
        ],
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Empresas 1,240' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.queryByRole('button', { name: 'Colapsar menú' })).toBeNull();
  },
};
