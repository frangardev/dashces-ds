import { useState, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { focusRing } from '../../utils/styles';

/** Un filtro con su conteo. */
export interface FilterTab<T extends string = string> {
  /** Valor del filtro. */
  value: T;
  /** Texto visible: "Todas", "En proceso", "Clientes". */
  label: string;
  /** Número de elementos que muestra el filtro. Se formatea en español de México (1,234). */
  count?: number;
}

export interface FilterTabsProps<T extends string = string> extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Filtros en orden. El primero suele ser "Todas". */
  tabs: FilterTab<T>[];
  /** Filtro activo (controlado). */
  value?: T;
  /** Filtro inicial si no es controlado. Por defecto, el primero. */
  defaultValue?: T;
  /** Se llama con el filtro nuevo al elegir uno distinto. */
  onValueChange?: (value: T) => void;
  /** Nombre accesible del grupo ("Filtrar por estado"). Obligatorio. */
  'aria-label': string;
}

const formatter = new Intl.NumberFormat('es-MX');

/** Formatea un conteo en español de México. */
export function formatCount(count: number): string {
  return formatter.format(count);
}

/**
 * Pestañas de filtro con conteo para listas y tablas ("En proceso 12"). Una sola activa.
 * Cada pestaña es un botón con `aria-pressed`; se recorren con Tab y se activan con Enter o Espacio.
 *
 * @example
 * <FilterTabs aria-label="Filtrar por estado" tabs={[{ value: 'todas', label: 'Todas', count: 48 }]} />
 */
export function FilterTabs<T extends string = string>({
  tabs,
  value,
  defaultValue,
  onValueChange,
  className,
  ...rest
}: FilterTabsProps<T>) {
  const [inner, setInner] = useState<T | undefined>(defaultValue ?? tabs[0]?.value);
  const current = value !== undefined ? value : inner;
  return (
    <div role="group" className={cx('flex flex-wrap gap-filter-tabs-gap', className)} {...rest}>
      {tabs.map((tab) => {
        const active = tab.value === current;
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={active}
            onClick={() => {
              if (value === undefined) setInner(tab.value);
              if (!active) onValueChange?.(tab.value);
            }}
            className={cx(
              'inline-flex h-filter-tabs-tab-height cursor-pointer items-center gap-filter-tabs-tab-gap whitespace-nowrap rounded-filter-tabs-tab-radius px-filter-tabs-tab-padding-x',
              'border-solid border-(length:--ds-filter-tabs-tab-border-width) text-filter-tabs-tab-typography transition-colors duration-(--ds-duration-fast) ease-standard',
              active
                ? 'border-filter-tabs-active-border bg-filter-tabs-active-background text-filter-tabs-active-text'
                : 'border-filter-tabs-tab-border bg-filter-tabs-tab-background text-filter-tabs-tab-text hover:bg-filter-tabs-tab-background-hover hover:text-filter-tabs-tab-text-hover',
              focusRing,
            )}
          >
            {tab.label}
            {tab.count !== undefined && ' '}
            {tab.count !== undefined && (
              <span className={cx('tabular-nums', active ? 'text-filter-tabs-active-count' : 'text-filter-tabs-tab-count')}>
                {formatCount(tab.count)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
