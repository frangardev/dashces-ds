import { type InputHTMLAttributes, type Ref } from 'react';
import { type FieldBaseProps } from '../../internal/FieldShell';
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
export declare function SearchInput({
  label,
  hideLabel,
  hint,
  error,
  className,
  id,
  value,
  defaultValue,
  onValueChange,
  clearLabel,
  onKeyDown,
  ref,
  ...rest
}: SearchInputProps): import('react').JSX.Element;
