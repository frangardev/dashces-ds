import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { type LucideIcon } from 'lucide-react';
/** Variantes visuales del botón. */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
/** Tamaños del botón. */
export type ButtonSize = 'md' | 'sm';
export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /**
   * Texto del botón: un verbo en infinitivo o imperativo corto ("Guardar", "Agregar tarea").
   * Obligatorio: para un botón solo con ícono usa `IconButton`.
   */
  children: ReactNode;
  /**
   * Peso visual.
   * - `primary`: la acción principal de la vista (fondo `surface-inverse`). Una por vista o por widget.
   * - `secondary`: acciones de apoyo (fondo `surface-sunken`).
   * - `ghost`: acciones terciarias o dentro de filas y pies de tarjeta (sin fondo).
   * @default 'primary'
   */
  variant?: ButtonVariant;
  /**
   * Altura del control. `md` = 44 (objetivo táctil), `sm` = 36 para barras densas.
   * @default 'md'
   */
  size?: ButtonSize;
  /** Ícono de `lucide-react` que acompaña al texto. Es decorativo: el nombre accesible sale del texto. */
  icon?: LucideIcon;
  /**
   * Lado del ícono respecto al texto. Usa `end` para flechas de "Ver todas →".
   * @default 'start'
   */
  iconPosition?: 'start' | 'end';
  /**
   * Muestra un indicador de carga, marca el botón como ocupado (`aria-busy`) e ignora los clics.
   * El botón sigue siendo enfocable.
   * @default false
   */
  loading?: boolean;
  /**
   * Ocupa todo el ancho del contenedor.
   * @default false
   */
  fullWidth?: boolean;
  /**
   * Tipo nativo. Por defecto `button` para no enviar formularios por accidente.
   * @default 'button'
   */
  type?: 'button' | 'submit' | 'reset';
  /** Referencia al elemento `<button>`. */
  ref?: Ref<HTMLButtonElement>;
}
/**
 * Botón de acción con texto. Tres pesos (primary, secondary, ghost), dos tamaños,
 * ícono opcional y estados disabled y loading. Nunca usa `accent`.
 *
 * @example
 * <Button icon={Plus}>Agregar tarea</Button>
 * <Button variant="ghost" icon={ArrowRight} iconPosition="end">Ver todas</Button>
 */
export declare function Button({
  children,
  variant,
  size,
  icon: Icon,
  iconPosition,
  loading,
  fullWidth,
  type,
  className,
  onClick,
  ref,
  ...rest
}: ButtonProps): import('react').JSX.Element;
