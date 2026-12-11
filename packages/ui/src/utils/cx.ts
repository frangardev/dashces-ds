import { clsx, type ClassValue } from 'clsx';

/** Une clases condicionales. */
export function cx(...values: ClassValue[]): string {
  return clsx(values);
}
