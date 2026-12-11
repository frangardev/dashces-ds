import { createRef, type ReactNode } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Phone } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { TaskGroup, TaskRow, taskRowMeta } from './index';

const inList = (ui: ReactNode) => render(<ul>{ui}</ul>);

describe('TaskRow', () => {
  it('renderiza con props mínimas', () => {
    inList(<TaskRow title="Revisar notas de la reunión" />);
    const item = screen.getByRole('listitem');
    expect(item).toHaveAttribute('data-status', 'pending');
    expect(within(item).getByRole('checkbox', { name: 'Completar: Revisar notas de la reunión' })).not.toBeChecked();
    expect(within(item).queryByRole('button')).toBeNull();
  });

  it('acepta todas las props', async () => {
    const onClick = vi.fn();
    const ref = createRef<HTMLLIElement>();
    inList(
      <TaskRow
        ref={ref}
        title="Llamada de diagnóstico"
        meta="Llamada · Pago Claro"
        due="11:30"
        dueEmphasis
        action={{ icon: Phone, label: 'Llamar a Pago Claro', onClick }}
        className="extra"
      />,
    );
    expect(ref.current?.className).toContain('extra');
    expect(screen.getByText('Llamada · Pago Claro')).toBeInTheDocument();
    expect(screen.getByText('11:30').className).toContain('text-task-row-due-emphasis-text');
    await userEvent.click(screen.getByRole('button', { name: 'Llamar a Pago Claro' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('vencida: se anuncia en el check y la fecha queda en gris', () => {
    inList(<TaskRow title="Enviar propuesta a Nova Logística" due="Ayer" status="overdue" />);
    expect(screen.getByRole('checkbox', { name: 'Completar: Enviar propuesta a Nova Logística (vencida)' })).toBeInTheDocument();
    expect(screen.getByText('Ayer').className).toContain('text-task-row-due-text');
  });

  it('hecha: tacha el título, cambia la fecha por doneLabel y quita el fondo a la acción', () => {
    inList(
      <TaskRow title="Enviar cotización" due="Hoy" dueEmphasis status="done" doneLabel="Lista" action={{ icon: Phone, label: 'Abrir' }} />,
    );
    expect(screen.getByText('Enviar cotización').className).toContain('line-through');
    expect(screen.getByText('Lista').className).toContain('text-task-row-due-text');
    expect(screen.queryByText('Hoy')).toBeNull();
    expect(screen.getByRole('button', { name: 'Abrir' }).className).toContain('bg-icon-button-ghost-background');
  });

  it('hecha sin fecha muestra "Hecha"', () => {
    inList(<TaskRow title="Enviar cotización" status="done" />);
    expect(screen.getByText('Hecha')).toBeInTheDocument();
  });

  it('llama a onDoneChange al completar y al reabrir', async () => {
    const onDoneChange = vi.fn();
    const { rerender } = inList(<TaskRow title="Llamada" onDoneChange={onDoneChange} />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onDoneChange).toHaveBeenLastCalledWith(true);
    rerender(
      <ul>
        <TaskRow title="Llamada" status="done" onDoneChange={onDoneChange} />
      </ul>,
    );
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onDoneChange).toHaveBeenLastCalledWith(false);
  });

  it('textos largos se cortan en una línea', () => {
    inList(<TaskRow title={'Dar seguimiento '.repeat(20)} meta={'WhatsApp · '.repeat(20)} />);
    for (const p of screen.getByRole('listitem').querySelectorAll('p')) expect(p.className).toContain('truncate');
    expect(screen.getByRole('listitem').querySelector('p')).toHaveAttribute('title', 'Dar seguimiento '.repeat(20));
  });
});

describe('TaskGroup', () => {
  it('es una sección nombrada por su etiqueta con una lista', () => {
    render(
      <TaskGroup label="Vencidas" tone="overdue">
        <TaskRow title="Enviar propuesta" status="overdue" />
      </TaskGroup>,
    );
    const group = screen.getByRole('region', { name: 'Vencidas' });
    expect(group).toHaveAttribute('data-tone', 'overdue');
    expect(within(group).getByRole('heading', { level: 3 })).toBeInTheDocument();
    expect(within(group).getAllByRole('listitem')).toHaveLength(1);
  });

  it.each([
    ['overdue', 'bg-task-group-marker-overdue'],
    ['today', 'bg-task-group-marker-today'],
    ['upcoming', 'border-task-group-marker-upcoming'],
  ] as const)('marcador del tono %s', (tone, cls) => {
    const { container } = render(
      <TaskGroup label="Grupo" tone={tone} headingLevel={4}>
        <TaskRow title="Tarea" />
      </TaskGroup>,
    );
    const marker = container.querySelector('h4 > span');
    expect(marker).toHaveAttribute('aria-hidden', 'true');
    expect(marker?.className).toContain(cls);
  });

  it('por defecto es upcoming y acepta muchas filas', () => {
    render(
      <TaskGroup label="Lunes 18">
        {Array.from({ length: 30 }, (_, i) => (
          <TaskRow key={i} title={`Tarea ${i + 1}`} />
        ))}
      </TaskGroup>,
    );
    expect(screen.getByRole('region')).toHaveAttribute('data-tone', 'upcoming');
    expect(screen.getAllByRole('listitem')).toHaveLength(30);
  });

  it('la metadata dice que el accent no se usa en filas', () => {
    expect(taskRowMeta.colorRules.accent).toMatch(/^Nunca/);
  });
});
