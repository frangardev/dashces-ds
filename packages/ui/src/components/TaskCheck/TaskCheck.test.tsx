import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskCheck } from './index';

describe('TaskCheck', () => {
  it('pendiente por defecto', () => {
    render(<TaskCheck task="Llamada de diagnóstico" />);
    const check = screen.getByRole('checkbox', { name: 'Completar: Llamada de diagnóstico' });
    expect(check).not.toBeChecked();
    expect(check).toHaveAttribute('data-status', 'pending');
    expect(check.className).toContain('border-task-check-border');
  });

  it('vencida: agrega el texto al nombre y usa el borde de vencida', () => {
    render(<TaskCheck task="Enviar propuesta" status="overdue" overdueLabel="atrasada" />);
    const check = screen.getByRole('checkbox', { name: 'Completar: Enviar propuesta (atrasada)' });
    expect(check.className).toContain('border-task-check-overdue-border');
  });

  it('completada: marcada y al desmarcar llama con false', async () => {
    const onDoneChange = vi.fn();
    render(<TaskCheck task="Enviar cotización" status="done" onDoneChange={onDoneChange} />);
    const check = screen.getByRole('checkbox');
    expect(check).toBeChecked();
    await userEvent.click(check);
    expect(onDoneChange).toHaveBeenCalledWith(false);
  });

  it('al marcar una pendiente llama con true; sin callback no falla', async () => {
    const onDoneChange = vi.fn();
    const { rerender } = render(<TaskCheck task="x" onDoneChange={onDoneChange} />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onDoneChange).toHaveBeenCalledWith(true);
    rerender(<TaskCheck task="x" />);
    await userEvent.click(screen.getByRole('checkbox'));
  });

  it('soporta títulos largos', () => {
    const task = 'Enviar la propuesta revisada con el nuevo alcance a Servicios Integrales del Norte';
    render(<TaskCheck task={task} />);
    expect(screen.getByRole('checkbox', { name: `Completar: ${task}` })).toBeInTheDocument();
  });
});
