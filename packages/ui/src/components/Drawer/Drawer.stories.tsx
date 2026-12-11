import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import { StageStepper } from '../StageStepper/StageStepper';
import { StatusLabel } from '../StatusLabel/StatusLabel';
import { Drawer, type DrawerProps } from './Drawer';

const meta = {
  title: 'Compuestos/Drawer',
  component: Drawer,
  args: {
    open: false,
    onOpenChange: fn(),
    title: 'Nova Logística',
    description: 'Logística · Monterrey',
    children: null,
  },
  argTypes: { children: { control: false }, footer: { control: false } },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

const stages = [
  { id: 'conversacion', label: 'Conversación' },
  { id: 'diagnostico', label: 'Diagnóstico' },
  { id: 'propuesta', label: 'Propuesta' },
  { id: 'ganada', label: 'Ganada' },
];

function Controlled({ onOpenChange, withForm = false, ...args }: DrawerProps & { withForm?: boolean }) {
  const [open, setOpen] = useState(false);
  const change = (value: boolean) => {
    onOpenChange(value);
    setOpen(value);
  };
  return (
    <>
      <Button onClick={() => change(true)}>Abrir Nova Logística</Button>
      <Drawer
        {...args}
        open={open}
        onOpenChange={change}
        footer={
          withForm ? (
            <>
              <Button variant="secondary" onClick={() => change(false)}>
                Cancelar
              </Button>
              <Button onClick={() => change(false)}>Guardar</Button>
            </>
          ) : undefined
        }
      >
        {withForm ? (
          <div className="flex flex-col gap-4">
            <Input label="Nombre de la oportunidad" defaultValue="Portal de clientes" />
            <Input label="Monto estimado" hint="Sin IVA, en pesos" defaultValue="120000" inputMode="numeric" />
          </div>
        ) : (
          <div className="flex flex-col gap-5 text-label text-text-muted">
            <StatusLabel status="in-progress" />
            <StageStepper stages={stages} current="propuesta" />
            <p>Próximo paso: enviar propuesta (venció ayer).</p>
          </div>
        )}
      </Drawer>
    </>
  );
}

export const Default: Story = {
  render: (args) => <Controlled {...args} />,
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole('button', { name: 'Abrir Nova Logística' });
    await userEvent.click(trigger);
    const dialog = await canvas.findByRole('dialog', { name: 'Nova Logística' });
    await expect(dialog).toHaveAccessibleDescription('Logística · Monterrey');
    await expect(canvas.getByRole('button', { name: 'Cerrar' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const WithForm: Story = {
  args: { title: 'Nueva oportunidad', description: 'Nova Logística' },
  render: (args) => <Controlled {...args} withForm />,
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Abrir Nova Logística' }));
    await canvas.findByRole('dialog', { name: 'Nueva oportunidad' });
    // El foco queda atrapado en el panel.
    await userEvent.tab();
    await expect(canvas.getByRole('textbox', { name: 'Nombre de la oportunidad' })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar' }));
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull());
  },
};

export const CloseButton: Story = {
  render: (args) => <Controlled {...args} />,
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Abrir Nova Logística' }));
    await canvas.findByRole('dialog');
    await userEvent.click(canvas.getByRole('button', { name: 'Cerrar' }));
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
  },
};

export const OpenByDefault: Story = {
  args: {
    open: true,
    title: 'Clínica Vértice de Especialidades Médicas del Norte',
    description: 'Salud · Guadalajara · Cliente desde 2024',
    children: (
      <p className="text-label text-text-muted">
        Un panel con título largo: el título se ajusta en varias líneas y el botón de cerrar se queda arriba a la derecha.
      </p>
    ),
  },
};

export const FromStart: Story = {
  args: {
    open: true,
    side: 'start',
    title: 'Menú',
    description: undefined,
    children: <p className="text-label text-text-muted">Navegación de pantallas angostas (AppShell).</p>,
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('dialog', { name: 'Menú' })).toHaveAttribute('data-side', 'start');
  },
};
