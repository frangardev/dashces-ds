import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../utils/cx';

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Título de la página ("Métricas", "Empresas"). Es el encabezado principal. Obligatorio. */
  title: ReactNode;
  /** Texto bajo el título: el periodo o el alcance de los datos ("Últimos 3 meses · 40 empresas"). */
  description?: ReactNode;
  /** Controles de la página a la derecha: `SegmentedControl` de periodo, `Button` primario. Bajan de línea si no caben. */
  actions?: ReactNode;
  /**
   * Nivel del encabezado. Una página tiene un solo `h1`.
   * @default 1
   */
  headingLevel?: 1 | 2;
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLElement>;
}

/**
 * Encabezado de una vista: título grande, descripción y acciones de la página.
 *
 * @example
 * <PageHeader
 *   title="Métricas"
 *   description="Datos de los últimos 3 meses."
 *   actions={<SegmentedControl aria-label="Periodo" options={…} />}
 * />
 */
export function PageHeader({ title, description, actions, headingLevel = 1, className, ref, ...rest }: PageHeaderProps) {
  const Heading = `h${headingLevel}` as 'h1';
  return (
    <header
      ref={ref}
      className={cx(
        'flex flex-wrap items-end justify-between gap-x-page-header-gap-x gap-y-page-header-gap-y px-page-header-padding-x pt-page-header-padding-top pb-page-header-padding-bottom',
        className,
      )}
      {...rest}
    >
      <div className="flex min-w-0 flex-col wrap-break-word gap-page-header-description-gap">
        <Heading className="text-page-header-title-typography text-page-header-title-text">{title}</Heading>
        {description !== undefined && (
          <p className="text-page-header-description-typography text-page-header-description-text">{description}</p>
        )}
      </div>
      {actions !== undefined && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
