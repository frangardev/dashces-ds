import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { DealCard, KanbanBoard, type KanbanColumn, type KanbanDeal } from './KanbanBoard';

const columns: KanbanColumn[] = [
  { id: 'conversacion', title: 'Conversación' },
  { id: 'diagnostico', title: 'Diagnóstico' },
  { id: 'propuesta', title: 'Propuesta' },
  { id: 'ganada', title: 'Ganada' },
];

const deals: KanbanDeal[] = [
  {
    id: 'd1',
    stageId: 'conversacion',
    title: 'Rediseño de sitio web',
    company: 'Aula Norte',
    amount: 85000,
    nextStep: 'Agendar llamada',
    due: 'Mié 20',
    owner: 'Ana Torres',
  },
  { id: 'd2', stageId: 'conversacion', title: 'Auditoría de marca', company: 'Orbe Salud', amount: 64000, owner: 'Luis Méndez' },
  {
    id: 'd3',
    stageId: 'diagnostico',
    title: 'Plataforma de pagos',
    company: 'Pago Claro',
    amount: 240000,
    nextStep: 'Llamada de diagnóstico',
    due: 'Hoy · 11:30',
    owner: 'Ana Torres',
    signal: 'Levantó ronda',
  },
  {
    id: 'd4',
    stageId: 'propuesta',
    title: 'Portal de clientes',
    company: 'Nova Logística',
    amount: 120000,
    nextStep: 'Enviar propuesta',
    due: 'Ayer',
    overdue: true,
    owner: 'Luis Méndez',
  },
];

const meta = {
  title: 'Compuestos/KanbanBoard',
  component: KanbanBoard,
  subcomponents: { DealCard },
  args: { label: 'Oportunidades por etapa', columns, deals },
  argTypes: { columns: { control: false }, deals: { control: false } },
} satisfies Meta<typeof KanbanBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReadOnly: Story = {
  play: async ({ canvas }) => {
    const propuesta = canvas.getByRole('region', { name: 'Propuesta' });
    await expect(within(propuesta).getByText('1 · $120,000')).toBeVisible();
    await expect(within(propuesta).getByText('Vencido: Ayer')).toBeVisible();
    await expect(within(canvas.getByRole('region', { name: 'Ganada' })).getByText('Sin oportunidades')).toBeVisible();
    // Sin onMoveDeal ni onOpenDeal no hay botones.
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

function MovableBoard({ onMove, onOpen }: { onMove: (id: string, to: string) => void; onOpen: (id: string) => void }) {
  const [list, setList] = useState(deals);
  return (
    <KanbanBoard
      label="Oportunidades por etapa"
      columns={columns}
      deals={list}
      onOpenDeal={onOpen}
      onMoveDeal={(id, to) => {
        onMove(id, to);
        setList((l) => l.map((d) => (d.id === id ? { ...d, stageId: to } : d)));
      }}
    />
  );
}

const onMove = fn();
const onOpen = fn();

export const KeyboardMove: Story = {
  render: () => <MovableBoard onMove={onMove} onOpen={onOpen} />,
  play: async ({ canvas, userEvent }) => {
    onMove.mockClear();
    onOpen.mockClear();
    const card = canvas.getByRole('button', { name: 'Plataforma de pagos' });
    await expect(card).toHaveAccessibleDescription('Alt + flecha izquierda o derecha para cambiar de etapa.');
    card.focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    await expect(onMove).toHaveBeenCalledWith('d3', 'propuesta');
    await expect(canvas.getByRole('status')).toHaveTextContent('Pago Claro pasó a Propuesta.');
    const moved = within(canvas.getByRole('region', { name: 'Propuesta' })).getByRole('button', { name: 'Plataforma de pagos' });
    await waitFor(() => expect(moved).toHaveFocus());
    await expect(moved).toHaveStyle({ outlineStyle: 'none' });
    await userEvent.keyboard('{Enter}');
    await expect(onOpen).toHaveBeenCalledWith('d3');
    // En la última columna, Alt + → no hace nada.
    const won = canvas.getByRole('button', { name: 'Portal de clientes' });
    won.focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}{Alt>}{ArrowRight}{/Alt}');
    await expect(onMove).toHaveBeenLastCalledWith('d4', 'ganada');
    await expect(onMove).toHaveBeenCalledTimes(2);
  },
};

export const OpenWithMouse: Story = {
  render: () => <MovableBoard onMove={onMove} onOpen={onOpen} />,
  play: async ({ canvas, userEvent }) => {
    onOpen.mockClear();
    // El botón del título cubre toda la tarjeta (::after); aquí se pulsa el botón directamente.
    await userEvent.click(canvas.getByRole('button', { name: 'Rediseño de sitio web' }));
    await expect(onOpen).toHaveBeenCalledWith('d1');
  },
};

export const ManyDeals: Story = {
  args: {
    deals: Array.from({ length: 9 }, (_, i) => ({
      id: `m${i}`,
      stageId: columns[i % 3]!.id,
      title: `Oportunidad ${i + 1}`,
      company: ['Terra Agro', 'Brisa Pagos', 'Kora Retail'][i % 3]!,
      amount: 30000 + i * 15000,
    })),
  },
};

export const SingleDealCard: Story = {
  render: () => (
    <div className="max-w-column">
      <DealCard
        title="Portal de clientes con seguimiento de envíos en tiempo real"
        company="Nova Logística"
        amount={120000}
        nextStep="Enviar propuesta"
        due="Ayer"
        overdue
        owner="Luis Méndez"
        signal="Busca proveedor"
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('article')).toBeInTheDocument();
    await expect(canvas.getByText('$120,000')).toBeVisible();
  },
};
