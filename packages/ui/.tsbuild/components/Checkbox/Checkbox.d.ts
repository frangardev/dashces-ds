import { type InputHTMLAttributes, type Ref } from 'react';
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'onChange'> {
  /** Texto de la casilla ("Seleccionar Nova Logística"). Es su nombre accesible. Obligatorio. */
  label: string;
  /**
   * Oculta el texto visualmente (queda para lectores de pantalla). Úsalo en celdas de tabla.
   * @default false
   */
  hideLabel?: boolean;
  /** Estado controlado. */
  checked?: boolean;
  /** Estado inicial si no es controlado. */
  defaultChecked?: boolean;
  /**
   * Estado mixto: algunos elementos seleccionados (casilla "seleccionar todo" de una tabla).
   * Se muestra con un guion y lo anuncia como "mixto".
   * @default false
   */
  indeterminate?: boolean;
  /** Se llama con el nuevo estado al marcar o desmarcar. */
  onCheckedChange?: (checked: boolean) => void;
  /** Referencia al `<input>`. */
  ref?: Ref<HTMLInputElement>;
}
/**
 * Casilla cuadrada para seleccionar filas o activar opciones. Para completar tareas usa `TaskCheck`.
 *
 * @example
 * <Checkbox label="Seleccionar Nova Logística" hideLabel onCheckedChange={toggle} />
 */
export declare function Checkbox({
  label,
  hideLabel,
  indeterminate,
  onCheckedChange,
  className,
  ref,
  ...rest
}: CheckboxProps): import('react').JSX.Element;
