import type { HTMLAttributes, ReactNode } from 'react';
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
export declare function SignalBadge({ children, className, ...rest }: SignalBadgeProps): import('react').JSX.Element;
