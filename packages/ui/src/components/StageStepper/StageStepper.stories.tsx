import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { StageStepper, type Stage } from './StageStepper';

const stages: Stage[] = [
  { id: 'identificada', label: 'Identificada' },
  { id: 'con-contacto', label: 'Con contacto' },
  { id: 'contactada', label: 'Contactada' },
  { id: 'conversacion', label: 'Conversación' },
  { id: 'diagnostico', label: 'Diagnóstico' },
  { id: 'propuesta', label: 'Propuesta' },
  { id: 'ganada', label: 'Ganada' },
];

const meta = {
  title: 'Compuestos/StageStepper',
  component: StageStepper,
  args: { stages, current: 'diagnostico' },
  argTypes: { current: { control: 'select', options: stages.map((s) => s.id) } },
  decorators: [(Story) => <div className="rounded-card bg-surface p-5">{Story()}</div>],
} satisfies Meta<typeof StageStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InProgress: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Etapas de venta' });
    const items = within(list).getAllByRole('listitem');
    await expect(items).toHaveLength(7);
    await expect(items[4]).toHaveAttribute('aria-current', 'step');
    await expect(items[4]).toHaveTextContent('Diagnóstico, etapa actual');
    await expect(items[0]).toHaveTextContent('Identificada, completada');
    await expect(items[6]).toHaveTextContent('Ganada, pendiente');
  },
};

export const FirstStage: Story = { args: { current: 'identificada' } };

export const Won: Story = {
  args: { current: 'ganada' },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem').filter((li) => li.dataset.state === 'complete')).toHaveLength(6);
  },
};

export const Compact: Story = {
  args: { compact: true, current: 'propuesta' },
  decorators: [(Story) => <div className="max-w-column">{Story()}</div>],
  play: async ({ canvas }) => {
    // Las demás etapas se ocultan a la vista pero se siguen anunciando.
    await expect(canvas.getByText('Propuesta')).toBeVisible();
    await expect(canvas.getByText('Conversación')).toHaveClass('sr-only');
  },
};

export const ThreeStages: Story = {
  args: {
    stages: [
      { id: 'cotizada', label: 'Cotizada' },
      { id: 'aprobada', label: 'Aprobada' },
      { id: 'facturada', label: 'Facturada' },
    ],
    current: 'aprobada',
    label: 'Estado de la cotización',
  },
};

export const NoCurrent: Story = {
  args: { current: 'desconocida' },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('listitem', { current: 'step' })).toBeNull();
  },
};
