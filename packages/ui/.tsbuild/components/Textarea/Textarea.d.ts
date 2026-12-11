import type { Ref, TextareaHTMLAttributes } from 'react';
import { type FieldBaseProps } from '../../internal/FieldShell';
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
export declare function Textarea({
  label,
  hideLabel,
  hint,
  error,
  className,
  id,
  rows,
  ref,
  ...rest
}: TextareaProps): import('react').JSX.Element;
