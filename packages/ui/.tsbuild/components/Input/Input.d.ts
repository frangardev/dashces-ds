import type { InputHTMLAttributes, Ref } from 'react';
import type { LucideIcon } from 'lucide-react';
import { type FieldBaseProps } from '../../internal/FieldShell';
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
export declare function Input({
  label,
  hideLabel,
  hint,
  error,
  icon: Icon,
  className,
  id,
  type,
  ref,
  ...rest
}: InputProps): import('react').JSX.Element;
