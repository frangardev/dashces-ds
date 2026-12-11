import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { Mail, Phone } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { Timeline, timelineMeta, type TimelineItem } from './index';

const items: TimelineItem[] = [
  {
    id: '1',
    icon: Phone,
    title: 'Llamada con Andrea Ruiz',
    description: 'Revisará la propuesta.',
    time: 'Hoy · 11:30',
    dateTime: '2026-12-11T11:30',
  },
  { id: '2', icon: Mail, title: 'Seguimiento vencido', time: 'Ayer', tone: 'danger' },
];

describe('Timeline', () => {
  it('renderiza los eventos como lista ordenada con nombre', () => {
    render(<Timeline items={items} label="Actividad de Nova Logística" />);
    const list = screen.getByRole('list', { name: 'Actividad de Nova Logística' });
    expect(list.tagName).toBe('OL');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Hoy · 11:30')).toHaveAttribute('datetime', '2026-12-11T11:30');
    expect(screen.getByText('Revisará la propuesta.')).toBeInTheDocument();
    expect(screen.getAllByTestId('timeline-line')).toHaveLength(1);
  });

  it('el tono danger solo cambia el ícono', () => {
    render(<Timeline items={items} label="Actividad" />);
    const [first, second] = screen.getAllByRole('listitem');
    expect(first).toHaveAttribute('data-tone', 'default');
    expect(second).toHaveAttribute('data-tone', 'danger');
    expect(second!.querySelector('.text-timeline-marker-icon-danger')).not.toBeNull();
    expect(screen.getByText('Seguimiento vencido').className).toContain('text-timeline-title-text');
  });

  it('vacío muestra el mensaje', () => {
    const ref = createRef<HTMLElement>();
    render(<Timeline ref={ref} items={[]} label="Actividad" emptyMessage="Todavía no hay actividad." className="extra" />);
    expect(screen.queryByRole('list')).toBeNull();
    expect(ref.current).toHaveTextContent('Todavía no hay actividad.');
    expect(ref.current?.className).toContain('extra');
  });

  it('vacío con el mensaje por defecto', () => {
    render(<Timeline items={[]} label="Actividad" />);
    expect(screen.getByText('Sin actividad registrada.')).toBeInTheDocument();
  });

  it('muchos eventos', () => {
    const many = Array.from({ length: 50 }, (_, i) => ({ id: String(i), icon: Mail, title: `Correo ${i}`, time: `${i} nov` }));
    render(<Timeline items={many} label="Actividad" />);
    expect(screen.getAllByRole('listitem')).toHaveLength(50);
    expect(screen.getAllByTestId('timeline-line')).toHaveLength(49);
  });

  it('la metadata describe Timeline', () => {
    expect(timelineMeta.name).toBe('Timeline');
  });
});
