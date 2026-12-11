import type { HTMLAttributes } from 'react';
/** Estado comercial de una empresa o contacto. */
export type CompanyStatus = 'no-contact' | 'contacted' | 'in-progress' | 'client' | 'discarded';
/** Textos por defecto de cada estado. */
export declare const statusLabels: Record<CompanyStatus, string>;
export interface StatusLabelProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Estado: `no-contact`, `contacted`, `in-progress`, `client` o `discarded`. */
  status: CompanyStatus;
  /** Texto alternativo al de por defecto (p. ej. "Clienta" o en plural "Clientes"). */
  label?: string;
}
/**
 * Punto + texto para el estado de una empresa. Cada estado se distingue por la forma del punto
 * (contorno, relleno, halo) y por el texto, nunca solo por color.
 *
 * @example
 * <StatusLabel status="in-progress" />
 */
export declare function StatusLabel({ status, label, className, ...rest }: StatusLabelProps): import('react').JSX.Element;
