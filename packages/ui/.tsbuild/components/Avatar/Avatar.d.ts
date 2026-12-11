import type { HTMLAttributes } from 'react';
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
export declare function getInitials(name: string): string;
/**
 * Círculo con las iniciales de una persona o empresa. Solo grises.
 *
 * @example
 * <Avatar name="Clínica Vértice" />
 */
export declare function Avatar({ name, size, decorative, className, ...rest }: AvatarProps): import('react').JSX.Element;
