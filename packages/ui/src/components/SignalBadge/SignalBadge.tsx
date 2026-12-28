import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface SignalBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Texto de la señal, corto y concreto: "Pidió cotización", "Abrió la propuesta 3 veces". */
  children: ReactNode;
}

/**
 * Señal de compra en `accent` (contorno, punto y texto). Es el único accent de su widget:
 * úsala para la oportunidad más caliente, no para cada fila.
 *
 * @example
 * <SignalBadge>Pidió cotización</SignalBadge>
 */
export function SignalBadge({ children, className, ...rest }: SignalBadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex max-w-full h-signal-badge-height items-center gap-signal-badge-gap whitespace-nowrap rounded-signal-badge-radius px-signal-badge-padding-x',
        'border-solid border-(length:--ds-signal-badge-border-width) border-signal-badge-border text-signal-badge-typography text-signal-badge-text',
        className,
      )}
      {...rest}
    >
      <span aria-hidden="true" className="size-signal-badge-dot-size shrink-0 rounded-pill bg-signal-badge-dot" />
      <span className="min-w-0 truncate">{children}</span>
    </span>
  );
}
