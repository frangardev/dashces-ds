import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from 'react';
import { LoaderCircle, type LucideIcon } from 'lucide-react';
import { cx } from '../../utils/cx';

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

const base =
  'inline-flex items-center justify-center gap-button-gap max-w-full shrink-0 whitespace-nowrap select-none rounded-button-radius font-base text-button-typography ' +
  'cursor-pointer transition-colors duration-(--ds-button-transition-duration) ease-button-transition-easing ' +
  'focus-visible:outline-solid focus-visible:outline-(length:--ds-border-width-focus) focus-visible:outline-offset-(--ds-border-focus-offset) focus-visible:outline-button-focus-ring ' +
  'disabled:cursor-not-allowed disabled:opacity-(--ds-button-disabled-opacity) aria-busy:cursor-progress';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-button-primary-background text-button-primary-text enabled:hover:bg-button-primary-background-hover',
  secondary: 'bg-button-secondary-background text-button-secondary-text enabled:hover:bg-button-secondary-background-hover',
  ghost:
    'bg-button-ghost-background text-button-ghost-text enabled:hover:bg-button-ghost-background-hover enabled:hover:text-button-ghost-text-hover',
};

const sizes: Record<ButtonSize, string> = {
  md: 'h-button-height-md px-button-padding-x-md',
  sm: 'h-button-height-sm px-button-padding-x-sm',
};

const iconClass = 'size-button-icon-size shrink-0 stroke-(length:--ds-button-icon-stroke-width)';

/**
 * Botón de acción con texto. Tres pesos (primary, secondary, ghost), dos tamaños,
 * ícono opcional y estados disabled y loading. Nunca usa `accent`.
 *
 * @example
 * <Button icon={Plus}>Agregar tarea</Button>
 * <Button variant="ghost" icon={ArrowRight} iconPosition="end">Ver todas</Button>
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'start',
  loading = false,
  fullWidth = false,
  type = 'button',
  className,
  onClick,
  ref,
  ...rest
}: ButtonProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const leading = loading ? (
    <LoaderCircle aria-hidden="true" className={cx(iconClass, 'motion-safe:animate-spin')} data-testid="button-spinner" />
  ) : Icon && iconPosition === 'start' ? (
    <Icon aria-hidden="true" className={iconClass} />
  ) : null;
  const trailing = !loading && Icon && iconPosition === 'end' ? <Icon aria-hidden="true" className={iconClass} /> : null;

  return (
    <button
      ref={ref}
      type={type}
      aria-busy={loading || undefined}
      className={cx(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      onClick={handleClick}
      {...rest}
    >
      {leading}
      <span className="min-w-0 truncate">{children}</span>
      {trailing}
    </button>
  );
}
