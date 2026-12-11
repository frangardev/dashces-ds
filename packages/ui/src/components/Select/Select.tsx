import { useState, type ChangeEvent, type Ref, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { FieldShell, fieldBox, fieldControl, fieldIcon, type FieldBaseProps } from '../../internal/FieldShell';
import { cx } from '../../utils/cx';

/** Una opción del Select. */
export interface SelectOption {
  /** Valor que se envía. */
  value: string;
  /** Texto visible. */
  label: string;
  /** Si no se puede elegir. */
  disabled?: boolean;
}

export interface SelectProps extends FieldBaseProps, Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children' | 'multiple' | 'size'> {
  /** Opciones en el orden en que se muestran. */
  options: SelectOption[];
  /**
   * Texto de la opción vacía inicial ("Elige una etapa"). Si se omite, no hay opción vacía.
   */
  placeholder?: string;
  /** Clases del contenedor externo. */
  className?: string;
  /** Referencia al `<select>`. */
  ref?: Ref<HTMLSelectElement>;
}

const optionClass = 'bg-field-background text-field-text disabled:text-field-placeholder';

/**
 * Lista desplegable nativa para elegir una opción entre muchas (etapa de venta, responsable).
 * Usa el `<select>` del navegador: teclado y lectores de pantalla funcionan sin trabajo extra.
 *
 * @example
 * <Select label="Etapa" placeholder="Elige una etapa" options={[{ value: 'propuesta', label: 'Propuesta' }]} />
 */
export function Select({ label, hideLabel, hint, error, className, id, options, placeholder, onChange, ref, ...rest }: SelectProps) {
  const withPlaceholder = placeholder !== undefined;
  // Sin valor elegido, el texto del placeholder se ve como placeholder.
  const [innerEmpty, setInnerEmpty] = useState(withPlaceholder && (rest.defaultValue === undefined || rest.defaultValue === ''));
  const empty = rest.value !== undefined ? withPlaceholder && rest.value === '' : innerEmpty;
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setInnerEmpty(event.target.value === '');
    onChange?.(event);
  };
  return (
    <FieldShell id={id} label={label} hideLabel={hideLabel} hint={hint} error={error} className={className}>
      {({ id: fieldId, describedBy, invalid }) => (
        <div className={cx(fieldBox(invalid, false, rest.disabled), 'relative')}>
          <select
            ref={ref}
            id={fieldId}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            onChange={handleChange}
            className={cx(fieldControl, 'h-full cursor-pointer appearance-none', empty ? 'text-field-placeholder' : 'text-field-text')}
            {...(withPlaceholder && rest.value === undefined && rest.defaultValue === undefined ? { defaultValue: '' } : {})}
            {...rest}
          >
            {withPlaceholder && (
              <option value="" disabled className={optionClass}>
                {placeholder}
              </option>
            )}
            {options.map((o) => (
              <option key={o.value} value={o.value} disabled={o.disabled} className={optionClass}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className={cx(fieldIcon, 'pointer-events-none')} />
        </div>
      )}
    </FieldShell>
  );
}
