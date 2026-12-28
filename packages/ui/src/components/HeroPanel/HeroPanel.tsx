import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../utils/cx';

export interface HeroPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Etiqueta del bloque ("Próximos pasos · Viernes 15"). Es un encabezado. Obligatoria. */
  label: ReactNode;
  /** Frase principal en tamaño headline ("Hoy tienes 4 pendientes."). Obligatoria. */
  headline: ReactNode;
  /** Segunda línea de la frase en gris ("2 ya vencieron."). Matiza la primera; no la repite. */
  secondary?: ReactNode;
  /** Acción a la derecha de la etiqueta, normalmente un `IconButton` primary lg ("Agregar tarea"). */
  action?: ReactNode;
  /** Contenido bajo la frase, normalmente un `ProgressBar`. */
  children?: ReactNode;
  /**
   * Nivel del encabezado de la etiqueta.
   * @default 2
   */
  headingLevel?: 2 | 3 | 4;
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Bloque destacado `surface-raised` dentro de una tarjeta: resume el estado del widget en una frase.
 *
 * @example
 * <HeroPanel
 *   label="Próximos pasos · Viernes 15"
 *   headline="Hoy tienes 4 pendientes."
 *   secondary="2 ya vencieron."
 *   action={<IconButton icon={Plus} label="Agregar tarea" variant="primary" size="lg" />}
 * >
 *   <ProgressBar label="Tareas de hoy" value={1} max={6} valueText="1 de 6 hechas" />
 * </HeroPanel>
 */
export function HeroPanel({ label, headline, secondary, action, children, headingLevel = 2, className, ref, ...rest }: HeroPanelProps) {
  const Heading = `h${headingLevel}` as 'h2';
  return (
    <div
      ref={ref}
      className={cx('wrap-break-word rounded-hero-panel-radius bg-hero-panel-background p-hero-panel-padding', className)}
      {...rest}
    >
      <div className="flex items-center justify-between gap-3">
        <Heading className="min-w-0 text-hero-panel-label-typography text-hero-panel-label-text">{label}</Heading>
        {action}
      </div>
      <p className="mt-hero-panel-header-gap text-hero-panel-headline-typography text-hero-panel-headline-text">
        <span className="block">{headline}</span>
        {secondary !== undefined && <span className="block text-hero-panel-headline-secondary-text">{secondary}</span>}
      </p>
      {children !== undefined && <div className="mt-hero-panel-content-gap">{children}</div>}
    </div>
  );
}
