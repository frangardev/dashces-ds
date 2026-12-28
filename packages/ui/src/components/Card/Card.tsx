import { createContext, useContext, useId, useLayoutEffect, useMemo, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '../../utils/cx';

/** Sangría horizontal de encabezado y pie. */
export type CardInset = 'default' | 'compact';
/** Nivel del encabezado de la tarjeta. */
export type CardHeadingLevel = 2 | 3 | 4;

interface CardContextValue {
  inset: CardInset;
  titleId: string;
  setHasTitle: (value: boolean) => void;
}

const CardContext = createContext<CardContextValue | null>(null);

const insets: Record<CardInset, string> = {
  default: 'px-card-inset-default',
  compact: 'px-card-inset-compact',
};

/** Clase de sangría horizontal según el `inset` de la tarjeta más cercana. */
function useInsetClass(): string {
  return insets[useContext(CardContext)?.inset ?? 'default'];
}

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /**
   * Elemento HTML. `section` para widgets de un tablero, `article` para piezas independientes
   * (la tarjeta de una oportunidad), `div` si solo agrupa visualmente.
   * @default 'section'
   */
  as?: 'section' | 'article' | 'div';
  /**
   * Sangría horizontal de `CardHeader` y `CardFooter`.
   * - `default`: 20 en dashces-dark; tarjetas con gráficas o tablas.
   * - `compact`: 14; tarjetas cuyo contenido son filas (TaskRow), para alinear encabezado, filas y pie.
   * @default 'default'
   */
  inset?: CardInset;
  /** Contenido: `CardHeader`, el cuerpo (HeroPanel, filas, gráfica, tabla) y `CardFooter`. */
  children: ReactNode;
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLElement>;
}

/**
 * Contenedor de un widget: fondo `surface`, radio de tarjeta y padding interno de 8.
 * Si lleva `CardHeader`, su título se vuelve el nombre accesible de la tarjeta.
 *
 * @example
 * <Card>
 *   <CardHeader title="Embudo de ventas" value="7.5%" subtitle="de las empresas identificadas terminan en venta" />
 *   <FunnelChart … />
 *   <CardFooter>La mayor caída está en Conversación.</CardFooter>
 * </Card>
 */
export function Card({ as: Element = 'section', inset = 'default', className, children, ref, ...rest }: CardProps) {
  const titleId = useId();
  const [hasTitle, setHasTitle] = useState(false);
  const value = useMemo(() => ({ inset, titleId, setHasTitle }), [inset, titleId]);
  return (
    <CardContext.Provider value={value}>
      <Element
        ref={ref as Ref<HTMLDivElement>}
        aria-labelledby={hasTitle && Element !== 'div' && !rest['aria-label'] ? titleId : undefined}
        className={cx(
          'group/card flex min-w-0 flex-col wrap-break-word rounded-card-radius bg-card-background p-card-inner-padding text-text shadow-card-shadow',
          className,
        )}
        {...rest}
      >
        {children}
      </Element>
    </CardContext.Provider>
  );
}

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Título de la tarjeta ("Embudo de ventas", "Empresas"). Es un encabezado y el nombre accesible de la tarjeta. Obligatorio. */
  title: ReactNode;
  /**
   * Estilo del título.
   * - `label`: etiqueta pequeña en `text` sobre un valor grande (KPI, gráficas).
   * - `title`: título de 20 en semibold (tablas, listas).
   * @default 'label'
   */
  variant?: 'label' | 'title';
  /**
   * Nivel del encabezado (`h2`, `h3`, `h4`) según la jerarquía de la página.
   * @default 2
   */
  headingLevel?: CardHeadingLevel;
  /** Dato junto al título en gris ("40 empresas"). Pensado para `variant="title"`. */
  meta?: ReactNode;
  /** Valor grande bajo el título ("7.5%", "$1,240,000"). Usa cifras tabulares y baja a `headline` si la tarjeta es angosta. */
  value?: ReactNode;
  /** Texto junto al valor que lo explica ("de las empresas identificadas terminan en venta · 3 de 40"). */
  subtitle?: ReactNode;
  /** Acciones a la derecha: `IconButton`, `Button`, `SegmentedControl`, `SearchInput`. */
  actions?: ReactNode;
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Encabezado de `Card`: título (etiqueta o título), valor grande opcional con subtítulo y acciones.
 *
 * @example
 * <CardHeader title="Leads por fuente" value="28" subtitle="leads nuevos" />
 * <CardHeader variant="title" title="Empresas" meta="40 empresas" actions={<Button icon={Plus}>Agregar empresa</Button>} />
 */
