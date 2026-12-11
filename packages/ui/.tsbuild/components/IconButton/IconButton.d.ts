import type { ButtonHTMLAttributes, Ref } from 'react';
import { type LucideIcon } from 'lucide-react';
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
/**
 * Botón circular solo con ícono, para acciones compactas: el "+" de un widget,
 * llamar o abrir desde una fila. Siempre lleva `label` como nombre accesible.
 *
 * @example
 * <IconButton icon={Plus} label="Agregar tarea" variant="primary" />
 */
export declare function IconButton({
  icon: Icon,
  label,
  variant,
  size,
  loading,
  showTooltip,
  type,
  className,
  onClick,
  ref,
  ...rest
}: IconButtonProps): import('react').JSX.Element;
