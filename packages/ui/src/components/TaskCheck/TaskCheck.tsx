import type { InputHTMLAttributes, Ref } from 'react';
import { Check } from 'lucide-react';
import { cx } from '../../utils/cx';
import { focusRing } from '../../utils/styles';

/** Estado de una tarea. */
export type TaskStatus = 'pending' | 'overdue' | 'done';

export interface TaskCheckProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'onChange' | 'checked' | 'defaultChecked'
> {
  /** Título de la tarea ("Enviar propuesta a Nova Logística"). Forma el nombre accesible. Obligatorio. */
  task: string;
  /**
   * Estado de la tarea: `pending` (pendiente), `overdue` (vencida) o `done` (completada).
   * `done` marca la casilla. `overdue` se anuncia como "vencida".
   * @default 'pending'
   */
  status?: TaskStatus;
  /** Se llama al marcar (`true`: completar) o desmarcar (`false`: reabrir). */
  onDoneChange?: (done: boolean) => void;
  /**
   * Texto que se agrega al nombre accesible de las vencidas.
   * @default 'vencida'
   */
  overdueLabel?: string;
  /** Referencia al `<input>`. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * Check circular para completar una tarea. Controlado: el estado viene de `status`.
 *
 * @example
 * <TaskCheck task="Llamada de diagnóstico" status="pending" onDoneChange={(done) => save(done)} />
 */
export function TaskCheck({ task, status = 'pending', onDoneChange, overdueLabel = 'vencida', className, ref, ...rest }: TaskCheckProps) {
  const done = status === 'done';
  const name = status === 'overdue' ? `Completar: ${task} (${overdueLabel})` : `Completar: ${task}`;
  return (
    <span className={cx('relative inline-flex shrink-0 items-center justify-center', className)}>
      <input
        ref={ref}
        type="checkbox"
        aria-label={name}
        checked={done}
        data-status={status}
        onChange={(e) => onDoneChange?.(e.target.checked)}
        className={cx(
          'peer size-task-check-size shrink-0 cursor-pointer appearance-none rounded-task-check-radius border-solid border-(length:--ds-task-check-border-width) bg-task-check-background',
          'transition-colors duration-(--ds-duration-fast) ease-standard enabled:hover:border-task-check-border-hover',
          'checked:border-task-check-done-background checked:bg-task-check-done-background',
          'disabled:cursor-not-allowed disabled:opacity-(--ds-task-check-disabled-opacity)',
          status === 'overdue' ? 'border-task-check-overdue-border' : 'border-task-check-border',
          focusRing,
        )}
        {...rest}
      />
      <Check
        aria-hidden="true"
        className="pointer-events-none absolute size-task-check-icon-size text-task-check-done-icon opacity-0 stroke-(length:--ds-task-check-icon-stroke-width) peer-checked:opacity-100"
      />
    </span>
  );
}
