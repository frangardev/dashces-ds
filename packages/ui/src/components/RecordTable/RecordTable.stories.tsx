import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowUpRight, Building2 } from 'lucide-react';
import { expect, fn, within } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { Card, CardFooter, CardHeader } from '../Card/Card';
import { EmptyState } from '../EmptyState/EmptyState';
import { SignalBadge } from '../SignalBadge/SignalBadge';
import { StatusLabel, type CompanyStatus } from '../StatusLabel/StatusLabel';
import { SearchInput } from '../SearchInput/SearchInput';
import { RecordTable, type RecordTableColumn } from './RecordTable';

interface Company {
  id: string;
  name: string;
  site: string;
  industry: string;
  country: string;
  status: CompanyStatus;
  signal?: string;
  activity: string;
  nextStep?: string;
  due?: string;
  late?: boolean;
}

const companies: Company[] = [
  {
    id: 'nova',
    name: 'Nova Logística',
    site: 'novalogistica.mx',
    industry: 'Logística',
    country: 'MX',
    status: 'in-progress',
    activity: 'Hace 1 día',
    nextStep: 'Enviar propuesta',
    due: 'Vencido ayer',
    late: true,
  },
  {
    id: 'vertice',
    name: 'Clínica Vértice',
    site: 'clinicavertice.com',
    industry: 'Salud',
    country: 'MX',
    status: 'in-progress',
    activity: 'Hace 3 días',
    nextStep: 'Seguimiento por WhatsApp',
    due: 'Vencido hace 3 días',
    late: true,
  },
  {
    id: 'pago',
    name: 'Pago Claro',
    site: 'pagoclaro.mx',
    industry: 'Fintech',
    country: 'MX',
    status: 'in-progress',
    signal: 'Levantó ronda',
    activity: 'Hoy',
    nextStep: 'Llamada de diagnóstico',
    due: 'Hoy · 11:30',
  },
  {
    id: 'terra',
    name: 'Terra Agro',
    site: 'terraagro.co',
    industry: 'Agro',
    country: 'CO',
    status: 'no-contact',
    activity: 'Hace 5 días',
    nextStep: 'Buscar contacto',
    due: 'Hoy',
  },
  {
    id: 'aula',
    name: 'Aula Norte',
    site: 'aulanorte.cl',
    industry: 'Educación',
    country: 'CL',
    status: 'in-progress',
    activity: 'Hoy',
    nextStep: 'Esperar respuesta a cotización',
    due: 'Mié 20',
  },
  {
    id: 'orbe',
    name: 'Orbe Salud',
    site: 'orbesalud.es',
    industry: 'Salud',
    country: 'ES',
    status: 'contacted',
    activity: 'Hace 2 semanas',
    nextStep: 'Preparar diagnóstico',
    due: 'Lun 18',
  },
  { id: 'brisa', name: 'Brisa Pagos', site: 'brisapagos.mx', industry: 'Fintech', country: 'MX', status: 'client', activity: 'Hace 1 mes' },
  {
    id: 'kora',
    name: 'Kora Retail',
    site: 'koraretail.mx',
    industry: 'Retail',
    country: 'MX',
    status: 'discarded',
    activity: 'Hace 2 meses',
  },
];

const columns: RecordTableColumn<Company>[] = [
  {
    id: 'empresa',
    header: 'Empresa',
    rowHeader: true,
    cell: (c) => (
      <span className="flex items-center gap-3">
        <Avatar name={c.name} decorative />
        <span>
          <span className="block">{c.name}</span>
          <span className="block text-caption text-text-muted">{c.site}</span>
        </span>
      </span>
    ),
  },
  {
    id: 'industria',
    header: 'Industria',
    cell: (c) => (
      <>
        {c.industry}
        <span className="block text-caption text-text-muted">{c.country}</span>
      </>
    ),
  },
  { id: 'estado', header: 'Estado', cell: (c) => <StatusLabel status={c.status} /> },
  {
    id: 'senal',
    header: 'Señal',
    cell: (c) => (c.signal ? <SignalBadge>{c.signal}</SignalBadge> : <span className="text-text-muted">—</span>),
  },
  { id: 'actividad', header: 'Última actividad', cell: (c) => <span className="text-text-muted">{c.activity}</span> },
  {
    id: 'paso',
    header: 'Próximo paso',
    cell: (c) =>
      c.nextStep ? (
        <>
          {c.nextStep}
          <span className={c.late ? 'block text-caption text-danger' : 'block text-caption text-text-muted'}>{c.due}</span>
        </>
      ) : (
        <span className="text-text-muted">Sin próximo paso</span>
      ),
  },
];

