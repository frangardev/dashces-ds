import { useId, useRef, type HTMLAttributes, type ReactNode, type Ref, type TableHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { formatNumber, formatPercent, toNumber, useElementSize, useRuntimeTokens } from '../../internal/chart';
import { TextureDefs, TextureSwatch, textureFill, textureFor } from '../TextureDefs/TextureDefs';

/** Una rebanada del pastel. */
export interface PieSlice {
  /** Categoría ("Contacto directo", "Referido"). */
  label: string;
  /** Cantidad de la categoría. Número ≥ 0; las rebanadas en cero no se dibujan. */
  value: number;
  /**
   * Textura (1 … `textureCount`). Por defecto la del orden: `textureFor(índice)`.
   * Úsala para que una categoría conserve su textura cuando un filtro quita otras.
   */
  texture?: number;
}

/** Rebanada calculada: ángulos en radianes desde las 12 en punto, en sentido horario. */
export interface PieArc {
  index: number;
  start: number;
  end: number;
  /** Fracción del total (0–1). */
  share: number;
}

/**
 * Calcula los ángulos de cada rebanada con valor > 0. Empieza a las 12 en punto y avanza
 * en el sentido del reloj, en el orden de `data`.
 */
export function getPieArcs(data: readonly PieSlice[]): PieArc[] {
  const total = data.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  if (total <= 0) return [];
  let angle = 0;
  const arcs: PieArc[] = [];
  data.forEach((s, index) => {
    if (s.value <= 0) return;
    const share = s.value / total;
    const end = angle + share * Math.PI * 2;
    arcs.push({ index, start: angle, end, share });
    angle = end;
  });
  return arcs;
}

function arcPath(c: number, r: number, a0: number, a1: number): string {
  // 0 rad = 12 en punto; el SVG mide desde las 3, por eso se resta un cuarto de vuelta.
  const p = (a: number) => [c + r * Math.cos(a - Math.PI / 2), c + r * Math.sin(a - Math.PI / 2)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${c} ${c} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`;
}

const PIE_TOKENS = ['pie-chart.inset'] as const;

export interface PieChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Categorías y sus cantidades, en el orden en que se dibujan. Máximo 7 (una textura por categoría). Obligatorio. */
  data: PieSlice[];
  /** Nombre accesible de la gráfica y título de su tabla de datos ("Leads por fuente"). Obligatorio. */
  label: string;
  /** Leyenda bajo el pastel, normalmente un `ChartLegend` con los mismos datos y orden. */
  legend?: ReactNode;
  /**
   * Incluye una tabla de datos oculta para lector de pantalla. Ponla en `false` solo si hay un
   * `ChartLegend` con las mismas cantidades, que ya es una tabla.
   * @default true
   */
  dataTable?: boolean;
  /**
   * Encabezados de la tabla de datos.
   * @default { category: 'Categoría', value: 'Cantidad', share: 'Porcentaje' }
   */
  tableHeaders?: { category: string; value: string; share: string };
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLDivElement>;
}

const DEFAULT_HEADERS = { category: 'Categoría', value: 'Cantidad', share: 'Porcentaje' };

/**
 * Gráfica de pastel: cada categoría con su textura, separadas por el color de la tarjeta.
 * Se adapta al ancho (ResizeObserver) hasta su diámetro máximo. Acompáñala con `ChartLegend`,
 * que repite la textura de cada rebanada.
 *
 * @example
 * <PieChart
 *   label="Leads por fuente"
 *   data={[{ label: 'Contacto directo', value: 11 }, { label: 'Referido', value: 5 }]}
 *   legend={<ChartLegend labelHeader="Fuente" valueHeaders={['Leads']} items={…} />}
 *   dataTable={false}
 * />
 */
export function PieChart({
  data,
  label,
  legend,
  dataTable = true,
  tableHeaders = DEFAULT_HEADERS,
  className,
  ref,
  ...rest
}: PieChartProps) {
  const id = useId();
  const plotRef = useRef<HTMLDivElement>(null);
  const { width } = useElementSize(plotRef);
  const tk = useRuntimeTokens(plotRef, PIE_TOKENS);
  const arcs = getPieArcs(data);
  const textureOf = (i: number) => data[i]!.texture ?? textureFor(i);
  const c = width / 2;
  const r = Math.max(0, c - toNumber(tk['pie-chart.inset']));
  const total = data.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  const slice = 'stroke-pie-chart-separator stroke-(length:--ds-pie-chart-separator-width)';

  return (
    <div
      ref={ref}
      className={cx(
        'flex min-w-0 flex-col items-center gap-pie-chart-gap px-pie-chart-padding-x pt-pie-chart-padding-top pb-pie-chart-padding-bottom',
        className,
      )}
      {...rest}
    >
      <div ref={plotRef} role="img" aria-label={label} className="aspect-square w-full max-w-pie-chart-size">
        {width > 0 && (
          <svg aria-hidden="true" viewBox={`0 0 ${width} ${width}`} className="block size-full">
            <TextureDefs idPrefix={id} textures={arcs.map((a) => textureOf(a.index))} />
            {arcs.length === 0 && <circle data-empty="" cx={c} cy={c} r={r} className="fill-pie-chart-empty" />}
            {arcs.length === 1 && (
              <circle data-slice={arcs[0]!.index} cx={c} cy={c} r={r} fill={textureFill(id, textureOf(arcs[0]!.index))} />
            )}
            {arcs.length > 1 &&
              arcs.map((a) => (
                <path
                  key={a.index}
                  data-slice={a.index}
                  d={arcPath(c, r, a.start, a.end)}
                  fill={textureFill(id, textureOf(a.index))}
                  className={slice}
                  strokeLinejoin="round"
                />
              ))}
          </svg>
        )}
      </div>
      {dataTable && (
        <div className="sr-only">
          <table>
            <caption>{label}</caption>
            <thead>
              <tr>
                <th scope="col">{tableHeaders.category}</th>
                <th scope="col">{tableHeaders.value}</th>
                <th scope="col">{tableHeaders.share}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s, i) => (
                <tr key={i}>
                  <th scope="row">{s.label}</th>
                  <td>{formatNumber(s.value)}</td>
                  <td>{formatPercent(total > 0 ? Math.max(0, s.value) / total : null)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {legend}
    </div>
  );
}

/** Una fila de la leyenda. */
export interface ChartLegendItem {
  /** Categoría, igual que en la gráfica ("Contacto directo"). */
  label: string;
  /** Valores de las columnas, ya formateados ("11", "9%", "—"), en el orden de `valueHeaders`. */
  values?: ReactNode[];
  /** Textura de su rebanada o etapa. Por defecto la del orden: `textureFor(índice)`. */
  texture?: number;
}

export interface ChartLegendProps extends Omit<TableHTMLAttributes<HTMLTableElement>, 'children'> {
  /** Filas, en el mismo orden que la gráfica para que las texturas coincidan. Obligatorio. */
  items: ChartLegendItem[];
  /** Encabezado de la columna de categorías ("Fuente", "Etapa"). Obligatorio. */
  labelHeader: string;
  /** Encabezados de las columnas de valores ("Leads", "Cierre"). */
  valueHeaders?: string[];
  /**
   * Celda del dato clave, en `accent`: `row` es el índice del elemento y `column` el de su valor
   * (0 = primer valor). Máximo una por leyenda y solo si el widget no usa accent en otra parte.
   */
  highlight?: { row: number; column: number };
  /** Título de la tabla para lector de pantalla ("Leads por fuente"). */
  caption?: string;
  /** Referencia a la tabla. */
  ref?: Ref<HTMLTableElement>;
}

/**
 * Leyenda en forma de tabla: textura, categoría y valores por fila. Repite la textura de
 * cada rebanada o etapa y puede marcar con `accent` el dato clave.
 *
 * @example
 * <ChartLegend labelHeader="Fuente" valueHeaders={['Leads', 'Cierre']}
 *   items={[{ label: 'Referido', values: ['5', '40%'] }]} highlight={{ row: 0, column: 1 }} />
 */
export function ChartLegend({ items, labelHeader, valueHeaders = [], highlight, caption, className, ref, ...rest }: ChartLegendProps) {
  const head = 'pb-chart-legend-header-padding-bottom text-chart-legend-header-typography text-chart-legend-header-text';
  const cell = 'border-t-(length:--ds-chart-legend-divider-width) border-chart-legend-divider py-chart-legend-cell-padding-y';
  return (
    <table ref={ref} className={cx('w-full border-collapse', className)} {...rest}>
      {caption && <caption className="sr-only">{caption}</caption>}
      <thead>
        <tr>
          <th scope="col" className={cx(head, 'text-left')}>
            {labelHeader}
          </th>
          {valueHeaders.map((h) => (
            <th key={h} scope="col" className={cx(head, 'pl-chart-legend-cell-column-gap text-right')}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item, row) => (
          <tr key={row}>
            <th scope="row" className={cx(cell, 'text-left text-chart-legend-cell-typography text-chart-legend-cell-text')}>
              <span className="inline-flex items-center gap-chart-legend-swatch-gap">
                <TextureSwatch texture={item.texture ?? textureFor(row)} />
                {item.label}
              </span>
            </th>
            {(item.values ?? []).map((v, column) => {
              const key = highlight?.row === row && highlight.column === column;
              return (
                <td
                  key={column}
                  data-highlight={key || undefined}
                  className={cx(
                    cell,
                    'pl-chart-legend-cell-column-gap text-right whitespace-nowrap tabular-nums',
                    key
                      ? 'text-chart-legend-highlight-typography text-chart-legend-highlight-text'
                      : 'text-chart-legend-cell-typography text-chart-legend-cell-text',
                  )}
                >
                  {v}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
