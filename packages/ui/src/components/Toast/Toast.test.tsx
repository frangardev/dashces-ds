import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Toast, ToastProvider, toastMeta, useToast, type ToastApi } from './index';

describe('Toast', () => {
  it('renderiza con props mínimas como status sin botones', () => {
    render(<Toast title="Recordatorio creado" />);
    const toast = screen.getByRole('status');
    expect(toast).toHaveAttribute('data-tone', 'default');
    expect(toast).toHaveAttribute('aria-atomic', 'true');
    expect(within(toast).queryByRole('button')).toBeNull();
  });

  it('danger es alerta con ícono danger', () => {
    render(<Toast tone="danger" title="No se pudo guardar" description="Inténtalo de nuevo." />);
    const alert = screen.getByRole('alert');
    expect(alert.querySelector('svg')?.getAttribute('class')).toContain('text-toast-icon-danger');
    expect(screen.getByText('Inténtalo de nuevo.')).toBeInTheDocument();
  });

  it('acción y cerrar', async () => {
    const onClick = vi.fn();
    const onDismiss = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <Toast
        tone="success"
        title="Tarea completada"
        action={{ label: 'Deshacer', onClick }}
        onDismiss={onDismiss}
        closeLabel="Cerrar"
        onKeyDown={onKeyDown}
        className="extra"
      />,
    );
    expect(screen.getByRole('status').className).toContain('extra');
    await userEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onDismiss).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(onDismiss).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(screen.getByRole('status'), { key: 'Escape' });
    expect(onDismiss).toHaveBeenCalledTimes(3);
    fireEvent.keyDown(screen.getByRole('status'), { key: 'Enter' });
    expect(onDismiss).toHaveBeenCalledTimes(3);
    expect(onKeyDown).toHaveBeenCalledTimes(2);
  });

  it('acción sin onDismiss y Escape sin onDismiss', async () => {
    const onClick = vi.fn();
    render(<Toast title="Hecho" action={{ label: 'Ver', onClick }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Ver' }));
    fireEvent.keyDown(screen.getByRole('status'), { key: 'Escape' });
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('ToastProvider / useToast', () => {
  afterEach(() => vi.useRealTimers());

  let api: ToastApi;
  function Grab() {
    api = useToast();
    return null;
  }
  const setup = (props: { duration?: number; max?: number; label?: string } = {}) =>
    render(
      <ToastProvider {...props}>
        <Grab />
      </ToastProvider>,
    );

  it('useToast fuera del provider lanza un error claro', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Grab />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });

  it('muestra, cierra por id y limita la pila', () => {
    setup({ max: 2, label: 'Avisos' });
    const region = screen.getByRole('region', { name: 'Avisos' });
    let first = '';
    act(() => {
      first = api.toast({ title: 'Uno' });
      api.toast({ title: 'Dos' });
      api.toast({ title: 'Tres' });
    });
    expect(within(region).queryByText('Uno')).toBeNull();
    expect(within(region).getAllByRole('status')).toHaveLength(2);
    act(() => api.dismiss(first));
    expect(within(region).getAllByRole('status')).toHaveLength(2);
    const ids: string[] = [];
    act(() => {
      ids.push(api.toast({ title: 'Cuatro' }));
    });
    act(() => api.dismiss(ids[0]!));
    expect(within(region).queryByText('Cuatro')).toBeNull();
  });

  it('se cierra solo tras la duración y se pausa con el mouse', () => {
    vi.useFakeTimers();
    setup({ duration: 1000 });
    const region = screen.getByRole('region', { name: 'Notificaciones' });
    act(() => void api.toast({ title: 'Guardado' }));
    act(() => vi.advanceTimersByTime(600));
    fireEvent.mouseEnter(region);
    act(() => vi.advanceTimersByTime(5000));
    expect(within(region).getByText('Guardado')).toBeInTheDocument();
    fireEvent.mouseLeave(region);
    act(() => vi.advanceTimersByTime(300));
    expect(within(region).getByText('Guardado')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(200));
    expect(within(region).queryByText('Guardado')).toBeNull();
  });

  it('se pausa con el foco dentro', () => {
    vi.useFakeTimers();
    setup({ duration: 1000 });
    const region = screen.getByRole('region', { name: 'Notificaciones' });
    act(() => void api.toast({ title: 'Guardado' }));
    const close = within(region).getByRole('button', { name: 'Cerrar aviso' });
    act(() => close.focus());
    act(() => vi.advanceTimersByTime(5000));
    expect(within(region).getByText('Guardado')).toBeInTheDocument();
    // Foco que se mueve dentro de la región no reanuda.
    fireEvent.blur(close, { relatedTarget: region });
    act(() => vi.advanceTimersByTime(5000));
    expect(within(region).getByText('Guardado')).toBeInTheDocument();
    act(() => close.blur());
    act(() => vi.advanceTimersByTime(1000));
    expect(within(region).queryByText('Guardado')).toBeNull();
  });

  it('danger y duration Infinity no se cierran solos; duration propia sí', () => {
    vi.useFakeTimers();
    setup({ duration: 1000 });
    act(() => {
      api.toast({ title: 'Error', tone: 'danger' });
      api.toast({ title: 'Fijo', duration: Infinity });
      api.toast({ title: 'Rápido', duration: 100 });
    });
    act(() => vi.advanceTimersByTime(60000));
    expect(screen.getByRole('alert')).toHaveTextContent('Error');
    expect(screen.getByText('Fijo')).toBeInTheDocument();
    expect(screen.queryByText('Rápido')).toBeNull();
  });

  it('cerrar un aviso con el foco dentro reanuda los demás', async () => {
    vi.useFakeTimers();
    setup({ duration: 1000 });
    act(() => {
      api.toast({ title: 'Error', tone: 'danger' });
      api.toast({ title: 'Guardado' });
    });
    const close = within(screen.getByRole('alert')).getByRole('button', { name: 'Cerrar aviso' });
    act(() => close.focus());
    act(() => close.click());
    act(() => vi.advanceTimersByTime(10));
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByText('Guardado')).toBeNull();
  });

  it('la metadata describe Toast', () => {
    expect(toastMeta.accessibility.role).toMatch(/alert/);
  });
});
