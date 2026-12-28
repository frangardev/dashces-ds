import { useId, type ReactNode } from 'react';
import { cx } from '../utils/cx';

/** Props comunes de los campos (Input, SearchInput, Select, Textarea). */
export interface FieldBaseProps {
  /** Etiqueta visible del campo ("Empresa", "Monto estimado"). Es su nombre accesible. Obligatoria. */
  label: string;
  /**
   * Oculta la etiqueta visualmente (queda para lectores de pantalla). Úsalo solo cuando el contexto ya la dice,
   * como un buscador en la barra de una tabla.
   * @default false
   */
  hideLabel?: boolean;
  /** Texto de ayuda bajo el campo ("Monto sin IVA, en pesos"). */
  hint?: string;
  /** Mensaje de error. Si existe, el campo se marca como inválido y el borde usa `danger`. */
  error?: string;
}

interface FieldShellProps extends FieldBaseProps {
  id?: string;
  className?: string;
  children: (ids: { id: string; describedBy: string | undefined; invalid: boolean }) => ReactNode;
}

/** Envoltorio interno: etiqueta, ayuda, error y conexión de ids. */
export function FieldShell({ id, label, hideLabel = false, hint, error, className, children }: FieldShellProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cx('flex min-w-0 flex-col gap-field-label-gap', className)}>
      <label htmlFor={fieldId} className={cx('text-field-label-typography text-field-label-text', hideLabel && 'sr-only')}>
        {label}
      </label>
      {children({ id: fieldId, describedBy, invalid: Boolean(error) })}
      {hint && (
        <p id={hintId} className="text-field-hint-typography text-field-hint-text">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-field-hint-typography text-field-error-text">
          {error}
        </p>
      )}
    </div>
  );
}

/** Clases del contenedor visual de un campo. */
export const fieldBox = (invalid: boolean, multiline = false, disabled = false) =>
  cx(
    'flex w-full items-center gap-field-gap border-solid border-(length:--ds-field-border-width) bg-field-background px-field-padding-x text-field-text',
    'transition-colors duration-(--ds-duration-fast) ease-standard',
    multiline ? 'items-start rounded-field-radius-multiline py-field-padding-y-multiline' : 'h-field-height rounded-field-radius',
    invalid ? 'border-field-border-error' : 'border-field-border hover:border-field-border-hover focus-within:border-field-border-focus',
    disabled && 'cursor-not-allowed opacity-(--ds-field-disabled-opacity)',
  );

/** Clases del control nativo dentro del contenedor. El color del texto va aparte: `text-field-text`. */
export const fieldControl =
  'min-w-0 flex-1 bg-transparent text-field-typography outline-none placeholder:text-field-placeholder disabled:cursor-not-allowed';

export const fieldIcon = 'size-field-icon-size shrink-0 text-field-icon stroke-(length:--ds-field-icon-stroke-width)';
