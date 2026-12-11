import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight, CalendarX, FileText, Mail, MessageCircle, Phone } from 'lucide-react';
import { expect, within } from 'storybook/test';
import { Timeline, type TimelineItem } from './Timeline';

const items: TimelineItem[] = [
  {
    id: '1',
    icon: Phone,
    title: 'Llamada con Andrea Ruiz',
    description: 'Quiere revisar la propuesta con su socio el lunes.',
    time: 'Hoy · 11:30',
    dateTime: '2026-12-11T11:30',
  },
  {
    id: '2',
    icon: CalendarX,
    title: 'Seguimiento vencido',
    description: 'Enviar propuesta a Nova Logística',
    time: 'Ayer',
    dateTime: '2026-12-10',
    tone: 'danger',
  },
  { id: '3', icon: ArrowRight, title: 'Pasó a Propuesta', description: 'Movida por Ana Torres', time: '8 dic', dateTime: '2026-12-08' },
  {
    id: '4',
    icon: FileText,
    title: 'Propuesta enviada',
    description: 'Rediseño de sitio web · $120,000',
    time: '5 dic',
    dateTime: '2026-12-05',
  },
  { id: '5', icon: Mail, title: 'Correo de presentación', time: '28 nov', dateTime: '2026-11-28' },
];

const meta = {
  title: 'Compuestos/Timeline',
  component: Timeline,
  args: { items, label: 'Actividad de Nova Logística' },
  argTypes: { items: { control: false } },
  decorators: [(Story) => <div className="max-w-widget rounded-card bg-surface p-5">{Story()}</div>],
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Actividad de Nova Logística' });
    const entries = within(list).getAllByRole('listitem');
    await expect(entries).toHaveLength(5);
    await expect(entries[1]).toHaveAttribute('data-tone', 'danger');
    await expect(within(entries[0]!).getByText('Hoy · 11:30')).toHaveAttribute('datetime', '2026-12-11T11:30');
    // La línea une los eventos: no hay línea después del último.
    await expect(canvas.getAllByTestId('timeline-line')).toHaveLength(4);
  },
};

export const SingleEvent: Story = {
  args: {
    items: [
      { id: '1', icon: MessageCircle, title: 'Mensaje por WhatsApp', description: 'Confirmó la llamada de mañana.', time: 'Hace 2 horas' },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByTestId('timeline-line')).toBeNull();
  },
};

export const Empty: Story = {
  args: { items: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Sin actividad registrada.')).toBeVisible();
  },
};

export const LongTexts: Story = {
  args: {
    items: [
      {
        id: '1',
        icon: FileText,
        title: 'Propuesta de rediseño integral del sitio web, la tienda en línea y el sistema de reservas enviada',
        description: 'Incluye tres fases, capacitación del equipo de atención a clientes y seis meses de soporte técnico.',
        time: 'Martes 8 de diciembre · 16:45',
      },
      ...items.slice(0, 2),
    ],
  },
};
