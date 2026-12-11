import { useId, useLayoutEffect, useRef, useState, type HTMLAttributes, type Ref } from 'react';
import { cx } from '../../utils/cx';
import { focusRing } from '../../utils/styles';
import { formatNumber, formatPercent, toNumber, useElementSize, useRuntimeTokens } from '../../internal/chart';
import { TextureDefs, textureFill, textureFor } from '../TextureDefs/TextureDefs';

/** Una etapa del embudo. */
export interface FunnelStage {
  /** Nombre de la etapa ("Identificadas", "Con contacto", "Propuesta"). */
  label: string;
  /** Cuántos elementos llegaron a la etapa (empresas, oportunidades). Entero ≥ 0. */
  value: number;
}

/** Etapa con su conversión calculada (ver `getFunnelSteps`). */
export interface FunnelStep extends FunnelStage {
  /**
   * Fracción (0–1) que pasa desde la etapa anterior. La primera etapa vale 1 si tiene datos.
   * `null` cuando la etapa anterior está en cero (no hay de dónde convertir).
   */
  rate: number | null;
  /** Cuántos se quedaron en la etapa anterior (anterior − esta). 0 en la primera. */
  drop: number;
}

/**
 * Calcula la conversión de cada etapa respecto a la anterior.
 *
 * @example
 * getFunnelSteps([{ label: 'Identificadas', value: 40 }, { label: 'Con contacto', value: 28 }])
 * // → [{ …, rate: 1, drop: 0 }, { …, rate: 0.7, drop: 12 }]
 */
export function getFunnelSteps(stages: readonly FunnelStage[]): FunnelStep[] {
  return stages.map((s, i) => {
    if (i === 0) return { ...s, rate: s.value > 0 ? 1 : null, drop: 0 };
    const prev = stages[i - 1]!.value;
    return { ...s, rate: prev > 0 ? s.value / prev : null, drop: prev - s.value };
  });
}

/**
 * Índice de la etapa con la mayor caída: la de menor conversión desde la anterior
 * (sin contar la primera). En empate gana la primera. `null` si hay menos de dos etapas
 * o ninguna conversión calculable.
 */
export function getLargestDrop(stages: readonly FunnelStage[]): number | null {
  let worst: number | null = null;
  let worstRate = Infinity;
  getFunnelSteps(stages).forEach((s, i) => {
    if (i === 0 || s.rate === null || s.rate >= worstRate) return;
    worst = i;
    worstRate = s.rate;
  });
  return worst;
}

export interface FunnelChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Etapas en orden, de la primera (más ancha) a la última. Entre 2 y 7 (una textura por etapa). Obligatorio. */
  stages: FunnelStage[];
  /**
   * Nombre accesible de la gráfica y título de su tabla de datos para lector de pantalla
   * ("Embudo de ventas por etapa"). Obligatorio.
   */
  label: string;
  /**
   * Etapa que se marca con `accent` en su pill de conversión: el insight clave.
   * - `'largest-drop'`: la de menor conversión desde la anterior (`getLargestDrop`).
   * - un índice (0 …): esa etapa.
   * - `'none'`: ninguna (por ejemplo, si el widget ya usa accent en otra cosa).
   * @default 'largest-drop'
   */
  highlight?: 'largest-drop' | 'none' | number;
  /**
   * Cómo se anuncia la etapa resaltada en la tabla para lector de pantalla.
   * @default 'mayor caída' con `highlight="largest-drop"`, 'destacada' con un índice
   */
  highlightLabel?: string;
  /**
   * Encabezados de la tabla de datos para lector de pantalla.
   * @default { stage: 'Etapa', value: 'Cantidad', rate: 'Conversión desde la etapa anterior' }
   */
  tableHeaders?: { stage: string; value: string; rate: string };
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLDivElement>;
}

const SHAPE_TOKENS = [
  'funnel-chart.plateau',
  'funnel-chart.min-thickness',
  'funnel-chart.shape-gap',
  'funnel-chart.divider-inset',
] as const;

