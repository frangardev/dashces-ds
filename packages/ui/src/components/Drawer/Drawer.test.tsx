import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Drawer, drawerMeta, type DrawerProps } from './index';

function Harness(props: Partial<DrawerProps> & { initial?: boolean }) {
  const { initial = false, onOpenChange, ...rest } = props;
  const [open, setOpen] = useState(initial);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir
      </button>
      <Drawer
        title="Nova Logística"
        {...rest}
        open={open}
        onOpenChange={(value) => {
          onOpenChange?.(value);
          setOpen(value);
        }}
      >
        <p>Contenido</p>
      </Drawer>
    </>
  );
}

describe('Drawer', () => {
  it('cerrado no muestra el diálogo', () => {
    render(<Harness />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('abre como diálogo modal con nombre y descripción', async () => {
    render(<Harness description="Logística · Monterrey" footer={<button type="button">Guardar</button>} className="extra" />);
    await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
    const dialog = screen.getByRole('dialog', { name: 'Nova Logística' });
    expect(dialog).toHaveAttribute('open');
    expect((dialog as HTMLDialogElement).matches(':modal')).toBe(true);
    expect(dialog).toHaveAccessibleDescription('Logística · Monterrey');
    expect(dialog.className).toContain('extra');
    expect(screen.getByRole('button', { name: 'Guardar' }).closest('footer')).not.toBeNull();
  });

  it('sale de la derecha por defecto y de la izquierda con side=start', () => {
    const { unmount } = render(<Harness initial />);
    expect(screen.getByRole('dialog')).toHaveAttribute('data-side', 'end');
    expect(screen.getByRole('dialog').className).toContain('ml-auto');
    unmount();
    render(<Harness initial side="start" />);
    expect(screen.getByRole('dialog')).toHaveAttribute('data-side', 'start');
    expect(screen.getByRole('dialog').className).toContain('mr-auto');
  });

  it('sin descripción ni pie', async () => {
    render(<Harness initial />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).not.toHaveAttribute('aria-describedby');
    expect(dialog.querySelector('footer')).toBeNull();
  });

  it('cierra con el botón, Escape y el velo', async () => {
    const onOpenChange = vi.fn();
    render(<Harness initial onOpenChange={onOpenChange} closeLabel="Cerrar panel" />);
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar panel' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole('dialog')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Abrir', hidden: true }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Abrir', hidden: true }));
    const dialog = screen.getByRole('dialog');
    fireEvent.click(screen.getByText('Contenido'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(dialog);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onOpenChange).toHaveBeenCalledTimes(3);
  });

  it('closeOnScrimClick={false} ignora el velo', () => {
    const onOpenChange = vi.fn();
    render(<Harness initial closeOnScrimClick={false} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole('dialog'));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('el evento cancel nativo cierra por el padre', () => {
    const onOpenChange = vi.fn();
    render(<Harness initial onOpenChange={onOpenChange} />);
    const dialog = screen.getByRole('dialog');
    const cancel = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('si el navegador lo cierra solo, sincroniza el estado', () => {
    const onOpenChange = vi.fn();
    render(
      <Drawer open onOpenChange={onOpenChange} title="Panel">
        x
      </Drawer>,
    );
    (screen.getByRole('dialog') as HTMLDialogElement).close();
    fireEvent(screen.getByText('x').closest('dialog')!, new Event('close'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('otras teclas no cierran', async () => {
    const onOpenChange = vi.fn();
    render(<Harness initial onOpenChange={onOpenChange} />);
    await userEvent.keyboard('a');
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('la metadata describe Drawer', () => {
    expect(drawerMeta.accessibility.role).toMatch(/dialog/);
  });
});
