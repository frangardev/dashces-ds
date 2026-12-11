import type { InputHTMLAttributes, Ref } from 'react';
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
export declare function TaskCheck({
  task,
  status,
  onDoneChange,
  overdueLabel,
  className,
  ref,
  ...rest
}: TaskCheckProps): import('react').JSX.Element;