const DEFAULT_HEADERS = { stage: 'Etapa', value: 'Cantidad', rate: 'Conversión desde la etapa anterior' };

interface Band {
  top: number;
  bottom: number;
}

/** Contorno del embudo: tramos rectos por etapa unidos por curvas. */
function shapePath(halves: number[], width: number, cy: number, plateau: number): string {
  const n = halves.length;
  const cw = width / n;
  const flat = cw * plateau;
  let top = `M0 ${cy - halves[0]!}`;
  for (let i = 0; i < n; i++) {
    const fe = i * cw + flat;
    if (i < n - 1) {
      const x1 = (i + 1) * cw;
      const m = (fe + x1) / 2;
      top += ` H${fe} C${m} ${cy - halves[i]!} ${m} ${cy - halves[i + 1]!} ${x1} ${cy - halves[i + 1]!}`;
    } else top += ` H${width}`;
  }
  let bottom = ` V${cy + halves[n - 1]!}`;
  for (let i = n - 1; i >= 0; i--) {
    const fe = i * cw + flat;
    if (i < n - 1) {
      const x1 = (i + 1) * cw;
      const m = (fe + x1) / 2;
      bottom += ` H${x1} C${m} ${cy + halves[i + 1]!} ${m} ${cy + halves[i]!} ${fe} ${cy + halves[i]!}`;
    } else bottom += ` H${fe}`;
  }
  return `${top}${bottom} H0 Z`;
}

/**
 * Embudo de etapas de venta: cada etapa con su textura, su cantidad, su conversión desde
 * la anterior en una pill y su nombre. La mayor caída se marca con `accent`.
 * Se adapta al ancho (ResizeObserver); por debajo de su ancho mínimo hace scroll horizontal.
 *
 * @example
 * <FunnelChart
 *   label="Embudo de ventas por etapa"
 *   stages={[{ label: 'Identificadas', value: 40 }, { label: 'Con contacto', value: 28 }, { label: 'Ganada', value: 3 }]}
 * />
 */
