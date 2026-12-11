import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Building2, ChartColumn, CircleHelp, Handshake, House, ListChecks, Settings } from 'lucide-react';
import { expect, waitFor, within } from 'storybook/test';
import { AppShell, Avatar, PageHeader, SegmentedControl, Sidebar, type SidebarSection } from '../../../../packages/ui/src';
import { CompaniesCard, FunnelCard, LeadsCard, NextStepsCard, PERIOD_OPTIONS, type Period } from './bloques';

const meta = {
  title: 'Patrones',
  id: 'patrones',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Widget de próximos pasos, como referencias/widget-proximos-pasos.jpg. */
export const ProximosPasos: Story = {
  name: 'Widget de próximos pasos',
  render: () => <NextStepsCard className="max-w-widget" />,
  play: async ({ canvas, userEvent }) => {
    const card = canvas.getByRole('region', { name: 'Próximos pasos' });
    await expect(within(card).getByText('Hoy tienes 4 pendientes.')).toBeVisible();
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Completar: Llamada de diagnóstico' }));
    await expect(canvas.getByText('Hoy tienes 3 pendientes.')).toBeVisible();
    await expect(canvas.getByRole('progressbar', { name: 'Tareas de hoy' })).toHaveAttribute('aria-valuetext', '2 de 6 hechas');
  },
};

/** Tarjeta con embudo y periodo, como referencias/direccion-visual.html. */
export const TarjetaConEmbudo: Story = {
  name: 'Tarjeta con embudo',
  render: function Render() {
    const [period, setPeriod] = useState<Period>('tri');
    return (
      <div className="flex flex-col gap-4">
        <SegmentedControl<Period> aria-label="Periodo" options={PERIOD_OPTIONS} value={period} onValueChange={setPeriod} />
        <FunnelCard period={period} />
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('La mayor caída está en', { exact: false })).toHaveTextContent('Conversación');
    await userEvent.click(canvas.getByRole('radio', { name: 'Este mes' }));
    await expect(canvas.getByText('de las empresas identificadas terminan en venta · 1 de 14')).toBeInTheDocument();
  },
};

/** Tabla de empresas con búsqueda, filtros por estado, selección y acción por fila. */
export const TablaConFiltros: Story = {
  name: 'Tabla con filtros',
  render: () => <CompaniesCard />,
  play: async ({ canvas, userEvent }) => {
    const table = canvas.getByRole('table', { name: 'Lista de empresas' });
    await expect(within(table).getAllByRole('row')).toHaveLength(9);
    await userEvent.click(canvas.getByRole('button', { name: 'Clientes 4' }));
    await expect(within(table).getAllByRole('row')).toHaveLength(2);
    await expect(canvas.getByText('Mostrando 1 de 4')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Todas 40' }));
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Buscar empresa' }), 'salud');
    await expect(within(table).getAllByRole('row')).toHaveLength(2);
    await userEvent.clear(canvas.getByRole('searchbox', { name: 'Buscar empresa' }));
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Buscar empresa' }), 'zzz');
    await expect(canvas.getByText('Ninguna empresa coincide con este filtro.')).toBeInTheDocument();
  },
};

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

/** Tablero completo: AppShell, Sidebar, PageHeader con periodo, embudo 2/3 + pastel 1/3, tabla y próximos pasos. */
export const Tablero: Story = {
  name: 'Tablero de métricas',
  decorators: [(Story) => <div className="-m-6">{Story()}</div>],
  render: function Render() {
    const [period, setPeriod] = useState<Period>('tri');
    const brand = { name: 'Estudio Norte', logo: <Avatar name="Estudio Norte" size="lg" decorative /> };
    return (
      <AppShell
        brand={
          <span className="flex items-center gap-2">
            <Avatar name="Estudio Norte" decorative /> Estudio Norte
          </span>
        }
        sidebar={
          <Sidebar
            brand={brand}
            sections={sections}
            currentId="metricas"
            footer={({ collapsed }) => (
              <span className="flex items-center gap-3">
                <Avatar name="Mariana López" size="lg" decorative />
                {!collapsed && <span className="truncate text-label">Mariana López</span>}
              </span>
            )}
          />
        }
      >
        <PageHeader
          title="Métricas"
          description="Datos de ejemplo de un estudio de servicios ficticio."
          actions={<SegmentedControl<Period> aria-label="Periodo" options={PERIOD_OPTIONS} value={period} onValueChange={setPeriod} />}
        />
        <div className="grid gap-4 lg:grid-cols-3">
          <FunnelCard period={period} className="lg:col-span-2" />
          <LeadsCard period={period} />
        </div>
        <CompaniesCard />
        <NextStepsCard className="max-w-widget" />
      </AppShell>
    );
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Métricas' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('radio', { name: 'Este año' }));
    await waitFor(() => expect(canvas.getByText('de las empresas identificadas terminan en venta · 11 de 130')).toBeInTheDocument());
    // Un solo accent por widget: la pill del embudo y la celda de la leyenda.
    const embudo = canvas.getByRole('region', { name: 'Embudo de ventas' });
    const leads = canvas.getByRole('region', { name: 'Leads por fuente' });
    await expect(embudo.querySelectorAll('[data-highlight]')).toHaveLength(1);
    await expect(leads.querySelectorAll('[data-highlight]')).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('main [data-highlight]')).toHaveLength(2);
  },
};
