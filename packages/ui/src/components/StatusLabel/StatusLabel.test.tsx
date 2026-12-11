import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusLabel, statusLabels, type CompanyStatus } from './index';

describe('StatusLabel', () => {
  it.each(Object.entries(statusLabels) as [CompanyStatus, string][])('%s muestra "%s" y un punto decorativo', (status, text) => {
    const { container } = render(<StatusLabel status={status} />);
    expect(screen.getByText(text)).toBeInTheDocument();
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute('data-status', status);
    expect(root.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('acepta un texto propio', () => {
    render(<StatusLabel status="client" label="Clientes" />);
    expect(screen.getByText('Clientes')).toBeInTheDocument();
  });

  it('el cliente lleva halo y sin contacto lleva anillo', () => {
    const { container, rerender } = render(<StatusLabel status="client" />);
    expect(container.querySelector('[aria-hidden]')!.className).toContain('ring-status-label-client-halo');
    rerender(<StatusLabel status="no-contact" />);
    expect(container.querySelector('[aria-hidden]')!.className).toContain('border-status-label-no-contact-ring');
  });
});
