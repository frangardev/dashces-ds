import { createRef } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DealCard, KanbanBoard, formatAmount, kanbanBoardMeta, type KanbanColumn, type KanbanDeal } from './index';

const columns: KanbanColumn[] = [
  { id: 'diagnostico', title: 'Diagnóstico' },
  { id: 'propuesta', title: 'Propuesta' },
  { id: 'ganada', title: 'Ganada' },
];
const deals: KanbanDeal[] = [
  { id: 'd1', stageId: 'diagnostico', title: 'Plataforma de pagos', company: 'Pago Claro', amount: 240000 },
  { id: 'd2', stageId: 'diagnostico', title: 'Sin monto', company: 'Terra Agro' },
  { id: 'd3', stageId: 'propuesta', title: 'Portal de clientes', company: 'Nova Logística', amount: 120000 },
];

/** DataTransfer real del navegador para simular arrastrar y soltar. */
const dataTransfer = () => new DataTransfer();

describe('formatAmount', () => {
  it('formatea pesos para México sin decimales', () => {
    expect(formatAmount(120000)).toBe('$120,000');
    expect(formatAmount(0)).toBe('$0');
    expect(formatAmount(1234.56)).toBe('$1,235');
    expect(formatAmount(5000, 'USD')).toContain('5,000');
  });
});

describe('DealCard', () => {
  it('renderiza con props mínimas sin botón', () => {
    render(<DealCard title="Portal de clientes" company="Nova Logística" />);
    expect(screen.getByRole('article')).toHaveTextContent('Portal de clientesNova Logística');
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByText(/\$/)).toBeNull();
  });

  it('acepta todas las props', async () => {
    const onOpen = vi.fn();
    const ref = createRef<HTMLElement>();
    render(
      <>
        <p id="ayuda">Instrucciones</p>
        <DealCard
          ref={ref}
          title="Portal de clientes"
          company="Nova Logística"
          amount={120000}
          nextStep="Enviar propuesta"
          due="Ayer"
          overdue
          owner="Luis Méndez"
          signal="Busca proveedor"
          onOpen={onOpen}
          openDescribedBy="ayuda"
          className="extra"
        />
      </>,
    );
    expect(ref.current?.className).toContain('extra');
    expect(screen.getByText('$120,000')).toBeInTheDocument();
    expect(screen.getByText('Vencido: Ayer').className).toContain('text-deal-card-due-overdue-text');
    expect(screen.getByText('Busca proveedor')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Luis Méndez' })).toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Portal de clientes' });
    expect(button).toHaveAccessibleDescription('Instrucciones');
    await userEvent.click(button);
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('fecha sin próximo paso y responsable sin monto', () => {
    render(<DealCard title="Auditoría" company="Orbe Salud" due="Lun 18" owner="Ana Torres" />);
    expect(screen.getByText('Lun 18').className).not.toContain('overdue');
    expect(screen.getByRole('img', { name: 'Ana Torres' })).toBeInTheDocument();
  });

  it('próximo paso sin fecha', () => {
    render(<DealCard title="Auditoría" company="Orbe Salud" nextStep="Agendar llamada" />);
    expect(screen.getByText('Agendar llamada')).toBeInTheDocument();
  });
});

