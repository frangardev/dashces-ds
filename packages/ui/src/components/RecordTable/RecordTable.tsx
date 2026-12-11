import { useState, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cx } from '../../utils/cx';
import { focusRing } from '../../utils/styles';
import { Checkbox } from '../Checkbox/Checkbox';
import { IconButton } from '../IconButton/IconButton';

/** Definición de una columna. */
export interface RecordTableColumn<T> {
  /** Identificador único de la columna ("empresa", "estado"). */
  id: string;
  /** Texto del encabezado ("Empresa", "Última actividad"). También lo leen los lectores de pantalla. */
  header: string;
  /** Oculta el encabezado visualmente; sigue disponible para lectores de pantalla. */
  hideHeader?: boolean;
  /** Contenido de la celda para una fila: texto, `StatusLabel`, `SignalBadge`, `Avatar` + nombre. */
  cell: (row: T) => ReactNode;
  /**
   * Alineación. `end` para montos y cifras.
   * @default 'start'
   */
  align?: 'start' | 'end';
  /** La celda identifica la fila (normalmente el nombre de la empresa): se marca como encabezado de fila. */
  rowHeader?: boolean;
}

/** Acción por fila: un `IconButton` al final de cada fila ("Abrir Nova Logística"). */
export interface RecordTableRowAction<T> {
  /** Ícono de `lucide-react` (`ArrowUpRight` para abrir). */
  icon: LucideIcon;
  /** Nombre accesible del botón para cada fila: `(row) => \`Abrir ${row.nombre}\``. */
  label: (row: T) => string;
  /** Se llama con la fila al pulsar el botón. */
  onAction: (row: T) => void;
}

export interface RecordTableProps<T> {
  /** Qué lista la tabla ("Empresas"). Es su nombre accesible (caption oculto). Obligatorio. */
  caption: string;
  /** Columnas, en orden. Obligatorio. */
  columns: RecordTableColumn<T>[];
  /** Filas a mostrar (ya filtradas y paginadas). Obligatorio. */
  rows: T[];
  /** Devuelve un id estable y único por fila. Obligatorio. */
  getRowId: (row: T) => string;
  /** Nombre legible de la fila para las casillas ("Seleccionar Nova Logística"). Por defecto, su id. */
  getRowLabel?: (row: T) => string;
  /**
   * Agrega una columna de casillas para seleccionar filas, con "Seleccionar todas" en el encabezado.
   * @default false
   */
  selectable?: boolean;
  /** Ids seleccionados (modo controlado). */
  selectedIds?: string[];
  /** Ids seleccionados al inicio (modo no controlado). */
  defaultSelectedIds?: string[];
  /** Se llama con la nueva lista de ids seleccionados. */
  onSelectionChange?: (ids: string[]) => void;
  /**
   * Texto de la casilla del encabezado.
   * @default 'Seleccionar todas'
   */
  selectAllLabel?: string;
  /** Acción al final de cada fila. */
  rowAction?: RecordTableRowAction<T>;
  /**
   * Encabezado (oculto) de la columna de acciones.
   * @default 'Acciones'
   */
  actionsLabel?: string;
  /**
   * Contenido cuando `rows` está vacío: texto o un `EmptyState` compacto.
   * @default 'No hay registros que mostrar.'
   */
  empty?: ReactNode;
  /** Clases del contenedor con scroll. */
  className?: string;
}

const cellPad = 'px-record-table-cell-padding-x first:ps-record-table-edge-padding-start last:pe-record-table-edge-padding-end';

/**
 * Tabla de registros con columnas configurables, selección de filas, acción por fila y estado vacío.
 * En pantallas angostas se desplaza en horizontal dentro de su propio contenedor.
 *
 * @example
 * <RecordTable caption="Empresas" rows={empresas} getRowId={(e) => e.id} getRowLabel={(e) => e.nombre}
 *   columns={[{ id: 'empresa', header: 'Empresa', rowHeader: true, cell: (e) => e.nombre }]}
 *   selectable rowAction={{ icon: ArrowUpRight, label: (e) => `Abrir ${e.nombre}`, onAction: abrir }} />
 */
