import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Toast, ToastProvider, useToast } from './Toast';

const meta = {
  title: 'Compuestos/Toast',
  component: Toast,
  subcomponents: { ToastProvider },
  args: { title: 'Tarea completada', description: 'Llamada de diagnóstico · Pago Claro' },
  argTypes: { tone: { control: 'inline-radio', options: ['default', 'success', 'danger'] } },
  decorators: [(Story) => <div className="max-w-widget">{Story()}</div>],
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {
  args: { tone: 'success' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Tarea completada');
  },
};

export const Info: Story = { args: { tone: 'default', title: 'Propuesta enviada', description: 'Nova Logística recibió el correo.' } };

export const Danger: Story = {
  args: { tone: 'danger', title: 'No se pudo guardar', description: 'Revisa tu conexión e inténtalo de nuevo.', onDismiss: fn() },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('No se pudo guardar');
    await userEvent.click(canvas.getByRole('button', { name: 'Cerrar aviso' }));
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  },
};

export const WithUndo: Story = {
  args: { tone: 'success', action: { label: 'Deshacer', onClick: fn() }, onDismiss: fn() },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Deshacer' }));
    await expect(args.action?.onClick).toHaveBeenCalledOnce();
    await expect(args.onDismiss).toHaveBeenCalledOnce();
  },
};

export const LongText: Story = {
  args: {
    tone: 'success',
    title: 'Se actualizaron 48 empresas del segmento de logística y transporte',
    description: 'Los cambios de etapa se registraron en el historial de cada oportunidad y se notificó a sus responsables.',
    onDismiss: fn(),
  },
};

const undo = fn();

function Demo() {
  const { toast } = useToast();
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        onClick={() =>
          toast({
            title: 'Tarea completada',
            description: 'Llamada de diagnóstico',
            tone: 'success',
            action: { label: 'Deshacer', onClick: undo },
          })
        }
      >
        Completar tarea
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ title: 'No se pudo guardar', description: 'Inténtalo de nuevo.', tone: 'danger' })}
      >
        Simular error
      </Button>
      <Button variant="secondary" onClick={() => toast({ title: 'Recordatorio creado', duration: 300 })}>
        Aviso corto
      </Button>
    </div>
  );
}

export const WithProvider: Story = {
  render: () => (
    <ToastProvider>
      <Demo />
    </ToastProvider>
  ),
  play: async ({ canvas, userEvent, canvasElement }) => {
    undo.mockClear();
    const region = within(canvasElement.ownerDocument.body).getByRole('region', { name: 'Notificaciones' });
    await userEvent.click(canvas.getByRole('button', { name: 'Completar tarea' }));
    await expect(within(region).getByRole('status')).toHaveTextContent('Tarea completada');
    await userEvent.click(within(region).getByRole('button', { name: 'Deshacer' }));
    await expect(undo).toHaveBeenCalledOnce();
    await waitFor(() => expect(within(region).queryByRole('status')).toBeNull());

    // Los errores no se cierran solos; Escape los cierra con el foco dentro.
    await userEvent.click(canvas.getByRole('button', { name: 'Simular error' }));
    const close = within(region).getByRole('button', { name: 'Cerrar aviso' });
    close.focus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(region).queryByRole('alert')).toBeNull());

    // Un aviso con duración corta se cierra solo.
    await userEvent.click(canvas.getByRole('button', { name: 'Aviso corto' }));
    await expect(within(region).getByRole('status')).toHaveTextContent('Recordatorio creado');
    await waitFor(() => expect(within(region).queryByRole('status')).toBeNull(), { timeout: 2000 });
  },
};
