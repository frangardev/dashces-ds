import { type Ref, type SelectHTMLAttributes } from 'react';
import { type FieldBaseProps } from '../../internal/FieldShell';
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
/**
 * Lista desplegable nativa para elegir una opción entre muchas (etapa de venta, responsable).
 * Usa el `<select>` del navegador: teclado y lectores de pantalla funcionan sin trabajo extra.
 *
 * @example
 * <Select label="Etapa" placeholder="Elige una etapa" options={[{ value: 'propuesta', label: 'Propuesta' }]} />
 */
export declare function Select({
  label,
  hideLabel,
  hint,
  error,
  className,
  id,
  options,
  placeholder,
  onChange,
  ref,
  ...rest
}: SelectProps): import('react').JSX.Element;