export function RecordTable<T>({
  caption,
  columns,
  rows,
  getRowId,
  getRowLabel,
  selectable = false,
  selectedIds,
  defaultSelectedIds = [],
  onSelectionChange,
  selectAllLabel = 'Seleccionar todas',
  rowAction,
  actionsLabel = 'Acciones',
  empty = 'No hay registros que mostrar.',
  className,
}: RecordTableProps<T>) {
  const [internal, setInternal] = useState<string[]>(defaultSelectedIds);
  const selected = selectedIds ?? internal;
  const setSelected = (ids: string[]) => {
    if (selectedIds === undefined) setInternal(ids);
    onSelectionChange?.(ids);
  };

  const visibleIds = rows.map(getRowId);
  const selectedVisible = visibleIds.filter((id) => selected.includes(id));
  const allSelected = visibleIds.length > 0 && selectedVisible.length === visibleIds.length;
  const someSelected = selectedVisible.length > 0 && !allSelected;

  const toggleAll = () =>
    setSelected(allSelected ? selected.filter((id) => !visibleIds.includes(id)) : [...new Set([...selected, ...visibleIds])]);
  const toggleRow = (id: string, checked: boolean) => setSelected(checked ? [...selected, id] : selected.filter((s) => s !== id));

  const columnCount = columns.length + (selectable ? 1 : 0) + (rowAction ? 1 : 0);
  const headerCell = cx(
    cellPad,
    'py-record-table-header-padding-y text-start align-middle whitespace-nowrap text-record-table-header-typography text-record-table-header-text',
  );
  const bodyCell = cx(cellPad, 'py-record-table-cell-padding-y align-middle whitespace-nowrap');
  const rowBorder = 'border-b-(length:--ds-record-table-border-width) border-solid border-record-table-border';

  return (
    <div role="region" aria-label={caption} tabIndex={0} className={cx('relative w-full overflow-x-auto', focusRing, className)}>
      <table className="w-max min-w-full border-collapse text-record-table-cell-typography text-record-table-cell-text">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className={rowBorder}>
            {selectable && (
              <th scope="col" className={cx(headerCell, 'w-0')}>
                <Checkbox
                  label={selectAllLabel}
                  hideLabel
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={rows.length === 0}
                  onCheckedChange={toggleAll}
                />
              </th>
            )}
            {columns.map((col) => (
              <th key={col.id} scope="col" className={cx(headerCell, col.align === 'end' && 'text-end')}>
                {col.hideHeader ? <span className="sr-only">{col.header}</span> : col.header}
              </th>
            ))}
            {rowAction && (
              <th scope="col" className={cx(headerCell, 'w-0')}>
                <span className="sr-only">{actionsLabel}</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columnCount} className="p-0 text-text-muted">
                {/* Pegado al inicio visible: centrado sobre una tabla más ancha que la pantalla quedaría fuera de vista. */}
                <div className="sticky start-0 w-fit px-record-table-edge-padding-start py-record-table-empty-padding-y">{empty}</div>
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const id = getRowId(row);
              const isSelected = selected.includes(id);
              return (
                <tr
                  key={id}
                  className={cx(
                    rowBorder,
                    'last:border-b-0 transition-colors duration-(--ds-duration-fast) ease-standard hover:bg-record-table-row-background-hover',
                    isSelected && 'bg-record-table-row-background-selected',
                  )}
                >
                  {selectable && (
                    <td className={cx(bodyCell, 'w-0')}>
                      <Checkbox
                        label={`Seleccionar ${getRowLabel?.(row) ?? id}`}
                        hideLabel
                        checked={isSelected}
                        onCheckedChange={(checked) => toggleRow(id, checked)}
                      />
                    </td>
                  )}
                  {columns.map((col) => {
                    const Cell = col.rowHeader ? 'th' : 'td';
                    return (
                      <Cell
                        key={col.id}
                        scope={col.rowHeader ? 'row' : undefined}
                        className={cx(
                          bodyCell,
                          'text-record-table-cell-typography',
                          col.align === 'end' ? 'text-end tabular-nums' : 'text-start',
                        )}
                      >
                        {col.cell(row)}
                      </Cell>
                    );
                  })}
                  {rowAction && (
                    <td className={cx(bodyCell, 'w-0')}>
                      <IconButton icon={rowAction.icon} label={rowAction.label(row)} size="sm" onClick={() => rowAction.onAction(row)} />
                    </td>
                  )}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
