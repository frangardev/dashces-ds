import type { CSSProperties, HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';

export interface ProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Avance actual (por ejemplo tareas hechas: 1). Se recorta entre 0 y `max`. */
  value: number;
  /**
   * Total (por ejemplo tareas del día: 6). Debe ser mayor que 0.
   * @default 100
   */
  max?: number;
  /** Nombre accesible de la barra ("Tareas de hoy"). Obligatorio. */
  label: string;
  /**
   * Texto visible a la derecha y anunciado como valor: "1 de 6 hechas".
   * Si se omite, se anuncia el porcentaje y no se muestra texto.
   */
  valueText?: string;
}

/** Porcentaje entre 0 y 100 de `value` sobre `max`. Devuelve 0 si los datos no son válidos. */
export function progressPercent(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0;
  return Math.min(100, Math.max(0, (value / max) * 100));
}

/**
 * Barra de avance con relleno `accent`. Es el único accent del widget donde aparece.
 *
 * @example
 * <ProgressBar label="Tareas de hoy" value={1} max={6} valueText="1 de 6 hechas" />
 */
export function ProgressBar({ value, max = 100, label, valueText, className, ...rest }: ProgressBarProps) {
  const percent = progressPercent(value, max);
  const safeMax = max > 0 && Number.isFinite(max) ? max : 0;
  return (
    <div className={cx('flex items-center gap-progress-bar-gap', className)} {...rest}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.min(safeMax, Math.max(0, Number.isFinite(value) ? value : 0))}
        aria-valuetext={valueText ?? `${Math.round(percent)} %`}
        className="relative h-progress-bar-height min-w-0 flex-1 overflow-hidden rounded-progress-bar-radius"
        style={{ '--ds-progress': `${percent}%` } as CSSProperties}
      >
        <span aria-hidden="true" className="absolute inset-0 bg-progress-bar-track opacity-(--ds-progress-bar-track-opacity)" />
        <span
          aria-hidden="true"
          data-testid="progress-fill"
          className="absolute inset-y-0 left-0 w-(--ds-progress) rounded-progress-bar-radius bg-progress-bar-fill transition-all duration-(--ds-progress-bar-transition-duration) ease-progress-bar-transition-easing"
        />
      </div>
      {valueText && (
        <span aria-hidden="true" className="shrink-0 text-progress-bar-label-typography text-progress-bar-label-text">
          {valueText}
        </span>
      )}
    </div>
  );
}
