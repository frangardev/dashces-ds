// Composiciones de ejemplo armadas SOLO con componentes de @dashces/ui.
// No hay estilos propios salvo la rejilla entre tarjetas y espacios con tokens:
// si algo no se puede lograr así, falta un componente o un token.
import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, ClipboardList, FileText, MessageCircle, Phone, Plus, Search, type LucideIcon } from 'lucide-react';
import {
  Avatar,
  Button,
  Card,
  CardFooter,
  CardHeader,
  ChartLegend,
  FilterTabs,
  FunnelChart,
  HeroPanel,
  IconButton,
  PieChart,
  ProgressBar,
  RecordTable,
  SearchInput,
  SignalBadge,
  StatusLabel,
  TaskGroup,
  TaskRow,
  getFunnelSteps,
  getLargestDrop,
  type CompanyStatus,
  type RecordTableColumn,
  type TaskStatus,
} from '../../../../packages/ui/src';

// ---------- periodos (referencias/direccion-visual.html) ----------
export type Period = 'mes' | 'tri' | 'ano';
export const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: 'mes', label: 'Este mes' },
  { value: 'tri', label: '3 meses' },
  { value: 'ano', label: 'Este año' },
];
const DATA: Record<Period, { funnel: number[]; leads: number[]; won: number[] }> = {
  mes: { funnel: [14, 10, 8, 4, 3, 2, 1], leads: [4, 3, 2, 1, 0, 0], won: [0, 0, 1, 0, 0, 0] },
  tri: { funnel: [40, 28, 22, 9, 7, 5, 3], leads: [11, 7, 5, 3, 1, 1], won: [1, 0, 2, 0, 0, 0] },
  ano: { funnel: [130, 92, 74, 33, 26, 19, 11], leads: [38, 22, 17, 9, 4, 2], won: [3, 1, 6, 1, 0, 0] },
};
const STAGES = ['Identificadas', 'Con contacto', 'Contactado', 'Conversación', 'Diagnóstico', 'Propuesta', 'Ganada'];
const SOURCES = ['Contacto directo', 'Contenido en LinkedIn', 'Referido', 'Alianza', 'Plataforma', 'Sitio web'];
const pct = new Intl.NumberFormat('es-MX', { style: 'percent', maximumFractionDigits: 1 });
const fmt1 = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1 });

