import type { Ref, TextareaHTMLAttributes } from 'react';
import { FieldShell, fieldBox, fieldControl, type FieldBaseProps } from '../../internal/FieldShell';
import { cx } from '../../utils/cx';

export interface TextareaProps extends FieldBaseProps, TextareaHTMLAttributes<HTMLTextAreaElement> {
  /**
   * Filas visibles al inicio. El usuario puede agrandarlo verticalmente.
   * @default 3
   */
  rows?: number;
  /** Clases del contenedor externo. */
  className?: string;
  /** Referencia al `<textarea>`. */
  ref?: Ref<HTMLTextAreaElement>;
}

/**
 * Campo de texto de varias líneas: notas de una llamada, descripción de una oportunidad.
 *
 * @example
 * <Textarea label="Notas de la llamada" hint="Lo que acordaron y siguientes pasos" />
 */
export function Textarea({ label, hideLabel, hint, error, className, id, rows = 3, ref, ...rest }: TextareaProps) {
  return (
    <FieldShell id={id} label={label} hideLabel={hideLabel} hint={hint} error={error} className={className}>
      {({ id: fieldId, describedBy, invalid }) => (
        <div className={fieldBox(invalid, true, rest.disabled)}>
          <textarea
            ref={ref}
            id={fieldId}
            rows={rows}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cx(fieldControl, 'resize-y text-field-text')}
            {...rest}
          />
        </div>
      )}
    </FieldShell>
  );
}
