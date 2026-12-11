import { useRef, useState, type ChangeEvent, type InputHTMLAttributes, type KeyboardEvent, type Ref } from 'react';
import { Search, X } from 'lucide-react';
import { FieldShell, fieldBox, fieldControl, fieldIcon, type FieldBaseProps } from '../../internal/FieldShell';
import { cx } from '../../utils/cx';
import { focusRing } from '../../utils/styles';

export interface SearchInputProps
  extends
    Omit<FieldBaseProps, 'label'>,
    Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'onChange' | 'size'> {
  /**
   * Nombre accesible.
   * @default 'Buscar'
   */
  label?: string;
  /**
   * Oculta la etiqueta visualmente. En un buscador el ícono y el placeholder ya dan el contexto.
   * @default true
   */
  hideLabel?: boolean;
  /** Valor controlado. */
  value?: string;
  /** Valor inicial si no es controlado. */
  defaultValue?: string;
  /** Se llama con el texto nuevo cada vez que cambia (al escribir, limpiar o presionar Escape). */
  onValueChange?: (value: string) => void;
  /**
   * Texto del botón para limpiar (nombre accesible).
   * @default 'Limpiar búsqueda'
   */
  clearLabel?: string;
  /** Clases del contenedor externo. */
  className?: string;
  /** Referencia al `<input>`. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * Buscador en forma de pill con lupa y botón para limpiar. Escape también limpia.
 *
 * @example
 * <SearchInput placeholder="Buscar empresa o contacto" onValueChange={setQuery} />
 */
export function SearchInput({
  label = 'Buscar',
  hideLabel = true,
  hint,
  error,
  className,
  id,
  value,
  defaultValue = '',
  onValueChange,
  clearLabel = 'Limpiar búsqueda',
  onKeyDown,
  ref,
  ...rest
}: SearchInputProps) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const inputRef = useRef<HTMLInputElement | null>(null);

  const update = (next: string) => {
    if (!controlled) setInner(next);
    onValueChange?.(next);
  };
  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.key === 'Escape' && current !== '') {
      event.preventDefault();
      update('');
    }
  };

  return (
    <FieldShell id={id} label={label} hideLabel={hideLabel} hint={hint} error={error} className={className}>
      {({ id: fieldId, describedBy, invalid }) => (
        <div className={fieldBox(invalid, false, rest.disabled)}>
          <Search aria-hidden="true" className={fieldIcon} />
          <input
            ref={setRefs}
            id={fieldId}
            type="text"
            role="searchbox"
            enterKeyHint="search"
            value={current}
            onChange={(e: ChangeEvent<HTMLInputElement>) => update(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cx(fieldControl, 'text-field-text')}
            {...rest}
          />
          {current !== '' && !rest.disabled && (
            <button
              type="button"
              aria-label={clearLabel}
              title={clearLabel}
              onClick={() => {
                update('');
                inputRef.current?.focus();
              }}
              className={cx(
                'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-field-radius text-field-icon hover:text-field-text',
                focusRing,
              )}
            >
              <X aria-hidden="true" className={fieldIcon} />
            </button>
          )}
        </div>
      )}
    </FieldShell>
  );
}
