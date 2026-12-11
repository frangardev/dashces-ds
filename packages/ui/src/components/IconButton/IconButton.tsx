import type { ButtonHTMLAttributes, MouseEvent, Ref } from 'react';
import { LoaderCircle, type LucideIcon } from 'lucide-react';
import { cx } from '../../utils/cx';
import { focusRing } from '../../utils/styles';

/** Variantes visuales del botón de ícono. */
export type IconButtonVariant = 'primary' | 'secondary' | 'ghost';
/** Tamaños del botón de ícono. */
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  /** Ícono de `lucide-react`. Obligatorio. */
  icon: LucideIcon;
  /**
   * Nombre accesible y tooltip nativo: la acción en infinitivo ("Agregar tarea", "Abrir Nova Logística").
   * Obligatorio porque el botón no tiene texto visible.
   */
  label: string;
  /**
   * Peso visual.
   * - `primary`: acción principal de un widget (el "+" del encabezado). Fondo `surface-inverse`.
   * - `secondary`: acciones de fila (llamar, abrir, ver documento). Fondo `surface-sunken`.
   * - `ghost`: acciones discretas sin fondo (cerrar un Drawer).
   * @default 'secondary'
   */
  variant?: IconButtonVariant;
  /**
   * Diámetro: `sm` = 36 (tablas), `md` = 38 (filas de tareas), `lg` = 44 (encabezados, táctil).
   * @default 'md'
   */
  size?: IconButtonSize;
  /**
   * Reemplaza el ícono por un indicador de carga, marca `aria-busy` e ignora clics.
   * @default false
   */
  loading?: boolean;
  /**
   * Muestra `label` como tooltip nativo (`title`).
   * @default true
   */
  showTooltip?: boolean;
  /**
   * Tipo nativo.
   * @default 'button'
   */
  type?: 'button' | 'submit' | 'reset';
  /** Referencia al elemento `<button>`. */
  ref?: Ref<HTMLButtonElement>;
}

const variants: Record<IconButtonVariant, string> = {
  primary: 'bg-icon-button-primary-background text-icon-button-primary-icon enabled:hover:bg-icon-button-primary-background-hover',
  secondary:
    'bg-icon-button-secondary-background text-icon-button-secondary-icon enabled:hover:bg-icon-button-secondary-background-hover enabled:hover:text-icon-button-secondary-icon-hover',
  ghost:
    'bg-icon-button-ghost-background text-icon-button-ghost-icon enabled:hover:bg-icon-button-ghost-background-hover enabled:hover:text-icon-button-ghost-icon-hover',
};
const sizes: Record<IconButtonSize, string> = {
  sm: 'size-icon-button-size-sm',
  md: 'size-icon-button-size-md',
  lg: 'size-icon-button-size-lg',
};
const iconClass = 'size-icon-button-icon-size shrink-0 stroke-(length:--ds-icon-button-icon-stroke-width)';

/**
 * Botón circular solo con ícono, para acciones compactas: el "+" de un widget,
 * llamar o abrir desde una fila. Siempre lleva `label` como nombre accesible.
 *
 * @example
 * <IconButton icon={Plus} label="Agregar tarea" variant="primary" />
 */
export function IconButton({
  icon: Icon,
  label,
  variant = 'secondary',
  size = 'md',
  loading = false,
  showTooltip = true,
  type = 'button',
  className,
  onClick,
  ref,
  ...rest
}: IconButtonProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={showTooltip ? label : undefined}
      aria-busy={loading || undefined}
      className={cx(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-icon-button-radius transition-colors duration-(--ds-duration-fast) ease-standard',
        'disabled:cursor-not-allowed disabled:opacity-(--ds-icon-button-disabled-opacity) aria-busy:cursor-progress',
        focusRing,
        variants[variant],
        sizes[size],
        className,
      )}
      onClick={handleClick}
      {...rest}
    >
      {loading ? (
        <LoaderCircle aria-hidden="true" className={cx(iconClass, 'motion-safe:animate-spin')} data-testid="icon-button-spinner" />
      ) : (
        <Icon aria-hidden="true" className={iconClass} />
      )}
    </button>
  );
}