const meta = {
  title: 'Compuestos/RecordTable',
  component: RecordTable<Company>,
  args: {
    caption: 'Empresas',
    columns,
    rows: companies,
    getRowId: (c: Company) => c.id,
    getRowLabel: (c: Company) => c.name,
  },
  argTypes: { columns: { control: false }, rows: { control: false }, rowAction: { control: false }, empty: { control: false } },
  decorators: [(Story) => <Card as="div">{Story()}</Card>],
} satisfies Meta<typeof RecordTable<Company>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const table = canvas.getByRole('table', { name: 'Empresas' });
    await expect(within(table).getAllByRole('row')).toHaveLength(companies.length + 1);
    await expect(within(table).getByRole('rowheader', { name: /Nova Logística/ })).toBeInTheDocument();
    await expect(within(table).getByRole('columnheader', { name: 'Próximo paso' })).toBeInTheDocument();
  },
};

export const Selectable: Story = {
  args: { selectable: true, onSelectionChange: fn() },
  play: async ({ canvas, userEvent, args }) => {
    const all = canvas.getByRole('checkbox', { name: 'Seleccionar todas' });
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Seleccionar Pago Claro' }));
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(['pago']);
    await expect(all).toHaveProperty('indeterminate', true);
    await userEvent.click(all);
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith(['pago', ...companies.map((c) => c.id).filter((id) => id !== 'pago')]);
    await expect(all).toBeChecked();
    await userEvent.click(all);
    await expect(args.onSelectionChange).toHaveBeenLastCalledWith([]);
    await expect(canvas.getByRole('checkbox', { name: 'Seleccionar Pago Claro' })).not.toBeChecked();
  },
};

const onOpen = fn();

export const RowAction: Story = {
  args: { rowAction: { icon: ArrowUpRight, label: (c: Company) => `Abrir ${c.name}`, onAction: onOpen } },
  play: async ({ canvas, userEvent }) => {
    onOpen.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Abrir Terra Agro' }));
    await expect(onOpen).toHaveBeenCalledWith(companies[3]);
  },
};

export const Keyboard: Story = {
  args: { selectable: true, rowAction: { icon: ArrowUpRight, label: (c: Company) => `Abrir ${c.name}`, onAction: onOpen } },
  play: async ({ canvas, userEvent }) => {
    onOpen.mockClear();
    await userEvent.tab();
    await expect(canvas.getByRole('region', { name: 'Empresas' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('checkbox', { name: 'Seleccionar todas' })).toHaveFocus();
    await userEvent.tab();
    const first = canvas.getByRole('checkbox', { name: 'Seleccionar Nova Logística' });
    await expect(first).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(first).toBeChecked();
    await userEvent.tab();
    const open = canvas.getByRole('button', { name: 'Abrir Nova Logística' });
    await expect(open).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(onOpen).toHaveBeenCalledWith(companies[0]);
  },
};

export const Empty: Story = {
  args: { rows: [], selectable: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No hay registros que mostrar.')).toBeVisible();
    await expect(canvas.getByRole('checkbox', { name: 'Seleccionar todas' })).toBeDisabled();
  },
};

export const EmptyWithEmptyState: Story = {
  args: {
    rows: [],
    empty: <EmptyState size="compact" icon={Building2} title="Ninguna empresa coincide" description="Prueba con otro filtro." />,
  },
};

export const SingleRow: Story = { args: { rows: [companies[2]!] } };

function FilteredTable() {
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const rows = companies.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <CardHeader variant="title" title="Empresas" meta={`${companies.length} empresas`} />
      <div className="max-w-column px-card-inset-default pb-3">
        <SearchInput label="Buscar empresa" hideLabel placeholder="Buscar empresa" value={query} onValueChange={setQuery} />
      </div>
      <RecordTable
        caption="Empresas"
        columns={columns}
        rows={rows}
        getRowId={(c) => c.id}
        getRowLabel={(c) => c.name}
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
      />
      <CardFooter>
        <span>
          Mostrando {rows.length} de {companies.length} · {selected.length} seleccionadas
        </span>
      </CardFooter>
    </>
  );
}

export const ControlledWithFilter: Story = {
  render: () => <FilteredTable />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Seleccionar Kora Retail' }));
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Buscar empresa' }), 'Claro');
    const all = canvas.getByRole('checkbox', { name: 'Seleccionar todas' });
    // Kora quedó seleccionada pero oculta: "todas" se refiere a las visibles.
    await expect(all).not.toBeChecked();
    await userEvent.click(all);
    await expect(canvas.getByText(/2 seleccionadas/)).toBeVisible();
    await userEvent.click(all);
    await expect(canvas.getByText(/1 seleccionadas/)).toBeVisible();
  },
};
