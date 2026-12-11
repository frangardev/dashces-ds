import { type ReactNode } from 'react';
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
export declare function FieldShell({
  id,
  label,
  hideLabel,
  hint,
  error,
  className,
  children,
}: FieldShellProps): import('react').JSX.Element;
/** Clases del contenedor visual de un campo. */
export declare const fieldBox: (invalid: boolean, multiline?: boolean, disabled?: boolean) => string;
/** Clases del control nativo dentro del contenedor. El color del texto va aparte: `text-field-text`. */
export declare const fieldControl =
  'min-w-0 flex-1 bg-transparent text-field-typography outline-none placeholder:text-field-placeholder disabled:cursor-not-allowed';
export declare const fieldIcon = 'size-field-icon-size shrink-0 text-field-icon stroke-(length:--ds-field-icon-stroke-width)';
export {};
