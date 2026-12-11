import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StageStepper, stageState, stageStepperMeta } from './index';

const stages = ['Identificada', 'Conversación', 'Propuesta', 'Ganada'].map((label) => ({ id: label.toLowerCase(), label }));

describe('stageState', () => {
  it('calcula el estado de cada etapa', () => {
    expect(stageState(0, 2)).toBe('complete');
    expect(stageState(2, 2)).toBe('current');
    expect(stageState(3, 2)).toBe('upcoming');
    expect(stageState(0, -1)).toBe('upcoming');
    expect(stageState(0, 0)).toBe('current');
  });
});

describe('StageStepper', () => {
  it('renderiza con props mínimas', () => {
    render(<StageStepper stages={stages} current="conversación" />);
    const list = screen.getByRole('list', { name: 'Etapas de venta' });
    const items = screen.getAllByRole('listitem');
    expect(list).toBeInTheDocument();
    expect(items.map((li) => li.dataset.state)).toEqual(['complete', 'current', 'upcoming', 'upcoming']);
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[0]).not.toHaveAttribute('aria-current');
  });

  it('acepta todas las props', () => {
    const ref = createRef<HTMLOListElement>();
    render(
      <StageStepper
        ref={ref}
        stages={stages}
        current="propuesta"
        label="Avance de Nova Logística"
        compact
        stateLabels={{ complete: 'hecha', current: 'actual', upcoming: 'por venir' }}
        className="extra"
      />,
    );
    expect(ref.current).toHaveAccessibleName('Avance de Nova Logística');
    expect(ref.current?.className).toContain('extra');
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Identificada, hecha');
    expect(items[2]).toHaveTextContent('Propuesta, actual');
    expect(items[3]).toHaveTextContent('Ganada, por venir');
    expect(screen.getByText('Identificada').className).toContain('sr-only');
    expect(screen.getByText('Propuesta').className).not.toContain('sr-only');
  });

  it('una sola etapa', () => {
    render(<StageStepper stages={[stages[0]!]} current="identificada" />);
    expect(screen.getByRole('listitem')).toHaveAttribute('data-state', 'current');
  });

  it('sin etapas no rompe', () => {
    render(<StageStepper stages={[]} current="x" />);
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });

  it('la metadata describe StageStepper', () => {
    expect(stageStepperMeta.accessibility.role).toMatch(/aria-current/);
  });
});
