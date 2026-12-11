import type { ReactNode } from 'react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { cx } from '../../utils/cx';
import { Card, CardFooter, CardHeader, type CardProps } from '../Card/Card';

/** Dirección del cambio respecto al periodo anterior. */
export type TrendDirection = 'up' | 'down' | 'flat';
/** Si el cambio es bueno, malo o neutro para el negocio. */
export type TrendSentiment = 'positive' | 'negative' | 'neutral';

export interface StatTrend {
  /** Hacia dónde se movió el valor. */
  direction: TrendDirection;
  /** Texto completo del cambio, con su referencia: "+12% vs. mes anterior". */
  label: string;
  /**
   * Si el cambio es bueno o malo. Por defecto: `up` = positive, `down` = negative, `flat` = neutral.
   * Indícalo cuando bajar sea bueno (menos tareas vencidas, menor tiempo de respuesta).
   */
  sentiment?: TrendSentiment;
}

export interface StatCardProps extends Omit<CardProps, 'children' | 'title' | 'inset'> {
  /** Qué mide ("Ventas del trimestre", "Tasa de cierre"). Es el título de la tarjeta. Obligatorio. */
  label: string;
  /** Valor ya formateado ("$1,240,000", "7.5%", "28"). Obligatorio. */
  value: ReactNode;
  /** Texto junto al valor que lo explica ("de $1,500,000 de meta", "leads nuevos"). */
  subtitle?: ReactNode;
  /** Cambio respecto al periodo anterior. La flecha y el color salen de `direction` y `sentiment`. */
  trend?: StatTrend;
  /**
   * Marca el valor con `accent` como el dato clave de la vista. Máximo una StatCard resaltada por vista,
   * y nunca en un widget que ya usa accent.
   * @default false
   */
  highlight?: boolean;
  /** Acciones en el encabezado (un `IconButton` de "Ver detalle"). */
  actions?: ReactNode;
  /** Contenido del pie (`CardFooter`): una nota o un enlace a la vista de detalle. */
  footer?: ReactNode;
  /**
   * Nivel del encabezado.
   * @default 2
   */
  headingLevel?: 2 | 3 | 4;
}

const sentimentOf = (t: StatTrend): TrendSentiment =>
  t.sentiment ?? (t.direction === 'up' ? 'positive' : t.direction === 'down' ? 'negative' : 'neutral');

const trendColor: Record<TrendSentiment, string> = {
  positive: 'text-stat-card-trend-positive',
  negative: 'text-stat-card-trend-negative',
  neutral: 'text-stat-card-trend-flat',
};
const trendIcon = { up: TrendingUp, down: TrendingDown, flat: Minus } as const;

/**
 * Tarjeta de un indicador (KPI): etiqueta, valor grande, subtítulo y tendencia.
 * La tendencia negativa usa `danger`; la positiva, contraste alto (nunca verde).
 *
 * @example
 * <StatCard label="Ventas del trimestre" value="$1,240,000" subtitle="de $1,500,000 de meta"
 *   trend={{ direction: 'up', label: '+12% vs. trimestre anterior' }} />
 */
export function StatCard({
  label,
  value,
  subtitle,
  trend,
  highlight = false,
  actions,
  footer,
  headingLevel = 2,
  className,
  ...rest
}: StatCardProps) {
  const sentiment = trend ? sentimentOf(trend) : 'neutral';
  const Icon = trend ? trendIcon[trend.direction] : null;
  return (
    <Card className={className} {...rest}>
      <CardHeader
        title={label}
        headingLevel={headingLevel}
        value={highlight ? <span className="text-stat-card-value-accent">{value}</span> : value}
        subtitle={subtitle}
        actions={actions}
      />
      {trend && Icon && (
        <p
          data-sentiment={sentiment}
          className={cx(
            'flex items-center gap-stat-card-trend-gap px-card-inset-default pb-stat-card-padding-bottom text-stat-card-trend-typography',
            trendColor[sentiment],
          )}
        >
          <Icon
            aria-hidden="true"
            className="size-stat-card-trend-icon-size shrink-0 stroke-(length:--ds-stat-card-trend-icon-stroke-width)"
          />
          {trend.label}
        </p>
      )}
      {footer !== undefined && <CardFooter>{footer}</CardFooter>}
    </Card>
  );
}
