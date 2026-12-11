import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ArrowUpRight } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { RecordTable, recordTableMeta, type RecordTableColumn } from './index';

interface Row {
  id: string;
  name: string;
  amount: number;
}
const rows: Row[] = [
  { id: 'nova', name: 'Nova Logística', amount: 120000 },
  { id: 'pago', name: 'Pago Claro', amount: 240000 },
  { id: 'aula', name: 'Aula Norte', amount: 0 },
];
const columns: RecordTableColumn<Row>[] = [
  { id: 'empresa', header: 'Empresa', rowHeader: true, cell: (r) => r.name },
  { id: 'monto', header: 'Monto', align: 'end', cell: (r) => `$${r.amount.toLocaleString('es-MX')}` },
  { id: 'notas', header: 'Notas', hideHeader: true, cell: () => '—' },
];
const base = { caption: 'Empresas', columns, rows, getRowId: (r: Row) => r.id, getRowLabel: (r: Row) => r.name };

describe('RecordTable', () => {
  it('renderiza con props mínimas', () => {
    render(<RecordTable caption="Empresas" columns={columns} rows={rows} getRowId={(r) => r.id} />);
    const table = screen.getByRole('table', { name: 'Empresas' });
    expect(screen.getByRole('region', { name: 'Empresas' })).toHaveAttribute('tabindex', '0');
    expect(within(table).getAllByRole('row')).toHaveLength(4);
    expect(within(table).getAllByRole('columnheader')).toHaveLength(3);
    expect(within(table).getByRole('rowheader', { name: 'Nova Logística' })).toBeInTheDocument();
    expect(within(table).queryByRole('checkbox')).toBeNull();
    expect(within(table).queryByRole('button')).toBeNull();
  });

  it('alinea al final y oculta encabezados visualmente', () => {
    render(<RecordTable {...base} />);
    expect(screen.getByRole('columnheader', { name: 'Monto' }).className).toContain('text-end');
    expect(screen.getByText('$240,000').className).toContain('tabular-nums');
    expect(screen.getByText('Notas').className).toContain('sr-only');
  });

  it('selección no controlada: fila, todas y ninguna', async () => {
    const onSelectionChange = vi.fn();
    render(<RecordTable {...base} selectable onSelectionChange={onSelectionChange} />);
    const all = screen.getByRole('checkbox', { name: 'Seleccionar todas' });
    await userEvent.click(screen.getByRole('checkbox', { name: 'Seleccionar Pago Claro' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['pago']);
    expect(all).toHaveProperty('indeterminate', true);
    expect(screen.getByRole('checkbox', { name: 'Seleccionar Pago Claro' }).closest('tr')?.className).toContain(
      'bg-record-table-row-background-selected',
    );
    await userEvent.click(all);
    expect(onSelectionChange).toHaveBeenLastCalledWith(['pago', 'nova', 'aula']);
    expect(all).toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Seleccionar Nova Logística' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['pago', 'aula']);
    await userEvent.click(all);
    await userEvent.click(all);
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);
  });

  it('selección controlada: no cambia sin el padre y conserva ids ocultos', async () => {
    const onSelectionChange = vi.fn();
    render(
      <RecordTable {...base} rows={rows.slice(0, 2)} selectable selectedIds={['aula', 'nova']} onSelectionChange={onSelectionChange} />,
    );
    const nova = screen.getByRole('checkbox', { name: 'Seleccionar Nova Logística' });
    expect(nova).toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Seleccionar todas' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['aula', 'nova', 'pago']);
    await userEvent.click(nova);
    expect(onSelectionChange).toHaveBeenLastCalledWith(['aula']);
    expect(nova).toBeChecked();
  });

  it('defaultSelectedIds y etiqueta por id cuando falta getRowLabel', () => {
    render(
      <RecordTable
        caption="Empresas"
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        selectable
        defaultSelectedIds={['aula']}
        selectAllLabel="Todas"
      />,
    );
    expect(screen.getByRole('checkbox', { name: 'Seleccionar aula' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Todas' })).toBeInTheDocument();
  });

  it('acción por fila con nombre propio', async () => {
    const onAction = vi.fn();
    render(<RecordTable {...base} rowAction={{ icon: ArrowUpRight, label: (r) => `Abrir ${r.name}`, onAction }} actionsLabel="Abrir" />);
    expect(screen.getByRole('columnheader', { name: 'Abrir' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Abrir Aula Norte' }));
    expect(onAction).toHaveBeenCalledWith(rows[2]);
  });

  it('vacía: mensaje que ocupa todas las columnas y casilla deshabilitada', () => {
    render(<RecordTable {...base} rows={[]} selectable rowAction={{ icon: ArrowUpRight, label: () => 'Abrir', onAction: vi.fn() }} />);
    const cell = screen.getByRole('cell', { name: 'No hay registros que mostrar.' });
    expect(cell).toHaveAttribute('colspan', '5');
    expect(screen.getByText('No hay registros que mostrar.').className).toContain('sticky');
    const all = screen.getByRole('checkbox', { name: 'Seleccionar todas' });
    expect(all).toBeDisabled();
    expect(all).not.toBeChecked();
  });

  it('vacía con contenido propio', () => {
    render(<RecordTable {...base} rows={[]} empty={<strong>Ninguna empresa coincide</strong>} className="extra" />);
    expect(screen.getByText('Ninguna empresa coincide').tagName).toBe('STRONG');
    expect(screen.getByRole('region').className).toContain('extra');
  });

  it('muchas filas', () => {
    const many = Array.from({ length: 200 }, (_, i) => ({ id: `e${i}`, name: `Empresa ${i}`, amount: i }));
    render(<RecordTable {...base} rows={many} />);
    expect(screen.getAllByRole('row')).toHaveLength(201);
  });

  it('la metadata describe RecordTable', () => {
    expect(recordTableMeta.colorRules.danger).toMatch(/vencido/);
  });
});
