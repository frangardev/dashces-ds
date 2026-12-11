import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Building2, ChartColumn, Handshake, House, ListChecks } from 'lucide-react';
import { expect, screen, waitFor, within } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { Card, CardHeader } from '../Card/Card';
import { PageHeader } from '../PageHeader/PageHeader';
import { Sidebar, type SidebarSection } from '../Sidebar/Sidebar';
import { StatCard } from '../StatCard/StatCard';
import { AppShell } from './AppShell';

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
];
const TITLES: Record<string, string> = {
  inicio: 'Inicio',
  tareas: 'Tareas',
  metricas: 'Métricas',
  empresas: 'Empresas',
  oportunidades: 'Oportunidades',
};

function Demo() {
  const [current, setCurrent] = useState('metricas');
  return (
    <AppShell
      brand={
        <span className="flex items-center gap-2">
          <Avatar name="Estudio Norte" decorative /> Estudio Norte
        </span>
      }
      sidebar={
        <Sidebar
          brand={{ name: 'Estudio Norte', logo: <Avatar name="Estudio Norte" size="lg" decorative /> }}
          sections={sections}
          currentId={current}
          onNavigate={(item) => setCurrent(item.id)}
        />
      }
    >
      <PageHeader title={TITLES[current]} description="Datos de ejemplo de un estudio de servicios ficticio." />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Ventas del trimestre" value="$1,240,000" subtitle="de $1,500,000 de meta" />
        <StatCard label="Tasa de cierre" value="7.5%" subtitle="3 de 40 empresas" />
        <StatCard label="Leads nuevos" value="28" subtitle="este mes" />
      </div>
      <Card>
        <CardHeader variant="title" title="Actividad reciente" meta="Hoy" />
        <p className="px-card-inset-default pb-5 text-body text-text-muted">Aquí va el contenido de la vista.</p>
      </Card>
    </AppShell>
  );
}

const meta = {
  title: 'Estructura/AppShell',
  id: 'estructura-appshell',
  component: AppShell,
  parameters: { layout: 'fullscreen' },
  // El decorador de Storybook agrega padding; AppShell ocupa toda la vista.
  decorators: [(Story) => <div className="-m-6">{Story()}</div>],
  render: () => <Demo />,
  args: { sidebar: null, children: null },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** En pantallas anchas la barra queda fija a la izquierda; en angostas, se abre desde el botón de menú. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('main')).toBeInTheDocument();
    await expect(canvas.getByRole('heading', { level: 1, name: 'Métricas' })).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Saltar al contenido' })).toBeInTheDocument();
  },
};

/** Pantalla angosta: el menú se abre en un panel, se navega y se cierra solo. */
export const MobileMenu: Story = {
  play: async ({ canvas, userEvent }) => {
    const open = canvas.queryByRole('button', { name: 'Abrir menú' });
    // Solo aplica cuando la vista es angosta (como en las pruebas).
    if (!open || !open.checkVisibility()) return;
    await userEvent.click(open);
    const dialog = await waitFor(() => screen.getByRole('dialog', { name: 'Menú' }));
    const nav = within(dialog).getByRole('navigation', { name: 'Principal' });
    await userEvent.click(within(nav).getByRole('button', { name: 'Empresas 40' }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Menú' })).toBeNull());
    await expect(canvas.getByRole('heading', { level: 1, name: 'Empresas' })).toBeInTheDocument();
    await expect(open).toHaveFocus();
  },
};

/** El enlace "Saltar al contenido" aparece con el primer Tab y lleva el foco al contenido. */
export const SkipLink: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const skip = canvas.getByRole('link', { name: 'Saltar al contenido' });
    await expect(skip).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('main')).toHaveFocus();
  },
};
