import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressBar, progressPercent } from './index';

describe('progressPercent', () => {
  it.each([
    [1, 6, 100 / 6],
    [0, 6, 0],
    [6, 6, 100],
    [9, 6, 100],
    [-2, 6, 0],
    [1, 0, 0],
    [Number.NaN, 6, 0],
    [1, Number.POSITIVE_INFINITY, 0],
  ])('%s de %s → %s', (value, max, expected) => {
    expect(progressPercent(value, max)).toBeCloseTo(expected);
  });
});

describe('ProgressBar', () => {
  it('expone el progreso con texto', () => {
    render(<ProgressBar label="Tareas de hoy" value={1} max={6} valueText="1 de 6 hechas" />);
    const bar = screen.getByRole('progressbar', { name: 'Tareas de hoy' });
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '6');
    expect(bar).toHaveAttribute('aria-valuenow', '1');
    expect(bar).toHaveAttribute('aria-valuetext', '1 de 6 hechas');
    expect(bar.style.getPropertyValue('--ds-progress')).toBe(`${progressPercent(1, 6)}%`);
    expect(screen.getByText('1 de 6 hechas')).toHaveAttribute('aria-hidden', 'true');
  });

  it('sin texto anuncia el porcentaje con max por defecto 100', () => {
    render(<ProgressBar label="Meta" value={70} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '70 %');
  });

  it('recorta valores fuera de rango y datos inválidos', () => {
    const { rerender } = render(<ProgressBar label="x" value={12} max={6} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '6');
    rerender(<ProgressBar label="x" value={Number.NaN} max={0} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '0');
    expect(screen.getByRole('progressbar').style.getPropertyValue('--ds-progress')).toBe('0%');
  });
});