export function CardHeader({
  title,
  variant = 'label',
  headingLevel = 2,
  meta,
  value,
  subtitle,
  actions,
  className,
  ref,
  ...rest
}: CardHeaderProps) {
  const ctx = useContext(CardContext);
  const fallbackId = useId();
  const inset = useInsetClass();
  const setHasTitle = ctx?.setHasTitle;
  useLayoutEffect(() => {
    if (!setHasTitle) return;
    setHasTitle(true);
    return () => setHasTitle(false);
  }, [setHasTitle]);
  const Heading = `h${headingLevel}` as 'h2';
  return (
    <div
      ref={ref}
      className={cx(
        'flex flex-wrap items-start justify-between gap-card-header-gap pt-card-header-padding-top pb-card-header-padding-bottom',
        // Si el pie va justo después, el texto se separa del divisor lo mismo que la nota del pie.
        'group-has-data-card-footer/card:nth-last-2:pb-card-footer-padding-top',
        inset,
        className,
      )}
      {...rest}
    >
      <div className="@container min-w-0 flex-1 basis-card-header-content-basis">
        <div className="flex flex-wrap items-baseline gap-x-2-5">
          <Heading
            id={ctx?.titleId ?? fallbackId}
            className={cx(
              'min-w-0 text-pretty',
              variant === 'title'
                ? 'text-card-header-title-typography text-card-header-title-text'
                : 'text-card-header-label-typography text-card-header-label-text',
            )}
          >
            {title}
          </Heading>
          {meta !== undefined && <span className="text-card-header-meta-typography text-card-header-meta-text">{meta}</span>}
        </div>
        {(value !== undefined || subtitle !== undefined) && (
          <div className="mt-card-header-value-gap flex flex-wrap items-baseline gap-x-card-header-subtitle-gap gap-y-2">
            {value !== undefined && (
              <span className="min-w-0 text-card-header-value-typography text-card-header-value-text tabular-nums @max-2xs:text-headline">
                {value}
              </span>
            )}
            {subtitle !== undefined && (
              <span className="min-w-0 text-pretty text-card-header-subtitle-typography text-card-header-subtitle-text">{subtitle}</span>
            )}
          </div>
        )}
      </div>
      {actions !== undefined && <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Contenido: una nota en gris ("6 de 9 esta semana") y, a la derecha, un `Button` ghost ("Ver todas"). */
  children: ReactNode;
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Pie de `Card`: línea divisoria, nota y acción secundaria. El texto va en `text-muted`;
 * para resaltar un dato usa `<strong className="text-text">`.
 *
 * @example
 * <CardFooter><span>6 de 9 esta semana</span><Button variant="ghost" icon={ArrowRight} iconPosition="end">Ver todas</Button></CardFooter>
 */
export function CardFooter({ className, children, ref, ...rest }: CardFooterProps) {
  const inset = useInsetClass();
  return (
    <div
      ref={ref}
      data-card-footer=""
      className={cx(
        'mt-auto flex flex-wrap items-center justify-between gap-card-footer-gap border-t-(length:--ds-card-footer-border-width) border-solid border-card-footer-border',
        'pt-card-footer-padding-top pb-card-footer-padding-bottom text-card-footer-typography text-card-footer-text',
        inset,
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