export function FunnelChart({
  stages,
  label,
  highlight = 'largest-drop',
  highlightLabel,
  tableHeaders = DEFAULT_HEADERS,
  className,
  ref,
  ...rest
}: FunnelChartProps) {
  const id = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLElement>(null);
  const size = useElementSize(plotRef);
  const tk = useRuntimeTokens(plotRef, SHAPE_TOKENS);
  const [band, setBand] = useState<Band>({ top: 0, bottom: 0 });
  const [scrollable, setScrollable] = useState(false);

  // Banda libre para la forma: entre los números (arriba) y los nombres (abajo).
  useLayoutEffect(() => {
    const plot = plotRef.current?.getBoundingClientRect();
    const v = valueRef.current?.getBoundingClientRect();
    const l = labelRef.current?.getBoundingClientRect();
    if (plot && v && l) {
      const next = { top: v.bottom - plot.top, bottom: l.top - plot.top };
      setBand((prev) => (prev.top === next.top && prev.bottom === next.bottom ? prev : next));
    }
    const el = scrollRef.current;
    if (el) setScrollable(el.scrollWidth > el.clientWidth);
  }, [size.width, size.height, stages.length]);

  const steps = getFunnelSteps(stages);
  const n = steps.length;
  const key = highlight === 'none' ? null : highlight === 'largest-drop' ? getLargestDrop(stages) : highlight;

  const { width: W, height: H } = size;
  const gap = toNumber(tk['funnel-chart.shape-gap']);
  const minHalf = toNumber(tk['funnel-chart.min-thickness']);
  const inset = toNumber(tk['funnel-chart.divider-inset']);
  const cy = H / 2;
  const maxHalf = Math.max(0, Math.min(cy - (band.top + gap), band.bottom - gap - cy));
  const peak = Math.max(0, ...steps.map((s) => s.value));
  const halves = steps.map((s) => Math.max(minHalf, peak > 0 ? (maxHalf * Math.max(0, s.value)) / peak : 0));
  const ready = n > 0 && W > 0 && H > 0;
  const d = ready ? shapePath(halves, W, cy, toNumber(tk['funnel-chart.plateau'])) : '';
  const cw = n > 0 ? W / n : 0;
  const dividers = steps
    .slice(1)
    .map((_, i) => `M${(i + 1) * cw} ${inset}V${H - inset}`)
    .join('');
  const clipId = `${id}-clip`;

  return (
    <div ref={ref} className={cx('flex min-w-0 flex-1 flex-col', className)} {...rest}>
      <div
        ref={scrollRef}
        role={scrollable ? 'region' : undefined}
        aria-label={scrollable ? label : undefined}
        tabIndex={scrollable ? 0 : undefined}
        className={cx('flex w-full flex-1 overflow-x-auto', focusRing)}
      >
        <div
          ref={plotRef}
          role="img"
          aria-label={label}
          className="relative mx-funnel-chart-margin-x mt-funnel-chart-margin-top min-h-funnel-chart-min-height min-w-funnel-chart-min-width flex-1"
        >
          <svg aria-hidden="true" className="absolute inset-0 size-full" data-ready={ready || undefined}>
            <defs>
              <clipPath id={clipId}>
                <path d={d} />
              </clipPath>
            </defs>
            <TextureDefs idPrefix={id} textures={steps.map((_, i) => textureFor(i))} />
            {ready && (
              <>
                <path d={dividers} className="fill-none stroke-funnel-chart-divider stroke-(length:--ds-funnel-chart-divider-width)" />
                <g clipPath={`url(#${clipId})`}>
                  {steps.map((_, i) => (
                    <rect key={i} data-stage={i} x={i * cw} y={0} width={cw + 1} height={H} fill={textureFill(id, textureFor(i))} />
                  ))}
                  <path
                    d={dividers}
                    className="fill-none stroke-funnel-chart-separator stroke-(length:--ds-funnel-chart-separator-width)"
                  />
                </g>
                <path
                  data-part="outline"
                  d={d}
                  className="fill-none stroke-funnel-chart-outline stroke-(length:--ds-funnel-chart-outline-width)"
                />
              </>
            )}
          </svg>
          <div className="absolute inset-0 flex">
            {steps.map((s, i) => (
              <div
                key={i}
                className="flex min-w-0 flex-1 basis-0 flex-col items-center justify-between pt-funnel-chart-stage-padding-top pb-funnel-chart-stage-padding-bottom"
              >
                <b
                  ref={i === 0 ? valueRef : undefined}
                  className="text-funnel-chart-value-typography text-funnel-chart-value-text tabular-nums"
                >
                  {formatNumber(s.value)}
                </b>
                <span
                  data-highlight={i === key || undefined}
                  className={cx(
                    'flex h-funnel-chart-pill-height items-center rounded-funnel-chart-pill-radius px-funnel-chart-pill-padding-x text-funnel-chart-pill-typography tabular-nums ring-(length:--ds-funnel-chart-pill-halo-width) ring-funnel-chart-pill-halo',
                    i === key
                      ? 'bg-funnel-chart-pill-highlight-background text-funnel-chart-pill-highlight-text'
                      : 'bg-funnel-chart-pill-background text-funnel-chart-pill-text',
                  )}
                >
                  {formatPercent(s.rate)}
                </span>
                <span
                  ref={i === 0 ? labelRef : undefined}
                  className="max-w-full truncate text-funnel-chart-label-typography text-funnel-chart-label-text"
                  title={s.label}
                >
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{tableHeaders.stage}</th>
              <th scope="col">{tableHeaders.value}</th>
              <th scope="col">{tableHeaders.rate}</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((s, i) => (
              <tr key={i}>
                <th scope="row">{s.label}</th>
                <td>{formatNumber(s.value)}</td>
                <td>
                  {formatPercent(s.rate)}
                  {i === key && ` (${highlightLabel ?? (highlight === 'largest-drop' ? 'mayor caída' : 'destacada')})`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
