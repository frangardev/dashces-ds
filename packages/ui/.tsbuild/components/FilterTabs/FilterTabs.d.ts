import { type HTMLAttributes } from 'react';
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
/** Formatea un conteo en español de México. */
export declare function formatCount(count: number): string;
/**
 * Pestañas de filtro con conteo para listas y tablas ("En proceso 12"). Una sola activa.
 * Cada pestaña es un botón con `aria-pressed`; se recorren con Tab y se activan con Enter o Espacio.
 *
 * @example
 * <FilterTabs aria-label="Filtrar por estado" tabs={[{ value: 'todas', label: 'Todas', count: 48 }]} />
 */
export declare function FilterTabs<T extends string = string>({
  tabs,
  value,
  defaultValue,
  onValueChange,
  className,
  ...rest
}: FilterTabsProps<T>): import('react').JSX.Element;
