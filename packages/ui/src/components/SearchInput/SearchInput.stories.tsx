import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { SearchInput } from './SearchInput';

const meta = {
  title: 'Base/SearchInput',
  component: SearchInput,
  args: { placeholder: 'Buscar empresa o contacto', onValueChange: fn() },
  decorators: [(Story) => <div className="max-w-widget">{Story()}</div>],
} satisfies Meta<typeof SearchInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const box = canvas.getByRole('searchbox', { name: 'Buscar' });
    await userEvent.type(box, 'Orbe');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('Orbe');
  },
};

export const WithValue: Story = { args: { defaultValue: 'Terra Agro' } };

export const ClearWithEscape: Story = {
  args: { defaultValue: 'Pago Claro' },
  play: async ({ canvas, userEvent, args }) => {
    const box = canvas.getByRole('searchbox');
    await userEvent.click(canvas.getByRole('button', { name: 'Limpiar búsqueda' }));
    await expect(box).toHaveValue('');
    await expect(box).toHaveFocus();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('');
    await userEvent.type(box, 'Aula');
    await userEvent.keyboard('{Escape}');
    await expect(box).toHaveValue('');
    await expect(canvas.queryByRole('button', { name: 'Limpiar búsqueda' })).toBeNull();
  },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Nova' } };
