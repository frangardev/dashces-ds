import type { HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';

/** Tamaños del avatar. */
export type AvatarSize = 'md' | 'lg';

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Nombre de la persona o empresa ("Andrea Ruiz", "Clínica Vértice"). Se usa para las iniciales y el nombre accesible. */
  name: string;
  /**
   * Diámetro: `md` = 34 (tablas y listas), `lg` = 44 (encabezados de registro).
   * @default 'md'
   */
  size?: AvatarSize;
  /**
   * Si el nombre ya está escrito junto al avatar, márcalo decorativo para que el lector no lo repita.
   * @default false
   */
  decorative?: boolean;
}

/**
 * Calcula las iniciales: primera letra de las dos primeras palabras ("Andrea Ruiz" → "AR"),
 * o las dos primeras letras si hay una sola palabra ("Orbe" → "OR"). Ignora vacíos y signos.
 */
export function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0]!.slice(0, 2).toLocaleUpperCase('es-MX');
  return (words[0]![0]! + words[1]![0]!).toLocaleUpperCase('es-MX');
}

const sizes: Record<AvatarSize, string> = { md: 'size-avatar-size-md', lg: 'size-avatar-size-lg' };

/**
 * Círculo con las iniciales de una persona o empresa. Solo grises.
 *
 * @example
 * <Avatar name="Clínica Vértice" />
 */
export function Avatar({ name, size = 'md', decorative = false, className, ...rest }: AvatarProps) {
  return (
    <span
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name })}
      className={cx(
        'inline-grid shrink-0 place-items-center rounded-avatar-radius bg-avatar-background text-avatar-typography text-avatar-text select-none',
        sizes[size],
        className,
      )}
      {...rest}
    >
      {getInitials(name)}
    </span>
  );
}
