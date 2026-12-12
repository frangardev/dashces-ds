import { useLayoutEffect, useRef, type InputHTMLAttributes, type Ref } from 'react';
import { Check, Minus } from 'lucide-react';
import { cx } from '../../utils/cx';
import { focusRing } from '../../utils/styles';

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
export function Checkbox({ label, hideLabel = false, indeterminate = false, onCheckedChange, className, ref, ...rest }: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  // indeterminate solo existe como propiedad del DOM. Se aplica antes del primer pintado para que
  // la casilla nunca se vea (ni se lea) vacía un instante.
  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);
  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };
  const icon =
    'pointer-events-none absolute size-checkbox-icon-size text-checkbox-checked-icon stroke-(length:--ds-checkbox-icon-stroke-width)';
  return (
    <label
      className={cx(
        'inline-flex cursor-pointer items-center gap-checkbox-label-gap text-checkbox-label-typography text-checkbox-label-text',
        'has-disabled:cursor-not-allowed has-disabled:opacity-(--ds-checkbox-disabled-opacity)',
        className,
      )}
    >
      <span className="relative inline-flex shrink-0 items-center justify-center">
        <input
          ref={setRefs}
          type="checkbox"
          onChange={(e) => onCheckedChange?.(e.target.checked)}
          className={cx(
            'peer size-checkbox-size shrink-0 cursor-pointer appearance-none rounded-checkbox-radius border-solid border-(length:--ds-checkbox-border-width) border-checkbox-border bg-checkbox-background',
            'transition-colors duration-(--ds-duration-fast) ease-standard enabled:hover:border-checkbox-border-hover disabled:cursor-not-allowed',
            'checked:border-checkbox-checked-background checked:bg-checkbox-checked-background indeterminate:border-checkbox-checked-background indeterminate:bg-checkbox-checked-background',
            focusRing,
          )}
          {...rest}
        />
        {indeterminate ? (
          <Minus aria-hidden="true" className={icon} />
        ) : (
          <Check aria-hidden="true" className={cx(icon, 'opacity-0 peer-checked:opacity-100')} />
        )}
      </span>
      <span className={cx(hideLabel && 'sr-only')}>{label}</span>
    </label>
  );
}
