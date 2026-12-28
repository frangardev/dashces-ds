import type { HTMLAttributes, Ref } from 'react';
import { cx } from '../../utils/cx';

/** Una etapa del proceso de venta. */
export interface Stage {
  /** Identificador estable ("diagnostico"). */
  id: string;
  /** Nombre visible ("Diagnóstico"). */
  label: string;
}

/** Estado de una etapa respecto a la actual. */
export type StageState = 'complete' | 'current' | 'upcoming';

/** Textos que se anuncian junto a cada etapa. */
export interface StageStateLabels {
  complete: string;
  current: string;
  upcoming: string;
}

export interface StageStepperProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  /** Etapas en orden, de la primera a la última ("Identificada" … "Ganada"). Obligatorio. */
  stages: Stage[];
  /** Id de la etapa actual. Si no coincide con ninguna, todas se muestran pendientes. Obligatorio. */
  current: string;
  /**
   * Nombre accesible de la lista.
   * @default 'Etapas de venta'
   */
  label?: string;
  /**
   * Oculta los nombres de las etapas que no son la actual (siguen disponibles para lectores de pantalla).
   * Úsalo en espacios angostos: tarjetas de Kanban, filas de tabla.
   * @default false
   */
  compact?: boolean;
  /**
   * Textos que se anuncian junto a cada etapa.
   * @default { complete: 'completada', current: 'etapa actual', upcoming: 'pendiente' }
   */
  stateLabels?: StageStateLabels;
  /** Referencia al `<ol>`. */
  ref?: Ref<HTMLOListElement>;
}

const defaultLabels: StageStateLabels = { complete: 'completada', current: 'etapa actual', upcoming: 'pendiente' };

/** Estado de la etapa `index` cuando la actual es `currentIndex` (−1 si no hay actual). */
export function stageState(index: number, currentIndex: number): StageState {
  if (currentIndex < 0 || index > currentIndex) return 'upcoming';
  return index === currentIndex ? 'current' : 'complete';
}

const segments: Record<StageState, string> = {
  complete: 'bg-stage-stepper-segment-complete',
  current: 'bg-stage-stepper-segment-current',
  upcoming: 'bg-stage-stepper-segment-upcoming',
};

/**
 * Etapas de venta de una oportunidad: un segmento por etapa, con la actual resaltada.
 * La jerarquía es por contraste (completadas en gris, actual en `surface-inverse`, pendientes apagadas).
 *
 * @example
 * <StageStepper stages={etapas} current="diagnostico" />
 */
export function StageStepper({
  stages,
  current,
  label = 'Etapas de venta',
  compact = false,
  stateLabels = defaultLabels,
  className,
  ref,
  ...rest
}: StageStepperProps) {
  const currentIndex = stages.findIndex((s) => s.id === current);
  return (
    <ol ref={ref} aria-label={label} className={cx('flex w-full gap-stage-stepper-gap', className)} {...rest}>
      {stages.map((stage, i) => {
        const state = stageState(i, currentIndex);
        const isCurrent = state === 'current';
        return (
          <li
            key={stage.id}
            data-state={state}
            aria-current={isCurrent ? 'step' : undefined}
            // La etiqueta actual nunca se corta: su etapa crece para no encimarse con la siguiente ni salirse al final.
            className={cx(
              'flex flex-1 flex-col gap-stage-stepper-label-gap',
              isCurrent && (!compact || i === stages.length - 1) ? 'min-w-fit' : 'min-w-0',
            )}
          >
            <span
              aria-hidden="true"
              className={cx('h-stage-stepper-segment-height w-full rounded-(--ds-stage-stepper-segment-radius)', segments[state])}
            />
            <span
              className={cx(
                isCurrent
                  ? 'whitespace-nowrap text-stage-stepper-label-current-typography text-stage-stepper-label-current-text'
                  : 'truncate text-stage-stepper-label-typography text-stage-stepper-label-text',
                compact && !isCurrent && 'sr-only',
              )}
            >
              {stage.label}
              <span className="sr-only">, {stateLabels[state]}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
