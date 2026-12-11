import type { HTMLAttributes, ReactNode, Ref } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cx } from '../../utils/cx';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Qué pasa, en una frase corta ("Sin tareas para hoy", "Ninguna empresa coincide"). Obligatorio. */
  title: string;
  /** Por qué está vacío o qué hacer ahora ("Prueba con otro filtro o agrega una empresa."). */
  description?: ReactNode;
  /** Ícono de `lucide-react` que ilustra el contenido que falta (decorativo). */
  icon?: LucideIcon;
  /** Acción para salir del vacío: un `Button` ("Agregar empresa") o `Button` ghost ("Quitar filtros"). */
  action?: ReactNode;
  /**
   * Tamaño. `md` para vistas y tarjetas; `compact` dentro de tablas, columnas o listas.
   * @default 'md'
   */
  size?: 'md' | 'compact';
  /**
   * Nivel del encabezado del título.
   * @default 3
   */
  headingLevel?: 2 | 3 | 4;
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Mensaje para una lista, tabla o vista sin datos: ícono, título, explicación y una acción.
 *
 * @example
 * <EmptyState icon={Building2} title="Ninguna empresa coincide" description="Prueba con otro filtro." action={<Button variant="secondary">Quitar filtros</Button>} />
 */
export function EmptyState({
  title,
  description,
  icon: Icon,
  action,
  size = 'md',
  headingLevel = 3,
  className,
  ref,
  ...rest
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as 'h3';
  return (
    <div
      ref={ref}
      data-size={size}
      className={cx(
        'flex flex-col items-center gap-empty-state-gap px-empty-state-padding-x text-center',
        size === 'compact' ? 'py-empty-state-padding-y-compact' : 'py-empty-state-padding-y',
        className,
      )}
      {...rest}
    >
      {Icon && (
        <span className="grid size-empty-state-icon-circle-size shrink-0 place-items-center rounded-pill bg-empty-state-icon-background text-empty-state-icon-color">
          <Icon aria-hidden="true" className="size-empty-state-icon-size stroke-(length:--ds-empty-state-icon-stroke-width)" />
        </span>
      )}
      <div>
        <Heading className="text-empty-state-title-typography text-empty-state-title-text">{title}</Heading>
        {description !== undefined && (
          <p className="text-empty-state-description-typography text-empty-state-description-text">{description}</p>
        )}
      </div>
      {action !== undefined && <div className="flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}
