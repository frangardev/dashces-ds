import type { HTMLAttributes, ReactNode, Ref } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cx } from '../../utils/cx';

/** Un evento del historial. */
export interface TimelineItem {
  /** Identificador estable. */
  id: string;
  /** Ícono de `lucide-react` del tipo de evento: `Phone`, `Mail`, `FileText`, `ArrowRight` (cambio de etapa). */
  icon: LucideIcon;
  /** Qué pasó, en pasado: "Llamada con Andrea Ruiz", "Pasó a Propuesta". */
  title: ReactNode;
  /** Detalle breve: resultado de la llamada, monto de la propuesta, quién lo hizo. */
  description?: ReactNode;
  /** Cuándo, en texto corto: "Hoy · 11:30", "Ayer", "12 nov". */
  time: string;
  /** Fecha en ISO 8601 para `<time datetime>` ("2026-12-11T11:30"). */
  dateTime?: string;
  /**
   * `danger` para eventos negativos (seguimiento vencido, oportunidad perdida): solo el ícono usa `danger`.
   * @default 'default'
   */
  tone?: 'default' | 'danger';
}

export interface TimelineProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Eventos, del más reciente al más antiguo. Obligatorio. */
  items: TimelineItem[];
  /** Nombre accesible de la lista ("Actividad de Nova Logística"). Obligatorio. */
  label: string;
  /**
   * Texto cuando no hay eventos.
   * @default 'Sin actividad registrada.'
   */
  emptyMessage?: string;
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLElement>;
}

/**
 * Historial de actividad: cada evento con ícono, título, detalle y hora, unidos por una línea.
 *
 * @example
 * <Timeline label="Actividad de Nova Logística" items={[{ id: '1', icon: Phone, title: 'Llamada con Andrea Ruiz', time: 'Hoy · 11:30' }]} />
 */
export function Timeline({ items, label, emptyMessage = 'Sin actividad registrada.', className, ref, ...rest }: TimelineProps) {
  if (items.length === 0) {
    return (
      <p
        ref={ref as Ref<HTMLParagraphElement>}
        className={cx('text-timeline-description-typography text-timeline-description-text', className)}
        {...rest}
      >
        {emptyMessage}
      </p>
    );
  }
  return (
    <ol ref={ref as Ref<HTMLOListElement>} aria-label={label} className={cx('flex flex-col', className)} {...rest}>
      {items.map((item, i) => {
        const Icon = item.icon;
        const last = i === items.length - 1;
        return (
          <li key={item.id} data-tone={item.tone ?? 'default'} className="flex gap-timeline-gap">
            <div className="flex shrink-0 flex-col items-center">
              <span
                className={cx(
                  'grid size-timeline-marker-size place-items-center rounded-(--ds-timeline-marker-radius) bg-timeline-marker-background',
                  item.tone === 'danger' ? 'text-timeline-marker-icon-danger' : 'text-timeline-marker-icon',
                )}
              >
                <Icon aria-hidden="true" className="size-timeline-icon-size stroke-(length:--ds-timeline-icon-stroke-width)" />
              </span>
              {!last && <span aria-hidden="true" data-testid="timeline-line" className="w-timeline-line-width flex-1 bg-timeline-line" />}
            </div>
            <div className={cx('min-w-0 flex-1 wrap-break-word pt-2-5', !last && 'pb-timeline-item-gap')}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className="min-w-0 text-timeline-title-typography text-timeline-title-text">{item.title}</p>
                <time dateTime={item.dateTime} className="max-w-full shrink-0 text-timeline-time-typography text-timeline-time-text">
                  {item.time}
                </time>
              </div>
              {item.description !== undefined && (
                <p className="text-timeline-description-typography text-timeline-description-text">{item.description}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
