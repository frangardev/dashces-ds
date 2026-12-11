import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Textarea } from './Textarea';

const meta = {
  title: 'Base/Textarea',
  component: Textarea,
  args: { label: 'Notas de la llamada', hint: 'Lo que acordaron y siguientes pasos', onChange: fn() },
  decorators: [(Story) => <div className="max-w-widget">{Story()}</div>],
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Error: Story = { args: { error: 'Escribe al menos una nota antes de cerrar la llamada' } };
export const Disabled: Story = { args: { disabled: true, defaultValue: 'Revisar alcance con Orbe Salud.' } };

export const Typing: Story = {
  play: async ({ canvas, userEvent }) => {
    const area = canvas.getByLabelText('Notas de la llamada');
    await userEvent.type(area, 'Pidió propuesta.{Enter}Llamar el lunes 18.');
    await expect(area).toHaveValue('Pidió propuesta.\nLlamar el lunes 18.');
  },
};
