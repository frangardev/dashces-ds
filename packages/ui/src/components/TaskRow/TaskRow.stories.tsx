import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight, ClipboardList, FileText, MessageCircle, Phone, Plus, Search, type LucideIcon } from 'lucide-react';
import { expect, fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { Card, CardFooter } from '../Card/Card';
import { HeroPanel } from '../HeroPanel/HeroPanel';
import { IconButton } from '../IconButton/IconButton';
import { ProgressBar } from '../ProgressBar/ProgressBar';
import type { TaskStatus } from '../TaskCheck/TaskCheck';
import { TaskGroup, TaskRow } from './TaskRow';

const meta = {
  title: 'Compuestos/TaskRow',
  component: TaskRow,
  subcomponents: { TaskGroup },
  args: {
    title: 'Llamada de diagnóstico',
    meta: 'Llamada · Pago Claro',
    due: '11:30',
    dueEmphasis: true,
    action: { icon: Phone, label: 'Llamar a Pago Claro' },
    onDoneChange: fn(),
  },
  argTypes: { status: { control: 'inline-radio', options: ['pending', 'overdue', 'done'] }, action: { control: false } },
  decorators: [
    (Story) => (
      <Card as="div" inset="compact" className="max-w-widget">
        {Story()}
      </Card>
    ),
  ],
} satisfies Meta<typeof TaskRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Pending: Story = {
  render: (args) => (
    <TaskGroup label="Hoy" tone="today">
      <TaskRow {...args} />
    </TaskGroup>
  ),
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Completar: Llamada de diagnóstico' }));
    await expect(args.onDoneChange).toHaveBeenCalledWith(true);
  },
};

export const Overdue: Story = {
  args: {
    title: 'Enviar propuesta a Nova Logística',
    meta: 'Propuesta · $120,000',
    due: 'Ayer',
    dueEmphasis: false,
    status: 'overdue',
    action: { icon: FileText, label: 'Abrir propuesta de Nova Logística' },
  },
  render: (args) => (
    <TaskGroup label="Vencidas" tone="overdue">
      <TaskRow {...args} />
    </TaskGroup>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Vencidas' })).toBeInTheDocument();
    await expect(canvas.getByRole('checkbox', { name: 'Completar: Enviar propuesta a Nova Logística (vencida)' })).not.toBeChecked();
  },
};

export const Done: Story = {
  args: {
    title: 'Enviar cotización a Aula Norte',
    meta: 'Propuesta · $85,000',
    due: undefined,
    status: 'done',
    action: { icon: FileText, label: 'Abrir cotización de Aula Norte' },
  },
  render: (args) => (
    <TaskGroup label="Hoy" tone="today">
      <TaskRow {...args} />
    </TaskGroup>
  ),
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByText('Hecha')).toBeVisible();
    const check = canvas.getByRole('checkbox', { name: 'Completar: Enviar cotización a Aula Norte' });
    await expect(check).toBeChecked();
    await userEvent.click(check);
    await expect(args.onDoneChange).toHaveBeenCalledWith(false);
  },
};

export const Upcoming: Story = {
  args: {
    title: 'Preparar diagnóstico',
    meta: 'Auditoría · Orbe Salud',
    due: 'Lun 18',
    dueEmphasis: false,
    action: { icon: ClipboardList, label: 'Abrir diagnóstico de Orbe Salud' },
  },
  render: (args) => (
    <TaskGroup label="Lunes 18" tone="upcoming">
      <TaskRow {...args} />
    </TaskGroup>
  ),
};

const onAction = fn();

export const ActionKeyboard: Story = {
  args: { action: { icon: Phone, label: 'Llamar a Pago Claro', onClick: onAction } },
  render: (args) => (
    <TaskGroup label="Hoy" tone="today">
      <TaskRow {...args} />
    </TaskGroup>
  ),
  play: async ({ canvas, userEvent, args }) => {
    onAction.mockClear();
    await userEvent.tab();
    await expect(canvas.getByRole('checkbox')).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(args.onDoneChange).toHaveBeenCalledWith(true);
    await userEvent.tab();
    const call = canvas.getByRole('button', { name: 'Llamar a Pago Claro' });
    await expect(call).toHaveFocus();
    await expect(call).toHaveStyle({ outlineStyle: 'solid' });
    await userEvent.keyboard('{Enter}');
    await expect(onAction).toHaveBeenCalledOnce();
  },
};

export const LongTexts: Story = {
  args: {
    title: 'Dar seguimiento a la propuesta de rediseño integral del sitio web y la tienda en línea',
    meta: 'WhatsApp · Clínica Vértice de Especialidades Médicas del Norte',
    due: 'Hace 3 días',
    dueEmphasis: false,
    action: { icon: MessageCircle, label: 'Escribir a Clínica Vértice' },
  },
  render: (args) => (
    <TaskGroup label="Vencidas" tone="overdue">
      <TaskRow {...args} />
    </TaskGroup>
  ),
};

export const MinimalRow: Story = {
  args: { meta: undefined, due: undefined, action: undefined, title: 'Revisar notas de la reunión' },
  render: (args) => (
    <TaskGroup label="Hoy" tone="today">
      <TaskRow {...args} />
    </TaskGroup>
  ),
};

// ---------- Widget completo, como referencias/widget-proximos-pasos.jpg ----------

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

const initialTasks: Task[] = [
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

function NextStepsWidgetDemo() {
  const [tasks, setTasks] = useState(initialTasks);
  const done = tasks.filter((t) => t.status === 'done').length;
  const pendingToday =
    tasks.filter((t) => t.group === 'today' && t.status !== 'done').length +
    tasks.filter((t) => t.group === 'overdue' && t.status !== 'done').length;
  const overdue = tasks.filter((t) => t.group === 'overdue' && t.status !== 'done').length;
  const toggle = (id: string, done: boolean) =>
    setTasks((list) =>
      list.map((t) => (t.id === id ? { ...t, status: done ? 'done' : t.group === 'overdue' ? 'overdue' : 'pending' } : t)),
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
          onDoneChange={(done) => toggle(t.id, done)}
          action={{ icon: t.icon, label: t.actionLabel }}
        />
      ));
  return (
    <>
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
    </>
  );
}

export const NextStepsWidget: Story = {
  name: 'Widget de próximos pasos',
  render: () => <NextStepsWidgetDemo />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('Hoy tienes 4 pendientes.')).toBeVisible();
    await expect(canvas.getByText('2 ya vencieron.')).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(6);
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Completar: Llamada de diagnóstico' }));
    await expect(canvas.getByText('Hoy tienes 3 pendientes.')).toBeVisible();
    await expect(canvas.getByRole('progressbar', { name: 'Tareas de hoy' })).toHaveAttribute('aria-valuetext', '2 de 6 hechas');
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Completar: Enviar propuesta a Nova Logística (vencida)' }));
    await expect(canvas.getByText('1 ya venció.')).toBeVisible();
  },
};
