import type { HTMLAttributes } from 'react';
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
export declare function progressPercent(value: number, max: number): number;
/**
 * Barra de avance con relleno `accent`. Es el único accent del widget donde aparece.
 *
 * @example
 * <ProgressBar label="Tareas de hoy" value={1} max={6} valueText="1 de 6 hechas" />
 */
export declare function ProgressBar({ value, max, label, valueText, className, ...rest }: ProgressBarProps): import('react').JSX.Element;