// ---------- tarjeta con embudo ----------
export function FunnelCard({ period, className }: { period: Period; className?: string }) {
  const stages = DATA[period].funnel.map((value, i) => ({ label: STAGES[i]!, value }));
  const steps = getFunnelSteps(stages);
  const k = getLargestDrop(stages);
  const first = stages[0]!.value;
  const won = stages.at(-1)!.value;
  return (
    <Card className={className}>
      <CardHeader
        title="Embudo de ventas"
        value={pct.format(won / first)}
        subtitle={`de las empresas identificadas terminan en venta · ${won} de ${first}`}
        actions={<span className="text-label text-text-muted">% = pasan desde la etapa anterior</span>}
      />
      <FunnelChart label="Embudo de ventas por etapa" stages={stages} />
      {k !== null && (
        <CardFooter>
          <p>
            La mayor caída está en <strong className="text-text">{steps[k]!.label}</strong>: solo {steps[k]!.value} de {steps[k - 1]!.value}{' '}
            avanzan ({Math.round(steps[k]!.rate! * 100)}%).
          </p>
          <Button variant="ghost" size="sm" icon={ArrowRight} iconPosition="end">
            Ver {steps[k]!.drop} detenidas en {steps[k - 1]!.label}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}

// ---------- tarjeta con pastel ----------
export function LeadsCard({ period, className }: { period: Period; className?: string }) {
  const { leads, won } = DATA[period];
  const total = leads.reduce((a, b) => a + b, 0);
  const rates = leads.map((v, i) => (v ? Math.round((won[i]! / v) * 100) : null));
  const best = rates.reduce<number>((b, r, i) => ((r ?? -1) > (rates[b] ?? -1) ? i : b), 0);
  const top = leads.indexOf(Math.max(...leads));
  const times = rates[top] ? fmt1.format(rates[best]! / rates[top]!) : null;
  return (
    <Card className={className}>
      <CardHeader title="Leads por fuente" value={String(total)} subtitle="leads nuevos" />
      <PieChart
        label="Leads por fuente"
        dataTable={false}
        data={SOURCES.map((label, i) => ({ label, value: leads[i]! }))}
        legend={
          <ChartLegend
            caption="Leads y tasa de cierre por fuente"
            labelHeader="Fuente"
            valueHeaders={['Leads', 'Cierre']}
            items={SOURCES.map((label, i) => ({
              label,
              values: [String(leads[i]), rates[i] === null ? '—' : `${rates[i]}%`],
            }))}
            highlight={{ row: best, column: 1 }}
          />
        }
      />
      <CardFooter>
        <p>
          <strong className="text-text">{SOURCES[best]}</strong>{' '}
          {best === top
            ? 'trae más leads y también cierra mejor.'
            : `cierra ${rates[best]}% de sus leads${times ? `, ${times} veces más que ${SOURCES[top]!.toLowerCase()}` : ''}.`}
        </p>
      </CardFooter>
    </Card>
  );
}

// ---------- tabla con filtros ----------
interface Company {
  id: string;
  name: string;
  web: string;
  industry: string;
  country: string;
  status: CompanyStatus;
  signal?: string;
  activity: string;
  step?: string;
  due?: string;
  late?: boolean;
}
const COMPANIES: Company[] = [
  {
    id: 'nova',
    name: 'Nova Logística',
    web: 'novalogistica.mx',
    industry: 'Logística',
    country: 'MX',
    status: 'in-progress',
    activity: 'Hace 1 día',
    step: 'Enviar propuesta',
    due: 'Vencido ayer',
    late: true,
  },
  {
    id: 'vertice',
    name: 'Clínica Vértice',
    web: 'clinicavertice.com',
    industry: 'Salud',
    country: 'MX',
    status: 'in-progress',
    activity: 'Hace 3 días',
    step: 'Seguimiento por WhatsApp',
    due: 'Vencido hace 3 días',
    late: true,
  },
  {
    id: 'pago',
    name: 'Pago Claro',
    web: 'pagoclaro.mx',
    industry: 'Fintech',
    country: 'MX',
    status: 'in-progress',
    signal: 'Levantó ronda',
    activity: 'Hoy',
    step: 'Llamada de diagnóstico',
    due: 'Hoy · 11:30',
  },
  {
    id: 'terra',
    name: 'Terra Agro',
    web: 'terraagro.co',
    industry: 'Agro',
    country: 'CO',
    status: 'no-contact',
    signal: 'Busca diseñador',
    activity: 'Hace 5 días',
    step: 'Buscar contacto',
    due: 'Hoy',
  },
  {
    id: 'aula',
    name: 'Aula Norte',
    web: 'aulanorte.cl',
    industry: 'Educación',
    country: 'CL',
    status: 'in-progress',
    activity: 'Hoy',
    step: 'Esperar respuesta a cotización',
    due: 'Mié 20',
  },
  {
    id: 'orbe',
    name: 'Orbe Salud',
    web: 'orbesalud.es',
    industry: 'Salud',
    country: 'ES',
    status: 'contacted',
    activity: 'Hace 2 semanas',
    step: 'Preparar diagnóstico',
    due: 'Lun 18',
  },
  { id: 'brisa', name: 'Brisa Pagos', web: 'brisapagos.mx', industry: 'Fintech', country: 'MX', status: 'client', activity: 'Hace 1 mes' },
  {
    id: 'kora',
    name: 'Kora Retail',
    web: 'koraretail.mx',
    industry: 'Retail',
    country: 'MX',
    status: 'discarded',
    activity: 'Hace 2 meses',
  },
];
type Tab = 'all' | CompanyStatus;
const TOTALS: Record<Tab, number> = { all: 40, 'no-contact': 12, contacted: 6, 'in-progress': 15, client: 4, discarded: 3 };
const TABS: { value: Tab; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'no-contact', label: 'Sin contacto' },
  { value: 'contacted', label: 'Con contacto' },
  { value: 'in-progress', label: 'En proceso' },
  { value: 'client', label: 'Clientes' },
  { value: 'discarded', label: 'Descartadas' },
];

const columns: RecordTableColumn<Company>[] = [
  {
    id: 'empresa',
    header: 'Empresa',
    rowHeader: true,
    cell: (c) => (
      <span className="flex items-center gap-3">
        <Avatar name={c.name} decorative />
        <span className="flex min-w-0 flex-col">
          <span className="text-body-strong">{c.name}</span>
          <span className="text-caption text-text-muted">{c.web}</span>
        </span>
      </span>
    ),
  },
  {
    id: 'industria',
    header: 'Industria',
    cell: (c) => (
      <span className="flex flex-col">
        {c.industry}
        <span className="text-caption text-text-muted">{c.country}</span>
      </span>
    ),
  },
  { id: 'estado', header: 'Estado', cell: (c) => <StatusLabel status={c.status} /> },
  {
    id: 'senal',
    header: 'Señal',
    cell: (c) => (c.signal ? <SignalBadge>{c.signal}</SignalBadge> : <span className="text-text-muted">—</span>),
  },
  { id: 'actividad', header: 'Última actividad', cell: (c) => <span className="whitespace-nowrap text-text-muted">{c.activity}</span> },
  {
    id: 'paso',
    header: 'Próximo paso',
    cell: (c) =>
      c.step ? (
        <span className="flex flex-col">
          {c.step}
          <span className={c.late ? 'text-caption text-danger' : 'text-caption text-text-muted'}>{c.due}</span>
        </span>
      ) : (
        <span className="text-text-muted">{c.status === 'discarded' ? '—' : 'Sin próximo paso'}</span>
      ),
  },
];

export function CompaniesCard({ className }: { className?: string }) {
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');
  const rows = useMemo(
    () => COMPANIES.filter((c) => (tab === 'all' || c.status === tab) && c.name.toLowerCase().includes(query.trim().toLowerCase())),
    [tab, query],
  );
  return (
    <Card className={className}>
      <CardHeader
        variant="title"
        title="Empresas"
        meta={`${TOTALS.all} empresas`}
        actions={
          <>
            <SearchInput label="Buscar empresa" hideLabel placeholder="Buscar empresa" value={query} onValueChange={setQuery} />
            <Button icon={Plus}>Agregar empresa</Button>
          </>
        }
      />
      <FilterTabs
        aria-label="Filtrar por estado"
        className="px-card-inset-default pb-3"
        tabs={TABS.map((t) => ({ ...t, count: TOTALS[t.value] }))}
        value={tab}
        onValueChange={setTab}
      />
      <RecordTable
        caption="Lista de empresas"
        columns={columns}
        rows={rows}
        getRowId={(c) => c.id}
        getRowLabel={(c) => c.name}
        selectable
        rowAction={{ icon: ArrowUpRight, label: (c) => `Abrir ${c.name}`, onAction: () => {} }}
        empty="Ninguna empresa coincide con este filtro."
      />
      <CardFooter>
        <span>
          Mostrando {rows.length} de {TOTALS[tab]}
        </span>
      </CardFooter>
    </Card>
  );
}

// ---------- widget de próximos pasos (referencias/widget-proximos-pasos.jpg) ----------
interface Task {
  id: string;
  title: string;
  meta: string;
  due: string;
  emphasis?: boolean;
  status: TaskStatus;
  icon: LucideIcon;
  actionLabel: string;
  group: 'overdue' | 'today' | 'monday';
}
const TASKS: Task[] = [
  {
    id: '1',
    title: 'Enviar propuesta a Nova Logística',
    meta: 'Propuesta · $120,000',
    due: 'Ayer',
    status: 'overdue',
    icon: FileText,
    actionLabel: 'Abrir propuesta de Nova Logística',
    group: 'overdue',
  },
  {
    id: '2',
    title: 'Dar seguimiento a Andrea Ruiz',
    meta: 'WhatsApp · Clínica Vértice',
    due: 'Hace 3 días',
    status: 'overdue',
    icon: MessageCircle,
    actionLabel: 'Escribir a Andrea Ruiz',
    group: 'overdue',
  },
  {
    id: '3',
    title: 'Llamada de diagnóstico',
    meta: 'Llamada · Pago Claro',
    due: '11:30',
    emphasis: true,
    status: 'pending',
    icon: Phone,
    actionLabel: 'Llamar a Pago Claro',
    group: 'today',
  },
  {
    id: '4',
    title: 'Buscar contacto en Terra Agro',
    meta: 'Investigación · Empresa sin contacto',
    due: 'Hoy',
    emphasis: true,
    status: 'pending',
    icon: Search,
    actionLabel: 'Buscar en Terra Agro',
    group: 'today',
  },
  {
    id: '5',
    title: 'Enviar cotización a Aula Norte',
    meta: 'Propuesta · $85,000',
    due: 'Hoy',
    status: 'done',
    icon: FileText,
    actionLabel: 'Abrir cotización de Aula Norte',
    group: 'today',
  },
  {
    id: '6',
    title: 'Preparar diagnóstico',
    meta: 'Auditoría · Orbe Salud',
    due: 'Lun 18',
    status: 'pending',
    icon: ClipboardList,
    actionLabel: 'Abrir diagnóstico de Orbe Salud',
    group: 'monday',
  },
];

export function NextStepsCard({ className }: { className?: string }) {
  const [tasks, setTasks] = useState(TASKS);
  const done = tasks.filter((t) => t.status === 'done').length;
  const open = (g: Task['group']) => tasks.filter((t) => t.group === g && t.status !== 'done').length;
  const pendingToday = open('today') + open('overdue');
  const overdue = open('overdue');
  const toggle = (id: string, isDone: boolean) =>
    setTasks((list) =>
      list.map((t) => (t.id === id ? { ...t, status: isDone ? 'done' : t.group === 'overdue' ? 'overdue' : 'pending' } : t)),
    );
  const rows = (group: Task['group']) =>
    tasks
      .filter((t) => t.group === group)
      .map((t) => (
        <TaskRow
          key={t.id}
          title={t.title}
          meta={t.meta}
          due={t.due}
          dueEmphasis={t.emphasis}
          status={t.status}
          onDoneChange={(d) => toggle(t.id, d)}
          action={{ icon: t.icon, label: t.actionLabel }}
        />
      ));
  return (
    <Card inset="compact" aria-label="Próximos pasos" className={className}>
      <HeroPanel
        label="Próximos pasos · Viernes 15"
        headline={`Hoy tienes ${pendingToday} pendientes.`}
        secondary={overdue === 0 ? undefined : overdue === 1 ? '1 ya venció.' : `${overdue} ya vencieron.`}
        action={<IconButton icon={Plus} label="Agregar tarea" variant="primary" size="lg" />}
      >
        <ProgressBar label="Tareas de hoy" value={done} max={tasks.length} valueText={`${done} de ${tasks.length} hechas`} />
      </HeroPanel>
      <div className="pt-2">
        <TaskGroup label="Vencidas" tone="overdue">
          {rows('overdue')}
        </TaskGroup>
        <TaskGroup label="Hoy" tone="today">
          {rows('today')}
        </TaskGroup>
        <TaskGroup label="Lunes 18" tone="upcoming">
          {rows('monday')}
        </TaskGroup>
      </div>
      <CardFooter className="mt-2">
        <span>6 de 9 esta semana</span>
        <Button variant="ghost" size="sm" icon={ArrowRight} iconPosition="end">
          Ver todas
        </Button>
      </CardFooter>
    </Card>
  );
}
