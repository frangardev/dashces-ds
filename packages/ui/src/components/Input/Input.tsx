import type { InputHTMLAttributes, Ref } from 'react';
import type { LucideIcon } from 'lucide-react';
import { FieldShell, fieldBox, fieldControl, fieldIcon, type FieldBaseProps } from '../../internal/FieldShell';
import { cx } from '../../utils/cx';

export interface InputProps extends FieldBaseProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /**
   * Tipo nativo. Para búsquedas usa `SearchInput`.
   * @default 'text'
   */
  type?: 'text' | 'email' | 'tel' | 'url' | 'number' | 'password' | 'date' | 'time';
  /** Ícono decorativo de `lucide-react` al inicio del campo. */
  icon?: LucideIcon;
  /** Clases del contenedor externo (etiqueta + campo + ayuda). */
  className?: string;
  /** Referencia al `<input>`. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * Campo de texto de una línea con etiqueta, ayuda y error.
 *
 * @example
 * <Input label="Empresa" placeholder="Nova Logística" />
 * <Input label="Correo" type="email" error="Escribe un correo válido" />
 */
export function Input({ label, hideLabel, hint, error, icon: Icon, className, id, type = 'text', ref, ...rest }: InputProps) {
  return (
    <FieldShell id={id} label={label} hideLabel={hideLabel} hint={hint} error={error} className={className}>
      {({ id: fieldId, describedBy, invalid }) => (
        <div className={fieldBox(invalid, false, rest.disabled)}>
          {Icon && <Icon aria-hidden="true" className={fieldIcon} />}
          <input
            ref={ref}
            id={fieldId}
            type={type}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cx(fieldControl, 'text-field-text')}
            {...rest}
          />
        </div>
      )}
    </FieldShell>
  );
}
