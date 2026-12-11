import type { HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';

/** Estado comercial de una empresa o contacto. */
export type CompanyStatus = 'no-contact' | 'contacted' | 'in-progress' | 'client' | 'discarded';

/** Textos por defecto de cada estado. */
export const statusLabels: Record<CompanyStatus, string> = {
  'no-contact': 'Sin contacto',
  contacted: 'Con contacto',
  'in-progress': 'En proceso',
  client: 'Cliente',
  discarded: 'Descartada',
};

export interface StatusLabelProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Estado: `no-contact`, `contacted`, `in-progress`, `client` o `discarded`. */
  status: CompanyStatus;
  /** Texto alternativo al de por defecto (p. ej. "Clienta" o en plural "Clientes"). */
  label?: string;
}

const dots: Record<CompanyStatus, string> = {
  'no-contact': 'border-solid border-(length:--ds-status-label-ring-width) border-status-label-no-contact-ring',
  contacted: 'bg-status-label-contacted-fill',
  'in-progress': 'bg-status-label-in-progress-fill',
  client: 'bg-status-label-client-fill ring-(length:--ds-status-label-halo-width) ring-status-label-client-halo',
  discarded: 'bg-status-label-discarded-fill',
};

/**
 * Punto + texto para el estado de una empresa. Cada estado se distingue por la forma del punto
 * (contorno, relleno, halo) y por el texto, nunca solo por color.
 *
 * @example
 * <StatusLabel status="in-progress" />
 */
export function StatusLabel({ status, label, className, ...rest }: StatusLabelProps) {
  return (
    <span
      data-status={status}
      className={cx(
        'inline-flex items-center gap-status-label-gap whitespace-nowrap text-status-label-typography text-status-label-text',
        className,
      )}
      {...rest}
    >
      <span aria-hidden="true" className={cx('size-status-label-dot-size shrink-0 rounded-pill', dots[status])} />
      {label ?? statusLabels[status]}
    </span>
  );
}