describe('KanbanBoard', () => {
  it('renderiza columnas con conteo y suma, y columnas vacías', () => {
    render(<KanbanBoard label="Pipeline" columns={columns} deals={deals} />);
    expect(screen.getByRole('region', { name: 'Pipeline' })).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Diagnóstico' })).getByText('2 · $240,000')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Ganada' })).getByText('0')).toBeInTheDocument();
    expect(screen.getByText('Sin oportunidades')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('meta de columna y textos personalizados', () => {
    render(
      <KanbanBoard
        label="Pipeline"
        columns={columns}
        deals={[]}
        emptyColumnLabel="Nada aquí"
        columnMeta={(c, list) => `${c.title}: ${list.length}`}
      />,
    );
    expect(screen.getAllByText('Nada aquí')).toHaveLength(3);
    expect(screen.getByText('Propuesta: 0')).toBeInTheDocument();
  });

  it('abre una oportunidad', async () => {
    const onOpenDeal = vi.fn();
    render(<KanbanBoard label="Pipeline" columns={columns} deals={deals} onOpenDeal={onOpenDeal} />);
    await userEvent.click(screen.getByRole('button', { name: 'Portal de clientes' }));
    expect(onOpenDeal).toHaveBeenCalledWith('d3');
    expect(screen.getByRole('button', { name: 'Portal de clientes' })).not.toHaveAttribute('aria-describedby');
  });

  it('mueve con Alt + flechas y anuncia; ignora límites y otras teclas', async () => {
    const onMoveDeal = vi.fn();
    render(
      <KanbanBoard
        label="Pipeline"
        columns={columns}
        deals={deals}
        onMoveDeal={onMoveDeal}
        moveAnnouncement={(d, c) => `${d.title} → ${c.title}`}
      />,
    );
    const card = screen.getByRole('button', { name: 'Plataforma de pagos' });
    card.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onMoveDeal).not.toHaveBeenCalled();
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');
    expect(onMoveDeal).not.toHaveBeenCalled();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(onMoveDeal).toHaveBeenCalledWith('d1', 'propuesta');
    expect(screen.getByRole('status')).toHaveTextContent('Plataforma de pagos → Propuesta');
    // Sin onOpenDeal el botón existe para poder moverla, y abrir no hace nada.
    await userEvent.click(card);
    expect(onMoveDeal).toHaveBeenCalledTimes(1);
  });

  it('el foco sigue a la tarjeta cuando el padre la mueve', async () => {
    const { rerender } = render(<KanbanBoard label="Pipeline" columns={columns} deals={deals} onMoveDeal={vi.fn()} />);
    screen.getByRole('button', { name: 'Portal de clientes' }).focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    rerender(
      <KanbanBoard
        label="Pipeline"
        columns={columns}
        deals={deals.map((d) => (d.id === 'd3' ? { ...d, stageId: 'ganada' } : d))}
        onMoveDeal={vi.fn()}
      />,
    );
    const moved = within(screen.getByRole('region', { name: 'Ganada' })).getByRole('button', { name: 'Portal de clientes' });
    expect(moved).toHaveFocus();
  });

  it('arrastrar y soltar mueve a la columna de destino', () => {
    const onMoveDeal = vi.fn();
    render(<KanbanBoard label="Pipeline" columns={columns} deals={deals} onMoveDeal={onMoveDeal} />);
    const item = screen.getByText('Plataforma de pagos').closest('li')!;
    const target = screen.getByRole('region', { name: 'Ganada' });
    const dt = dataTransfer();
    expect(item).toHaveAttribute('draggable', 'true');
    fireEvent.dragStart(item, { dataTransfer: dt });
    expect(item.className).toContain('opacity-(--ds-deal-card-dragging-opacity)');
    fireEvent.dragOver(target, { dataTransfer: dt });
    expect(target).toHaveAttribute('data-over', 'true');
    expect(target.className).toContain('bg-kanban-board-drop-background');
    fireEvent.dragLeave(screen.getByRole('region', { name: 'Propuesta' }));
    expect(target).toHaveAttribute('data-over', 'true');
    fireEvent.dragLeave(target);
    expect(target).not.toHaveAttribute('data-over');
    fireEvent.dragOver(target, { dataTransfer: dt });
    fireEvent.drop(target, { dataTransfer: dt });
    expect(onMoveDeal).toHaveBeenCalledWith('d1', 'ganada');
    expect(target).not.toHaveAttribute('data-over');
  });

  it('soltar en la misma columna o terminar el arrastre no mueve', () => {
    const onMoveDeal = vi.fn();
    render(<KanbanBoard label="Pipeline" columns={columns} deals={deals} onMoveDeal={onMoveDeal} />);
    const item = screen.getByText('Plataforma de pagos').closest('li')!;
    const dt = dataTransfer();
    fireEvent.dragStart(item, { dataTransfer: dt });
    fireEvent.drop(screen.getByRole('region', { name: 'Diagnóstico' }), { dataTransfer: dt });
    fireEvent.dragStart(item, { dataTransfer: dt });
    fireEvent.dragEnd(item);
    expect(item.className).not.toContain('opacity-');
    // Un drop sin datos usa la tarjeta que se arrastra; sin ninguna no hace nada.
    fireEvent.drop(screen.getByRole('region', { name: 'Ganada' }), { dataTransfer: dataTransfer() });
    expect(onMoveDeal).not.toHaveBeenCalled();
  });

  it('solo lectura: sin arrastre', () => {
    const ref = createRef<HTMLDivElement>();
    render(<KanbanBoard ref={ref} label="Pipeline" columns={columns} deals={deals} className="extra" />);
    expect(ref.current?.className).toContain('extra');
    expect(screen.getByText('Plataforma de pagos').closest('li')).not.toHaveAttribute('draggable');
  });

  it('acepta una ref de función', () => {
    let node: HTMLDivElement | null = null;
    render(<KanbanBoard ref={(n) => void (node = n)} label="Pipeline" columns={columns} deals={[]} />);
    expect(node).toBeInstanceOf(HTMLDivElement);
  });

  it('la metadata describe KanbanBoard', () => {
    expect(kanbanBoardMeta.behavior.keyboard.some((k) => k.keys.includes('Alt'))).toBe(true);
  });
});
